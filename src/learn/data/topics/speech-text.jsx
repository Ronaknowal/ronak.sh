import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { AloneFigure, ClocksFigure, CtcFigure, EqualWordsFigure, GridFigure, MelodyFigure, RecogniserFigure, SpeakerFigure, StartsFigure, WaitFigure, WeightFigure } from '../../components/lesson-labs/speech-text-reading-flow/StFigures.jsx';
import { CountLab, SayLab, WaitLab } from '../../components/lesson-labs/speech-text-reading-flow/StLabs.jsx';
import { Table } from '../../components/lesson-labs/speech-text-reading-flow/StShared.jsx';
import { state } from '../speech-text-model.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/speech-text/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;
const sampling = 'audio-sampling-spectrograms-speech-data-pipelines', ocr = 'ocr-document-understanding';

export const sections = [["1-what-sound-and-text-leave-out", "1. What sound and text leave out"], ["2-three-ways-to-live-without-the-times", "2. Three ways to live without the times"], ["3-writing-while-someone-speaks", "3. Writing while someone speaks"], ["4-when-the-sound-cannot-decide", "4. When the sound cannot decide"], ["5-counting-wrong-words", "5. Counting wrong words"], ["6-what-a-low-rate-hides", "6. What a low rate hides"], ["7-from-writing-to-sounds", "7. From writing to sounds"], ["8-giving-every-sound-its-time-and-melody", "8. Giving every sound its time and melody"], ["9-check-both-directions-and-choose", "9. Check both directions and choose"], ["10-practice", "10. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

const bold = text => text.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
const boldRow = row => row.map(cell => bold(cell));
const gridRows = ['nothing', 't', 't, oo'].flatMap((name, u) => state[u].map((chances, j) => [name, `${j + 1}`, ...chances.map(String)]));

export default { title: 'Speech Recognition (ASR) & Text-to-Speech (TTS)', readTime: '~85 min read in two sittings + programs and practice', hasIntegratedGuide: true, content: () => <div className="spt-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Frames and mel bands, from Audio Sampling, Spectrograms & Speech Data Pipelines; CTC and the word error rate, from OCR & Document Understanding; an encoder and a decoder, from Sequence-to-Sequence & Encoder-Decoder; and attention, from Attention Mechanism (Bahdanau, Luong). Each is recalled in a sentence where it is used.">Say what a recording and a line of text each leave out about the other, follow how a recogniser and a speaking system fill in what is missing, and judge both by the errors that matter for their use.</LessonIntro>

<Prose opening="route">Two sittings. The first is sections 1 to 6, from sound to text. The second is sections 7 to 9, from text to sound. Parts marked optional can be left out. Practice tasks 1 to 6 belong to the first sitting, 7 and 8 to the second. Only number 2 needs an optional part.</Prose>
<Prose>A small ferry office takes calls. A passenger says “see you at two ten”, and a program writes <strong>See you at 2:10</strong>. The same office has a program that reads its notices aloud: “Boat 12 leaves St. Ann at 2:10.” The two programs seem to do opposite things, as if you could run one of them backwards. You cannot. Speech contains things that text does not have, and text contains things that speech does not have. Each program has to supply what the other one throws away.</Prose>
<Prose><strong>What we did not do.</strong> No real recogniser and no real speaking system was run for this page, and nobody listened to a sound. Where a program of ours recognises sounds, it hears generated ones, and such results do not carry over to real speech. The reason is that no recording with a documented licence and consent was at hand. What the page says about real systems comes from the papers it names. Sounds are extras here: every one is also drawn.</Prose>

<H2>{"1. What sound and text leave out"}</H2>
<Prose>Here is the clip of <a href={topic(sampling)}>the sampling lesson</a>, a generated “see two”. It is cut into <strong>frames</strong>, short overlapping windows 10 ms apart.</Prose>
<ClocksFigure />
<Prose>The middle row holds <strong>speech sounds</strong>. A speech sound is the smallest piece that can tell one word from another: <em>see</em> and <em>tea</em> differ in the first one. Papers say <em>phoneme</em>. We write them s, ee, t, oo and simply say “sounds”. There are 121 frames, 4 sounds and 6 letters. The two e’s make one sound, and the w makes none.</Prose>
<Table caption="Who knows what." headings={['Question', 'The sound', 'The text']} rows={[
  ['Which words?', 'only as sounds: “see two”, “sea too” and “C 2” are the same', 'yes'],
  ['When, and for how long?', 'yes', 'no'],
  ['How high, how loud?', 'yes', 'no, apart from a question mark'],
  ['Where does a word end?', 'often no gap at all', 'a space'],
  ['How is it written?', 'no: 2:10 or two ten?', 'yes'],
]} />
<Prose>So a recogniser must drop times and melody, and choose a spelling. A speaking system must choose a time and a melody for every sound. <strong>The missing times</strong> will meet us in both directions.</Prose>
<H3>{"One recogniser, whole"}</H3>
<Prose>Before we open the parts, here is a complete machine. The sizes are those of Whisper, a recogniser that OpenAI published in 2022.</Prose>
<RecogniserFigure />
<ul><li>The sound is cut into pieces of 30 seconds and turned into 3,000 <strong>mel frames</strong>, each with 80 numbers for 80 bands of frequency.</li>
<li>The <strong>encoder</strong> is a network that reads all frames of the piece together. It gives back one list of numbers for every 20 ms. Such a list describes the sound at that place <em>in its surroundings</em>: a hiss before “ee” and a hiss at the end of a word can get different lists.</li>
<li>The <strong>writer</strong> (in Whisper a decoder with attention) puts out pieces of text one by one. Some are special signs: which language, whether to write or to translate, “nobody speaks here”. Others are time marks in steps of 20 ms.</li>
<li>Rules may follow, for a program that wants the text in one fixed form. Section 5 needs them.</li></ul>
<Prose>The writer is where systems differ most. In its training data somebody typed what was said. Nobody marked which frames belong to which letter. How can it learn?</Prose>

<H2>{"2. Three ways to live without the times"}</H2>
<H3>{"CTC: add up all placings"}</H3>
<CtcFigure />
<Prose>You know CTC from <a href={topic(ocr, '#5-read-a-line-without-knowing-where-its-letters-are')}>reading a printed line</a>. Every column of the encoder names one sound or a <strong>blank</strong>, written −, which means “nothing new”. Repeats are joined and blanks dropped. Many rows of names lead to the same text, and training raises the sum of all their chances. Nobody has to say which one is right. For four different sounds in 61 columns there are 5,047,381,560 such rows, and a table adds them up quickly.</Prose>
<Prose>CTC has one limit that matters more for speech than for print. <strong>Given the sound, every column chooses without knowing what the others chose.</strong> Take a word with two fair spellings, <em>their</em> and <em>there</em>. They are said alike. Suppose the last two columns are unsure in exactly this way:</Prose>
<AloneFigure />
<Prose>Half of the chance goes to strings that nobody writes. Each column gave a fair answer, but to a different question. This is one possible placing. A trained network may divide the letters differently, but it cannot make one column depend on another. The way out is either a language model that comes afterwards, or a writer that sees what it has written.</Prose>
<H3>{"The transducer: it sees its own text"}</H3>
<Prose>A <strong>transducer</strong> also moves through the columns from left to right, but it keeps what it has written so far in mind. In every state it makes one choice: <strong>write</strong> the next sound and stay in this column, or <strong>go on</strong> to the next column. Here is the grid for the two sounds t, oo in three columns:</Prose>
<GridFigure />
<Prose>Take the lower left state: column 1, nothing written. The chances are 0.3 for going on, 0.6 for writing t, and 0.1 for writing oo, which is not what was said here. They add up to 1. The number in a box is the chance to get there, over all ways. The box “t, column 2” can be reached from the left, by going on after t, or from below, by writing t now:</Prose>
<Equation>{"0.6\\times0.8+0.3\\times0.5=0.48+0.15=0.63"}</Equation>
<Prose>That is the whole rule. The blue way writes t in column 1 and oo in column 2. The last arrow leaves the grid, and all six ways together have the chance 0.469.</Prose>
<Prose>Two things differ from CTC. Several sounds may leave in the same column. And the numbers on the arrows change from level to level, because the network knows what is already written: after <em>thei</em> it can give all its trust to r.</Prose>
<H3>{"Optional: the grid in full"}</H3>
<Prose>Write <M>{"\\alpha[j,u]"}</M> for the chance of being in column <M>{"j"}</M> with <M>{"u"}</M> sounds written. (In the OCR lesson the second index was a place in the row of signs and blanks; here it counts what is written.)</Prose>
<Equation>{"\\begin{aligned}\\alpha[j,u]=\\;&\\alpha[j-1,u]\\,p_{\\text{go on}}[j-1,u]\\\\&+\\alpha[j,u-1]\\,p_{\\text{write}}[j,u-1]\\end{aligned}"}</Equation>
<Table caption="All chances of the grid. In every state they add up to 1. The share for the sound that was not said leads out of this grid." headings={['Written so far', 'Column', 'Go on', 'Write t', 'Write oo']} rows={gridRows} />
<Program file="by_hand.py" />
<Output file="by_hand.py output">{`alpha: rows are columns 1 to 3, entries are 0, 1, 2 sounds written
[[1.     0.6    0.06  ]
 [0.3    0.63   0.306 ]
 [0.12   0.351  0.5211]]
last step: 0.5211 x 0.9 = 0.46899,  loss -log = 0.757
the placings (column of t, column of oo):
  1, 1   0.04374
  1, 2   0.15552
  1, 3   0.15120
  2, 2   0.04860
  2, 3   0.04725
  3, 3   0.02268
  sum    0.46899

last two letters chosen alone, i or r and then r or e, each 0.5:
  theie 0.25   their 0.25   ther 0.25   there 0.25

see two: 4 sounds, 82 frames, frames 40 to 44 are ['ee', 'ee', 't', 't', 't']
rising [100 120 150]  falling [150 120 100]  mean [125. 120. 125.] Hz`}</Output>
<Prose>The six placings add up to the number the table found. The training loss is −log of this sum, 0.757 here.</Prose>
<H3>{"Attention: no grid at all"}</H3>
<Prose>The third writer is the decoder you know from <a href={topic('sequence-to-sequence-encoder-decoder')}>translation</a>. For each piece of text it <a href={topic('attention-mechanism-bahdanau-luong')}>attends</a> to whatever part of the recording helps. It adds up nothing over placings, because no placing is ever chosen. It sees all its own text. The price: nothing forces it to move from left to right, to use every part once, or to stop. It can skip a passage or repeat one, as <a href={topic(ocr)}>page readers</a> do. Whisper learns its time marks as extra pieces of text, so attention does not rule out times, but they are something it writes, not something its structure guarantees.</Prose>
<Table caption="The three writers." headings={['Question', 'CTC', 'Transducer', 'Decoder with attention']} rows={[
  ['Adds up all placings', 'yes', 'yes', 'no'],
  ['Sees what it has written', 'no', 'yes', 'yes'],
  ['Can start before the end', 'if the encoder can', 'if the encoder can', 'not in the plain form: it attends to the whole recording'],
  ['Watch for', 'mixed spellings', 'more work in training', 'skipped or repeated passages'],
]} />
<Prose>Real systems mix the parts. In a comparison of 86 systems (Open ASR Leaderboard, 27 March 2026), decoders with attention had the lowest mean error rates in English. The best CTC system stood in place 34. Still, its 7.40% was no worse than the 7.44% of Whisper large-v3, and it ran about 19 times as fast. The third row of the table leads us on: what if the person is still speaking?</Prose>

<H2>{"3. Writing while someone speaks"}</H2>
<Prose>The ferry office wants subtitles on a call. Every name must be written soon after the sound. “Soon” has four parts:</Prose>
<WaitFigure />
<ul><li><strong>Window:</strong> a frame of 25 ms is complete 12.5 ms after its middle.</li>
<li><strong>Look-ahead:</strong> how much later sound the program waits for before it names a frame.</li>
<li><strong>Hold time:</strong> how long a name must last before it is trusted and written. One stray frame should not become a letter.</li>
<li><strong>Computing.</strong></li></ul>
<Prose>Together they are the <strong>total wait</strong>. Many systems work in <strong>chunks</strong>: they collect, say, 400 ms and compute them together. Then the first frame of a chunk waits for the whole chunk, and the last one hardly at all.</Prose>
<Prose>We can see what waiting buys on sounds of our own. A program says nine sounds in random order with 115 generated voices, through a different microphone each time. A simple rule names each frame from the frames around it. It was told the true times when it was fitted. Two facts about these sounds are <strong>built in</strong>: their order is random, so no neighbour helps to guess a sound; and t and k both begin with 60 to 100 ms of quiet and differ only in the short burst after it. Because of that quiet we expected look-ahead to help.</Prose>
<Prose><strong>What does waiting longer buy, and what does it cost?</strong> Set the hold time to 1 frame and try a look-ahead of 20 ms. Then go back to 0 ms and hold for 2 frames. Which of the two ways to wait is cheaper?</Prose>
<WaitLab />
<Prose><strong>At a hold time of one frame, both kinds of waiting help.</strong> Looking 20 ms ahead takes the rate from 23.2% to 18.9%. Holding a name for two frames takes it to 17.3%. Stray names disappear either way, but holding is the cheaper way here: 17.3% after 22.5 ms, against 18.9% after 32.5 ms. Longer holding makes it worse, up to 32.4% at eight frames, because short sounds disappear as well.</Prose>
<Prose><strong>At the best hold time, two frames, look-ahead did not help, against our expectation.</strong> With 20 ms the change is too small to be sure of. With 40 ms and more the rule gets 3 to 4 points worse, for at least 32 of the 40 voices. At hold times of five frames and more, look-ahead changes the rate by less than one point. After we had seen this, we looked closer:</Prose>
<ul><li><strong>Little was left to gain.</strong> Nothing after the <em>end</em> of a sound tells anything about it here, because we built the sounds that way. The later frames of the same sound can steady its name, but holding does that already. This is our reading; we did not test it.</li>
<li><strong>There was something to lose.</strong> The rule only adds up one score per frame. It takes most frames of t and k for quiet, and with a wider window even more. In the test, t and k were said 792 times. The rule wrote them 353 times without look-ahead and 290 times with 160 ms. Taking a fixed number off the score for quiet, chosen on the development voices, repairs part of this: 15.7% without look-ahead and 16.3% with 160 ms. Still no gain, but most of the loss at 160 ms is gone. At 40 and 80 ms, 2 to 3 points of loss stay, so this is not the whole reason.</li></ul>
<Prose>The lesson to keep: <strong>waiting is worth what the later sound adds, and there may be a cheaper way to wait.</strong> In real speech the later sound often adds something. Neighbouring sounds change each other, and later words settle earlier ones. For Voxtral Realtime, a recogniser for live speech, its makers report 9.95% wrong words on short English clips at a delay of 240 ms and 8.47% at 480 ms.</Prose>
<H3>{"Told the times, or told only the order"}</H3>
<Prose>Our rule had an advantage: it learned from true times, and with recorded speech nobody has them cheaply. So we trained the same small network twice, once with a name for every column, and once with CTC and nothing but the order of the sounds. A third network, also with CTC, may hear the whole clip before it writes. Each was trained from three random starts. All settings were chosen on 15 voices, and the 40 test voices were scored once, after that.</Prose>
<Program file="train_namers.py" />
<Output file="score_namers.py output">{`times-one-way  development error, seed 11: rate .002 3.5 %, rate .005 3.2 %, taken 0.005
order-one-way  development error, seed 11: rate .002 0.7 %, rate .005 0.8 %, taken 0.002
order-whole    development error, seed 11: rate .002 0.4 %, rate .005 0.3 %, taken 0.005

arm            told       hears        hold   seed 11   seed 12   seed 13     mean, 95% over 40 voices
times-one-way  the times  so far       2        4.4 %     3.8 %     4.8 %      4.3 %  (3.6 to 5.2)
order-one-way  the order  so far       1        0.7 %     1.3 %     1.1 %      1.0 %  (0.7 to 1.4)
order-whole    the order  whole clip   1        0.4 %     0.7 %     0.6 %      0.6 %  (0.4 to 0.8)

difference in points, same voices, 95% over voices; seeds with a lower error for the first
order-one-way minus times-one-way: -3.3  (-4.0 to -2.7);  3 of 3 seeds, 39 voices lower, 1 higher, 0 equal
order-whole minus order-one-way: -0.4  (-0.7 to -0.2);  3 of 3 seeds, 20 voices lower, 5 higher, 15 equal

ms from the end of a sound to the moment its name is written, clips that are right throughout
times-one-way  the other seven   6917 sounds   middle   -80   middle half -108 to -55   written before the end 100 %
times-one-way  t and k           1758 sounds   middle     4   middle half -1 to 9   written before the end 29 %
order-one-way  the other seven   7953 sounds   middle   -77   middle half -105 to -52   written before the end 100 %
order-one-way  t and k           2240 sounds   middle     0   middle half -7 to 6   written before the end 47 %`}</Output>
<Table caption="Error rate on the 800 test clips: wrong, missing and extra sounds per 100 that were said. Networks: mean of three starts. In brackets: 95% range when the 40 voices are drawn again." headings={['Namer', 'Was told', 'Hears', 'Errors']} rows={[
  ['Nearest average frame', 'the times', 'one frame', '45.9% (43.4 to 48.2)'],
  ['Window rule, the setting chosen', 'the times', '80 ms back', '17.3% (14.9 to 20.1)'],
  ['Network', 'the times', 'all so far', '4.3% (3.6 to 5.2)'],
  ['Network with CTC', 'only the order', 'all so far', '1.0% (0.7 to 1.4)'],
  ['Network with CTC', 'only the order', 'the whole clip', '0.6% (0.4 to 0.8)'],
]} />
<Prose>For comparison, naming frames by their loudness alone gives 84.0% errors on the development voices. So loudness does not give the sounds away. The window rule with the lower score for quiet, found after the test, would stand at 15.7%. The order of the methods stays the same.</Prose>
<Prose><strong>The network that never saw a time made fewer errors than its twin that was told all of them</strong>, with each of the three starts and for 39 of 40 voices. We did not test why. One possible reason is the task itself: the twin had to name the quiet start of a t before anyone could know that it was a t. CTC may stay blank there. It fits that 457 of the twin’s 462 errors in three runs concern a t or a k, but this is support, not proof. Do not read the result as “times are useless”: section 8 shows where they help.</Prose>
<Prose>Hearing the whole clip lowered the rate by another 0.4 points. That is little, as one would expect when nothing after the end of a sound tells anything about it. We had also expected the one-way CTC network to write late, since nobody forbids it to wait. It did not. In clips that were right throughout, it wrote the middle one of the vowels, hisses and m 77 ms <em>before</em> the sound had ended, and the middle t or k just at its end.</Prose>
<Prose>These are artificial sounds that never blend into each other. The order of the methods may be different on speech, and the rates certainly are.</Prose>
<H3>{"Optional: the closer look, printed"}</H3>
<Prose>Both programs were written after the scores had been seen. They change none of them. For four of the five look-aheads the rule also chose the smallest of five values that hold its weights back, so an even smaller one might help it a little.</Prose>
<Output file="look_closer.py output">{`t and k in the test part: said 't or k' so many times, written so many times
   0 ms ahead   said 792, written 353
  20 ms ahead   said 792, written 346
  40 ms ahead   said 792, written 271
  80 ms ahead   said 792, written 277
 160 ms ahead   said 792, written 290

difference in error rate to 0 ms ahead, in points, same voices, 95% over voices
  20 ms ahead   +0.5  (-0.3 to +1.3)   15 voices better, 19 worse
  40 ms ahead   +3.0  (+2.1 to +3.9)   4 voices better, 32 worse
  80 ms ahead   +4.1  (+3.1 to +5.0)   3 voices better, 35 worse
 160 ms ahead   +4.0  (+2.8 to +5.0)   3 voices better, 34 worse

frames of t and k in the development part: what the rule calls them, in %
   0 ms ahead   first 60 ms, always quiet right 0   quiet 98   another sound 2
   0 ms ahead   later, up to the end      right 26   quiet 60   another sound 14
 160 ms ahead   first 60 ms, always quiet right 3   quiet 96   another sound 1
 160 ms ahead   later, up to the end      right 16   quiet 71   another sound 13`}</Output>
<Output file="waits_by_hold.py output">{`1  window rule, change in points when it looks ahead, against 0 ms ahead with the same hold time
   hold    at 0 ms     20 ms    40 ms    80 ms   160 ms
   1       23.2 %       -4.3     -0.2     +0.3     +1.1
   2       17.3 %       +0.5     +3.0     +4.1     +4.0
   3       21.4 %       -0.6     +1.0     +1.6     +1.3
   4       24.7 %       +0.1     +0.1     +0.6     +0.3
   5       26.1 %       -0.1     -0.3     -0.2     -0.4
   6       27.2 %       -0.4     -0.4     -0.5     -0.7
   7       28.9 %       +0.0     +0.0     -0.5     -0.5
   8       32.4 %       -0.4     -0.2     -0.5     -0.8
   hold 1, 20 ms against 0:  -4.3, 95% over voices -6.0 to -2.8;  33 voices better, 5 worse
   hold 2, 20 ms against 0:  +0.5, 95% over voices -0.3 to +1.3;  15 voices better, 19 worse

2  errors in which t or k was said or written, three runs together
   times-one-way  457 of 462
   order-one-way  89 of 109
   order-whole    37 of 61

3  window rule: a fixed number taken off the score for quiet
     0 ms ahead   taken off 0.15, hold 2, dev 13.9 %   test 15.7 %
    20 ms ahead   taken off 0.15, hold 2, dev 14.7 %   test 15.5 %
    40 ms ahead   taken off 0.15, hold 2, dev 17.4 %   test 17.6 %
    80 ms ahead   taken off 0.50, hold 6, dev 17.9 %   test 18.6 %
   160 ms ahead   taken off 0.50, hold 6, dev 15.3 %   test 16.3 %`}</Output>
<H3>{"Optional: the price in a real system"}</H3>
<Prose>The makers of Voxtral Realtime (Mistral, February 2026) trained one model for many settings of its <em>delay</em>. That is the least distance between a sound and the text it may cause. It does not include computing, so it is only a part of our total wait.</Prose>
<Table caption="Voxtral Realtime, the maker’s own tests: word error rate in %, mean over several test sets in each column. Section 5 explains the rate." headings={['Delay', 'Short English clips', 'Long English recordings', 'FLEURS, mean of 13 languages']} rows={[['240 ms', '9.95', '9.29', '10.80'], ['480 ms', '8.47', '7.73', '8.72'], ['960 ms', '7.94', '7.13', '7.70'], ['2,400 ms', '7.72', '6.93', '6.73']]} />
<Prose>The first extra quarter of a second buys most: 1.48 points in the first column. The step from about one second to 2.4 seconds buys 0.22.</Prose>
<Prose>Waiting helps when later sound carries the answer. For some choices it never does, however clear the sound is.</Prose>

<H2>{"4. When the sound cannot decide"}</H2>
<Prose>“See two” and “sea too” are <strong>words of equal sound</strong>. The recording holds no evidence between them. Only the neighbouring words do. A <a href={topic('causal-language-modeling-next-token-prediction')}>language model</a>, a program that gives every text a chance, can weigh them. The usual way is to score each candidate text twice and add:</Prose>
<Equation>{"\\text{total}=\\log p(\\text{sound}\\mid\\text{text})\\;+\\;\\lambda\\,\\log p(\\text{text})"}</Equation>
<Prose>The first part asks how well the text fits the sound, the second how usual the text is. The weight <M>{"\\lambda"}</M> is chosen on examples. (CTC gives the chance of the text given the sound instead, and is used in the same place. Longer texts also need a bonus, which <a href={topic(ocr)}>the OCR lesson</a> explains.)</Prose>
<Prose>Usual is not the same as said. A passenger tells the office: “The boat will <strong>now</strong> stop at St. Ann.” In the sound, <em>now</em> scores −1 and <em>not</em> −4. In the language model <em>now</em> scores −7 and <em>not</em> −5.</Prose>
<WeightFigure />
<Prose>With a weight of 1 the totals are −8 and −9, and the right word stands. Above 1.5 the usual word wins against a clear sound, and the office writes the opposite of what was said. The result is good English. Nobody who reads it will notice.</Prose>
<H3>{"How well do neighbours choose?"}</H3>
<Prose>For words of equal sound we can test this on real text, without any sound: both spellings are said alike, so the sound adds the same to each. We took twelve pairs, among them to/too, there/their and week/weak, from news items of about 2004. At each place one word was hidden, and two methods had to choose the spelling that was printed. One is a counter that has seen which words stand side by side in 100,000 other items of the same source. The other is GPT-2, a language model of 2019, which reads 12 words before the place and then 0, 1, 3 or 12 words after it.</Prose>
<EqualWordsFigure />
<Output file="equal_words.py output">{`places scored (left out because eight words in a row also stand in the counting rows)
  to 40 (1893)   too 40 (7)
  there 40 (11)   their 40 (132)
  its 40 (435)   it's 40 (8)
  know 40 (3)   no 40 (26)
  new 40 (173)   knew 26 (1)
  hear 40 (3)   here 40 (13)
  right 40 (22)   write 14 (3)
  week 40 (84)   weak 32 (4)
  peace 40 (14)   piece 22 (3)
  won 40 (23)   one 40 (88)
  past 40 (23)   passed 40 (7)
  role 40 (6)   roll 23 (2)
left out in all: 2984
added to every pair count, from the development rows: 0.003 with the word before, 0.01 with both neighbours

share right in %, mean over the 23 spellings with at least 15 places; 95% when the places are drawn again
                                 all spellings        the commoner one   the rarer one
always the commoner spelling      52.2 (52.2-52.2)      100.0                0.0
pair counts, word before          72.5 (70.2-74.7)       91.3               52.0
pair counts, both neighbours      91.1 (89.2-92.9)       95.0               86.9
GPT-2, 0 words after              94.0 (92.6-95.4)       99.4               88.2
GPT-2, 1 words after              99.1 (98.5-99.7)      100.0               98.2
GPT-2, 3 words after              99.3 (98.8-99.8)       99.8               98.9
GPT-2, 12 words after             99.5 (98.9-99.9)      100.0               98.9

right of the places scored, per spelling (* commoner in the counting rows)
                places    commoner     pairs 1     pairs 2     GPT-2 0     GPT-2 1     GPT-2 3    GPT-2 12
to*                 40          40          40          40          40          40          40          40
too                 40           0           3          25          17          38          39          39
there               40           0          25          36          33          38          38          38
their*              40          40          32          40          40          40          40          40
its*                40          40          40          38          40          40          40          40
it's                40           0          10          35          34          38          39          39
know                40           0          36          39          39          40          40          40
no*                 40          40          34          37          39          40          40          40
new*                40          40          40          40          40          40          40          40
knew                26           0          13          21          24          26          26          26
hear                40           0          40          38          40          40          40          40
here*               40          40          21          38          40          40          40          40
right*              40          40          40          33          40          40          40          40
write               14           0          11          10          14          14          13          14
week*               40          40          40          40          40          40          40          40
weak                32           0          12          25          27          32          32          32
peace*              40          40          40          38          39          40          39          40
piece               22           0           0          20          20          22          22          22
won                 40           0          35          36          40          39          39          39
one*                40          40          31          38          39          40          40          40
past*               40          40          40          37          40          40          40          40
passed              40           0          22          37          38          39          40          40
role*               40          40          40          37          40          40          40          40
roll                23           0          13          21          23          23          23          23`}</Output>
<Prose>Three things stand out.</Prose>
<ul><li><strong>Taking the usual spelling every time gives 52.2%.</strong> We fixed that number when we put the test together: 12 of the 23 spellings are the commoner one of their pair, and every spelling counts the same. The rule never finds the rarer one. On ordinary text this rule would look far better, and still never write <em>weak</em>.</li>
<li><strong>One following word settles most of the rest.</strong> GPT-2 is right in 94.0% when it knows only what came before, and in 99.1% with one more word. After that hardly anything is gained: 99.3% with three, 99.5% with twelve. A live system that waits for one word could profit; waiting for twelve would not pay for these choices.</li>
<li><strong>The errors fall on the rarer spelling.</strong> Without a following word GPT-2 finds 99.4% of the commoner spellings and 88.2% of the rarer ones. In 7 of 40 cases it did not find <em>there</em>, in 23 of 40 it missed <em>too</em>. The usual wins when the evidence is thin.</li></ul>
<Prose>The simple counter with both neighbours is not far behind, 91.1%. It knows one word on each side, so compare it with GPT-2 at one following word.</Prose>
<Prose>One thing in this comparison is not fair to a listener. With at least one following word, GPT-2 also reads the written signs, such as a comma after the hidden word. The counter does not get them, and nobody hears them. In 83 of the 877 places a sign is attached to the hidden word itself. We checked this afterwards on the 780 places of these 23 spellings where the hidden word carries no sign. There the counter reaches 91.9%, GPT-2 93.8% without a following word and 99.1% with one. Leaving out the places with a sign on the next word too changes little: 91.7, 93.9 and 99.4% on 711 places. So signs on these two words do not explain the lead. Signs further back in the text are still read, and what they add we did not measure.</Prose>
<Prose>Read the numbers with care. The counter learned from the same news source, which helps it. GPT-2 learned from web pages, and may have met some of these items. Writers’ own slips count as truth. Not every speaker says all twelve pairs alike. And we chose the pairs from counts in the news, before anything was scored.</Prose>
<FlowCheck prompt="A recogniser writes “too boats”. Would a clearer microphone repair it?"><Prose>No. <em>Two</em> and <em>too</em> are the same sounds, so a clearer recording holds no more evidence. The word after it, <em>boats</em>, does.</Prose></FlowCheck>
<Prose>We have been counting errors in passing. It is time to do it properly, because the count itself can mislead.</Prose>

<H2>{"5. Counting wrong words"}</H2>
<Prose>The <strong>word error rate</strong> (WER) lines up the output with the true text at the smallest cost and divides:</Prose>
<Equation>{"\\text{WER}=\\frac{\\text{wrong}+\\text{missing}+\\text{extra words}}{\\text{words in the true text}}"}</Equation>
<Prose>You met it <a href={topic(ocr)}>with printed pages</a>. Speech adds a problem that print does not have. Print shows one right spelling. Speech does not. The true text says <Id>{"Boat 12 leaves St. Ann at 2:10."}</Id> and the output <Id>{"boat twelve leaves saint ann at two ten"}</Id>. Everything was heard correctly, and 6 of 7 words count as wrong.</Prose>
<Prose>So both texts are rewritten into one form before they are compared. A program that does this is a <strong>normaliser</strong>. We tried two: a simple one that keeps small letters and drops signs, and the one that OpenAI published with Whisper (file <Id>{"whisper/normalizers/english.py"}</Id>, class <Id>{"EnglishTextNormalizer"}</Id>, package openai-whisper 20231117, no options).</Prose>
<Prose><strong>Is this a hearing error or a writing difference?</strong> Compare lines 1 and 2 under every rewriting. Then lines 5 and 6.</Prose>
<CountLab />
<Prose>We typed these outputs. No recogniser ran, so nothing here says what Whisper gets wrong. The lines were picked to show what a normaliser can do, and they give no rate of how often it happens.</Prose>
<ul><li><strong>It can remove a difference that does not matter.</strong> Line 3 falls from 77.8% to 0.</li>
<li><strong>It can leave one that does not matter.</strong> The published normaliser turns 2:10 into “2 10” and “two ten” into “210”. The fully correct line 1 keeps 25%. Line 2, which sends the passenger to the pier at the wrong time, gets 12.5%. The wrong output has the better rate.</li>
<li><strong>It can hide a real error.</strong> It writes every “St.” as “saint”. So “5 Mill Saint” counts as right, and the correct “five Mill Street” gets 12.5%.</li></ul>
<Prose>This does not mean that you should count without one. As typed, the same two lines have 85.7% and 14.3%, which is worse. It means: say which normaliser and which version you used, apply it to both texts, and look at what it changed. Its authors know the danger. Whisper’s paper reports that its own normaliser cut the rate by up to half on some test sets, and tests whether it favours Whisper; on some sets it did help Whisper more than an earlier normaliser. For other languages the harm can be large. Whisper’s basic normaliser deletes vowel signs of several Indian scripts. For one model (Whisper small on the FLEURS test) that alone lowered the rate by 21.9 points for Hindi, 41.5 for Tamil and 152.2 for Malayalam, against 5.1 for English. The words had not become more right.</Prose>
<Prose>In your own code a library counts for you. This is the program behind the lab; the assertion checks the library against our own table:</Prose>
<Program file="count_words.py" />

<H2>{"6. What a low rate hides"}</H2>
<Prose>Suppose the form is settled and the rate is 5%. Three questions stay open.</Prose>
<H3>{"Which word was wrong?"}</H3>
<Prose>“The boat will <strong>now</strong> stop” for “will <strong>not</strong> stop”: 11.1%. “Bring the <strong>blew</strong> one” for “the blue one”: 25%. The rate has it upside down, because it weighs every word alike and short lines more. Decide which words carry the decision, here times, places, numbers, names and “not”, and count their errors on their own.</Prose>
<H3>{"Whose words were wrong?"}</H3>
<Prose>In 2020 Koenecke and others tested the systems of Amazon, Apple, Google, IBM and Microsoft on interviews recorded in the United States: 2,141 short pieces from 73 Black speakers and as many matched ones from 42 white speakers. The mean word error rate was 0.35 for Black and 0.19 for white speakers. The gap was there in all five systems. The authors looked for the cause. The word orders did not explain it; the part that listens did, and they name too few recordings of Black speakers in training as the likely reason. The failure is the system’s, not the speaker’s.</Prose>
<Prose>These figures are from 2020 and are not today’s rates. Has the problem gone? A later study ran 16 systems released from 2021 to 2025 on eight sets of accented English, mostly from people who learned English as a second language. In each set it compared the accent that the study calls standard with one minority accent. (“Standard” is the study’s word for an accent that tests favour, not a judgement of quality.) The mean gap over the systems ran from 9 points (OpenSLR83, Irish English) to 26 points (ALLSTAR, Vietnamese English). In two of the eight sets the gap fell reliably over the years, and in one of these (OpenSLR83) the newest four systems widened it again, to its historical average. In the others the study found no reliable fall.</Prose>
<Prose>One average over all callers would have shown none of this. Report the rate for each group of speakers you serve, with the number of speakers.</Prose>
<H3>{"What was written when nobody spoke?"}</H3>
<Prose>A word error rate divides by the number of true words. Silence has none. So silence is rarely in the test, and it needs a test of its own.</Prose>
<ul><li><strong>Text over silence.</strong> Barański and others gave Whisper large-v3 301,317 sound files without speech, with the language set to English and no speech detector in front. It wrote something for 40.3% of them. The commonest text, a quarter of all, was “thank you”.</li>
<li><strong>Invented text.</strong> Koenecke and others sent 13,140 short recordings <em>with</em> speech to Whisper’s service in spring 2023. On average 1.4% of the transcriptions held phrases that nobody had said. Recordings with longer silent stretches were more likely to be hit. Of 187 recordings that had failed, 12 still did in December 2023.</li></ul>
<Prose>A decoder with attention is a language model that also listens. When there is little to listen to, the language part goes on. Whisper has a sign for “nobody speaks here”, but its authors write that the sign alone is not enough: their long recordings use it together with a second warning, a low mean chance of the text. Other remedies are a speech detector before the recogniser, which can cut off soft speech, and an output that may say “nothing understood”.</Prose>
<FlowCheck prompt="The office puts a speech detector before the recogniser, and the text over silence disappears. Which new error can appear, for whom, and would the word error rate show it?"><Prose>Soft speech can be cut off, so words go missing: for callers who speak quietly or stand far from the telephone. Missing words do count in the rate, but only if such callers are in the test.</Prose></FlowCheck>
<Prose><em>A good place for a break.</em> After it, the office wants the other direction.</Prose>

<H2>{"7. From writing to sounds"}</H2>
<Prose>Now a program has to say <em>see two</em>. Everything that the recogniser could throw away must be made. Here is the whole machine first:</Prose>
<SpeakerFigure />
<Prose>Five words name its stages: <strong>text, sounds, lengths, sound picture, wave</strong>. The text becomes 4 sounds. Every sound gets a length and a pitch, 82 frames in all. From these a network paints the sound picture, a mel table of 82 frames with 80 bands. A <a href={topic('audio-synthesis-fundamentals-vocoders-wavenet-neural-audio-codecs')}>vocoder</a> turns the picture into a wave of 82 × 160 = 13,120 samples. FastSpeech 2 (2020) is built in this order. Other systems join some stages, but the same decisions still have to be made somewhere. <strong>For this clip we set the lengths and the melody by hand.</strong> Whether it sounds right, we do not know.</Prose>
<H3>{"Text to words"}</H3>
<Prose>A line such as “Boat 12 leaves St. Ann at 2:10” cannot be looked up sound by sound. First every token must become words. This is the normalisation of section 5 in the other direction, from the written form to the spoken form. Below, one simple rule per kind of token, on lines we wrote:</Prose>
<Table caption="What reading_rules.py says, and the main fair readings. Output and fair readings were written by us; this is a set of examples, not a test." headings={['Line', 'Rule says', 'Fair readings', 'What an error does']} rows={[
  ['Boat **12** leaves now.', 'twelve', 'twelve', 'names another boat'],
  ['The boat stops at **St.** Ann today.', 'saint', 'saint', 'sounds odd, but is clear'],
  ['Meet me at 5 Mill **St.** at noon.', 'street', 'street', 'sounds odd, but is clear'],
  ['Turn into Mill **St.** Ann waits there.', 'saint: wrong', 'street', 'somebody called Saint Ann waits'],
  ['The boat leaves at **2:10** today.', 'two ten', 'two ten; ten past two; ten after two', 'gives another time'],
  ['A ticket costs **$15** today.', 'fifteen dollars', 'fifteen dollars', 'gives another price'],
  ['The pier opens on **3/4/2026** again.', 'March four twenty twenty six', 'March fourth, March four or the fourth of March; or the third of April: only the writer’s country tells', 'moves the date by a month'],
  ['The door code is **1212** now.', 'one thousand two hundred twelve: not fair', 'one two one two; twelve twelve', 'nobody can type the code'],
].map(boldRow)} />
<Program file="reading_rules.py" />
<Prose>Two lessons are in this table. Some tokens have several fair readings, and a test that allows one of them punishes good systems. And some errors are small in number and large in effect. Sproat and Jaitly (2016) trained networks for this step. One got 99.3% of the English tokens right, and still read 60 as “six” and £900 million as “nine hundred million euros”. Such an error is worse than a clumsy reading, because a listener cannot notice it. Their remedy: let rules list the readings that are possible for a token, and let the network choose only among them.</Prose>
<H3>{"Words to sounds"}</H3>
<Prose>English spelling is a poor guide to sound: <em>though</em>, <em>through</em>, <em>tough</em>. Three sources are used together. A <strong>list</strong> gives the sounds of known words. A <strong>rule or a small network</strong> guesses for the rest. <strong>Context</strong> decides words that are written alike and said differently: “I will read it” and “I have read it”. Names are the hard case. They are rarely on the list, and their owners know the right answer. A ferry office should keep its own short list with the names of its piers.</Prose>
<Prose>Many newer systems skip these steps and read letters directly. The work has not gone away. It is learned from examples, and rare tokens are rare in the examples too.</Prose>
<FlowCheck prompt="“See two” and “sea too” were a problem for the recogniser. Are they one for the speaking system?"><Prose>No: both lines give the same four sounds. Its problem is the opposite one, tokens written alike and said differently: <em>St.</em>, <em>read</em>, <em>1212</em>.</Prose></FlowCheck>

<H2>{"8. Giving every sound its time and melody"}</H2>
<Prose>The sounds are known: s, ee, t, oo. How long is each? The simplest answer is to repeat every sound for its number of frames. In code that is one line:</Prose>
<CodeBlock language="python" filename="stretch.py">{`sounds = ["s", "ee", "t", "oo"]
lengths = [17, 25, 13, 27]                              # frames of 10 ms
frames = [s for s, n in zip(sounds, lengths) for _ in range(n)]
print(len(frames), "frames,", len(frames) * 160, "samples")`}</CodeBlock>
<Output file="stretch.py output">{`82 frames, 13120 samples`}</Output>
<Prose>Real systems repeat the list of numbers that an encoder made for each sound, and learn to guess the lengths. Those guesses depend on the neighbours, the place in the sentence and the speaking rate. Pitch and loudness are guessed per frame or per sound in the same way. Length, pitch and loudness together are what we call the <strong>melody</strong> of speech; papers say <em>prosody</em>.</Prose>
<Prose><strong>What must be decided before a line can be said?</strong></Prose>
<SayLab />
<Prose>Every setting is a possible way to say the same text. That is the core of the matter: <strong>from text to sound there is no single right answer</strong>.</Prose>
<H3>{"Why the average is no answer"}</H3>
<Prose>Suppose the training recordings contain one line twice, once with a falling and once with a rising pitch. A network that must give one pitch line and is punished by the squared distance does best with the mean:</Prose>
<MelodyFigure />
<Prose>The mean is nearly flat, and neither speaker spoke like that. In section 2, separate choices put pieces of two answers together and gave <em>theie</em>. Here, averaging gives a value between two answers. The faults are related: <strong>both come from not deciding which answer is meant.</strong></Prose>
<Prose>There are two main cures, and they divide today’s systems.</Prose>
<ul><li><strong>Name the choice.</strong> FastSpeech 2 is told the length, pitch and loudness of every sound during training. When it speaks, it guesses them first and then paints all frames at once. What remains open is small. It is fast, and you can turn the knobs by hand.</li>
<li><strong>Draw one version step by step.</strong> Each step sees the steps before it, so the version stays consistent with itself. Tacotron 2 (2017) paints mel frames one after the other and finds its place in the text by attention. Newer systems write <a href={topic('audio-synthesis-fundamentals-vocoders-wavenet-neural-audio-codecs', '#6-neural-audio-codecs')}>codec codes</a> as a language model writes words, and each run can come out differently. Such systems can skip or repeat words, for the same reason as the recogniser with attention.</li></ul>
<Prose>In the authors’ test with 20 listeners, FastSpeech 2 got 3.83 of 5 points, plus or minus 0.08, recordings 4.30, and recordings sent through the same vocoder 3.92. How such listening tests work is told in <a href={topic('audio-synthesis-fundamentals-vocoders-wavenet-neural-audio-codecs', '#8-test-a-generated-wave')}>Audio Synthesis</a>.</Prose>
<H3>{"Where do the training lengths come from?"}</H3>
<Prose>From recognition. If the text is known, a recogniser does not have to search for words. It only has to find the best placing of the known sounds, and that placing gives every sound its times. This is called <strong>alignment</strong>. The first half of the lesson supplies the second half.</Prose>
<Prose>But the parts of a recogniser are not equally good at it. CTC is trained on the right order only. Nobody asks it where a sound starts. We took the networks of section 3 (for CTC the one that hears the whole clip), gave them the true order of the sounds, and measured how far the start of each sound was from the truth. The drawing shows sounds that follow another sound directly:</Prose>
<StartsFigure />
<Prose><strong>For seven of the nine sounds, the methods that were told the times are far better.</strong> The network misses by 5.4 ms, about as little as steps of 20 ms allow. The window rule misses by 7.6 ms and CTC by 19.6 ms. <strong>For t and k it is the other way round:</strong> CTC misses by 27.7 ms, the other two by 67.5 and 70.4 ms. That is even worse than usual lengths without listening, 37.5 ms. Our reading: we built 60 to 100 ms of quiet into the start of every t and k, and these two hear quiet and do not count it to the sound.</Prose>
<Prose>Now take one mean over all of these starts: 19.3 ms for the network, 21.7 for the rule and 21.4 for CTC. They look about equal, and at first we read them that way. <strong>A mean can hide two opposite differences.</strong> Split it by kind before you believe it. We made this split after we had seen the means.</Prose>
<Table caption="Mean distance from the true start in ms. “Directly”: the sound before ends right there. “After a quiet”: a pause lies between." headings={['Method', 'Directly, all sounds', 'Directly, the other seven', 'Directly, t and k', 'After a quiet, the other seven', 'After a quiet, t and k']} rows={[
  ['Usual lengths, does not listen', '40.5', '41.4', '37.5', '72.1', '62.3'],
  ['Window rule, told the times', '21.7', '7.6', '70.4', '5.6', '72.3'],
  ['Network, told the times', '19.3', '5.4', '67.5', '5.2', '63.0'],
  ['CTC, told the order', '21.4', '19.6', '27.7', '63.6', '43.5'],
]} />
<Prose>After a quiet, CTC misses the other seven sounds by 63.6 ms, the network by 5.2 ms. The cause is our reading of CTC’s output. Between two written names stand blanks, and a blank does not say whether it belongs to a sound or to a pause. We put the border halfway, the better of two simple rules on the development voices. In a pause that is half a pause too early. In each of the three runs CTC is behind the network for the seven sounds and ahead of it for t and k, with and without a quiet.</Prose>
<Prose>The other rule, the first column with the name, is better after a pause and worse without one. On the development voices CTC began to write a vowel, a hiss or m 26 ms after its start in the middle case, but a t or k only after 81 ms, when the burst came. So no single rule fits all sounds. <strong>Being right about which sounds were said is not the same as being right about when.</strong> A speaking system that learned its lengths from these CTC borders would learn wrong ones: somewhat wrong for most sounds, and far wrong around pauses. From the other two methods it would learn wrong ones for t and k.</Prose>
<Prose>FastSpeech 2’s authors measured something similar on made speech. On 50 clips that an older speaking network had made and people had marked by hand, a dedicated alignment tool missed the boundaries by 12.47 ms on average, and the attention of that older network by 19.68 ms. When the lengths came from the better tool, listeners preferred the result.</Prose>
<H3>{"Optional: details of the alignment test"}</H3>
<Output file="lengths.py output">{`times-one-way  development error, seed 11: rate .002 3.5 %, rate .005 3.2 %, taken 0.005
order-one-way  development error, seed 11: rate .002 0.7 %, rate .005 0.8 %, taken 0.002
order-whole    development error, seed 11: rate .002 0.4 %, rate .005 0.3 %, taken 0.005
CTC, whole clip: rule from the development part: first 37.7 ms, halfway 34.9 ms -> halfway

mean distance from the true start of a sound, ms; 95% over 40 voices       no quiet before     quiet before
equal parts                                                           44.5 (42.0-47.2)     72.2 (68.6-75.7)
usual length of each sound                                            40.5 (38.3-42.7)     70.0 (66.6-73.4)
window rule, 160 ms ahead                                             21.7 (19.0-25.2)     19.8 (17.2-22.4)
network told the times                                                19.3 (18.0-20.5)     17.5 (16.0-19.0)   seeds, no quiet: 19.3 19.1 19.5
network told the order (CTC)                                          21.4 (20.3-22.5)     59.3 (57.4-61.4)   seeds, no quiet: 19.9 24.5 19.8
true starts on 20 ms columns                                           5.1 (4.9-5.2)      4.9 (4.7-5.1)
starts counted: 1846 without and 922 with quiet before`}</Output>
<Output file="starts_by_kind.py output, run after the scores above had been seen">{`distance from the true start of a sound, ms; for a network, the mean of its three runs

the other seven, no quiet before them, 1434 starts
                                mean, 95% over voices   middle   within 20 ms   mean of each run
equal parts                     45.1 (42.1-47.9)        35.7       30 %
usual length of each sound      41.4 (38.9-43.8)        32.0       34 %
window rule, 160 ms ahead        7.6 (5.5-10.8)         3.1       94 %
network told the times           5.4 (5.3-5.6)         5.2      100 %       5.5 5.3 5.5
network told the order (CTC)    19.6 (18.3-20.8)        16.8       60 %       19.3 22.0 17.4
true starts on 20 ms columns     5.1 (4.9-5.2)         5.1      100 %

t and k, no quiet before them, 412 starts
                                mean, 95% over voices   middle   within 20 ms   mean of each run
equal parts                     42.8 (39.2-46.5)        34.6       32 %
usual length of each sound      37.5 (34.3-40.8)        30.4       36 %
window rule, 160 ms ahead       70.4 (66.7-74.4)        75.1       11 %
network told the times          67.5 (66.2-68.8)        66.8        0 %       67.4 67.1 68.0
network told the order (CTC)    27.7 (26.8-28.7)        27.4       23 %       21.9 33.1 28.2
true starts on 20 ms columns     5.0 (4.7-5.3)         5.2      100 %

the other seven, a quiet before them, 726 starts
                                mean, 95% over voices   middle   within 20 ms   mean of each run
equal parts                     71.9 (67.6-76.3)        64.6       16 %
usual length of each sound      72.1 (67.8-76.3)        64.5       13 %
window rule, 160 ms ahead        5.6 (4.2-7.2)         3.1       97 %
network told the times           5.2 (4.9-5.5)         4.9      100 %       5.2 5.2 5.2
network told the order (CTC)    63.6 (61.3-65.9)        61.9        3 %       77.9 46.0 66.8
true starts on 20 ms columns     4.9 (4.7-5.2)         4.8      100 %

t and k, a quiet before them, 196 starts
                                mean, 95% over voices   middle   within 20 ms   mean of each run
equal parts                     73.1 (66.8-79.5)        63.3       12 %
usual length of each sound      62.3 (56.6-68.1)        55.0       15 %
window rule, 160 ms ahead       72.3 (66.6-77.9)        73.5        7 %
network told the times          63.0 (61.0-64.9)        62.7        0 %       68.7 51.7 68.7
network told the order (CTC)    43.5 (40.3-47.0)        44.2       22 %       53.2 31.3 45.9
true starts on 20 ms columns     4.8 (4.5-5.1)         4.8      100 %

middle of all starts with no quiet before them
equal parts                     35.7
usual length of each sound      31.6
window rule, 160 ms ahead        4.2
network told the times           6.9
network told the order (CTC)    19.5
true starts on 20 ms columns     5.1`}</Output>
<Output file="where_ctc_writes.py output, run after the scores above had been seen">{`times-one-way  development error, seed 11: rate .002 3.5 %, rate .005 3.2 %, taken 0.005
order-one-way  development error, seed 11: rate .002 0.7 %, rate .005 0.8 %, taken 0.002
order-whole    development error, seed 11: rate .002 0.4 %, rate .005 0.3 %, taken 0.005

development part, CTC network that hears the whole clip, mean of three starts
  border before the first column of the name    37.8 ms without,  37.5 ms with quiet before the sound
  border halfway between two names              22.2 ms without,  59.7 ms with quiet before the sound
  the other seven  first column with the name:   26 ms after the true start (middle half 19 to 33); one column only in 2 %
  t and k          first column with the name:   81 ms after the true start (middle half 71 to 93); one column only in 51 %`}</Output>
<Prose>The rule and the first network learned from the generator’s own times and are scored with them. CTC was not told any times, so part of its distance is built into the comparison. The networks answer in steps of 20 ms, so even perfect starts would be 5 ms off on average. The methods that do not listen know the start of the first sound, the end of the last, and the order, but not the pauses. And before t and k even a listening method cannot separate our pause from the quiet at the start of the sound itself.</Prose>

<H2>{"9. Check both directions and choose"}</H2>
<Prose>The office now has a line that was made, not recorded: “Boat 12 leaves St. Ann at 2:10.” How does it know that the line is right? A tempting plan: let a recogniser listen to the made speech and count wrong words. This <strong>round trip</strong> is cheap and useful. It is blind in two places. A melody error changes no word. And a recogniser <em>repairs</em>: if the voice says a strange name nearly right, section 4 tells you what will be written.</Prose>
<Table caption="Four checks. None replaces another." headings={['Check', 'Sees', 'Misses']} rows={[
  ['Recogniser listens, WER', 'skipped, repeated or badly garbled words', 'melody; small errors that it repairs; words of equal sound'],
  ['People listen to a list of hard tokens', 'wrong times, dates, names', 'everything not on the list'],
  ['Listeners give 1 to 5 points (MOS)', 'how natural it seems to them', 'a wrong fact, said naturally'],
  ['Listeners compare two systems on the same lines', 'small differences', 'how good either one is'],
]} />
<Prose>Tacotron 2 shows why you need more than one. In its authors’ main test, listeners gave it 4.53 points and professional recordings 4.58. On a separate list of 100 hard sentences the authors then searched for errors: no sentence with repeated words, one with skipped words, 6 with a wrong pronunciation, and 23 with an unnatural melody. A mean of points does not tell you that.</Prose>
<Prose>Points from different studies cannot be compared either. Listeners, sentences and instructions differ. Even within one test the scores can disagree. In the Voxtral TTS report (March 2026), a competing system had the lower WER in English, 0.33% against 0.63%, and yet when both imitated the same voice, listeners who had a preference chose Voxtral in 60.8% of the English pairs. All these numbers are the maker’s own.</Prose>
<Prose>One loop needs special care: made speech used to <em>train</em> a recogniser. In 2018 a recogniser for telephones wrote phone numbers badly, so its makers at Google trained it with made speech full of numbers. On <em>made</em> number clips the word error rate fell from 22.8% to 4.3%. On <em>real</em> ones it went from 6.7% to 6.9%. Test on what you will use it for.</Prose>
<H3>{"Which kind of system?"}</H3>
<Table caption="A first choice. Your own test decides." headings={['You need', 'Start with', 'Check first']} rows={[
  ['text from finished recordings', 'an encoder and a decoder with attention', 'silence, long recordings, names'],
  ['text while people speak', 'a transducer or CTC with a one-way encoder', 'total wait, and the errors at that wait'],
  ['the time of each sound or word', 'an alignment tool with the known text', 'marks made by hand on a few recordings'],
  ['fixed notices with times and numbers', 'strict reading rules, then a system with explicit lengths', 'every class of token, heard by people'],
  ['lively speech in long texts', 'a system that writes codes step by step', 'skipped and repeated words, several runs of the same line'],
]} />
<Prose>Three current examples, from their makers’ own pages, read on 24 December 2026. This is not a ranking.</Prose>
<Table caption="Three examples, 24 December 2026." headings={['System', 'What it does', 'Good to know']} rows={[
  ['OpenAI gpt-transcribe', 'text from recordings, as a service', 'recommended by its maker for recordings; whisper-1 and the gpt-4o transcribing models are listed to stop on 26 February 2027'],
  ['Voxtral Realtime (Mistral)', 'text while someone speaks', '13 languages; weights under Apache 2.0; the delay can be set'],
  ['Voxtral TTS (Mistral)', 'speech from text and a short sample of a voice', 'nine languages; 12.5 code frames (columns of codec codes) per second; weights under CC BY-NC, so not for commercial use'],
]} />
<H3>{"Five steps to test a real one"}</H3>
<Prose>We could not do this for you, because no recogniser and no recordings with permission were at hand. You can:</Prose>
<ol><li>Collect about 60 lines from your own use, spoken by people who gave permission for this test. Count the hard tokens of each class: times, places, names, “not”.</li>
<li>Write down the true text and the rewriting rules <em>before</em> you look at any output.</li>
<li>Add recordings in which nobody speaks: a hold tone, wind, a quiet room.</li>
<li>Report the decisive words on their own, and every group of speakers on its own.</li>
<li>For a made voice, let people who know the names check names, numbers and melody. Tell every caller that the voice is made.</li></ol>
<Prose>OpenAI’s <a href="https://developers.openai.com/api/docs/guides/speech-to-text">guide</a> and the <a href="https://github.com/openai/whisper">Whisper code</a> show the calls. If you want the voice to be a particular person’s, that person’s consent comes first. <a href={topic('voice-cloning-speaker-adaptation-vall-e-openvoice-xtts', '#8-permission-law-and-the-phone-call')}>Voice Cloning & Speaker Adaptation</a> explains what consent must cover.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"10. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Count the placings — warm-up"}</H3>
<Prose>Two different sounds, t and oo, are said in four columns. In how many ways can CTC place them, and in how many ways can the transducer of section 2? And what changes if the two sounds are equal, as in “ee ee”?</Prose>
<details><summary>Hint</summary><Prose>For CTC, write the row blank, first sound, blank, second sound, blank, and choose which parts are there and how long each lasts. For the transducer, only the columns of the two writings matter, and both may be in the same column.</Prose></details>
<details><summary>Solution</summary><Prose>CTC: 15. Transducer: 10, namely 4 ways with both sounds in one column and 6 with two different columns.</Prose>
<Prose>With equal sounds the transducer still has 10, because writing is a step of its own. CTC falls to 5: a blank must stand between the two sounds, or they are joined into one. Its shortest row is therefore three columns long instead of two.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Trace a small grid — needs the optional part of section 2"}</H3>
<Prose>A new transducer has two columns, and s, ee was said. With nothing written, the chances for (go on, write s, write ee) are (0.5, 0.4, 0.1) in column 1 and (0.2, 0.7, 0.1) in column 2. With s written they are (0.6, 0.1, 0.3) and (0.3, 0.1, 0.6). With both written, going on has 0.9 in both columns. Find the chance of s, ee, and the likeliest placing.</Prose>
<details><summary>Hint</summary><Prose>Fill the grid column by column. Do not forget the last step out of column 2.</Prose></details>
<details><summary>Solution</summary><Prose>Column 1: 1; 0.4; 0.4 × 0.3 = 0.12. Column 2: 0.5; 0.4 × 0.6 + 0.5 × 0.7 = 0.59; 0.12 × 0.9 + 0.59 × 0.6 = 0.462. The last step gives 0.462 × 0.9 = 0.4158.</Prose>
<Prose>The three placings: both in column 1, 0.0972; s in 1 and ee in 2, 0.1296; both in column 2, 0.189. The last is the likeliest, with less than half of the whole sum. That is why training adds them all instead of trusting one.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Half a second — core"}</H3>
<Prose>Subtitles may come at most 500 ms after a sound. Three set-ups, each with half a window of 12.5 ms:</Prose>
<Table caption="Milliseconds." headings={['Set-up', 'Chunk', 'Look-ahead', 'Hold time', 'Computing']} rows={[['A', '320', '160', '0', '60'], ['B', '80', '240', '40', '30'], ['C', '40', '0', '120', '20']]} />
<Prose>Take the worst case, the first frame of a chunk, and count the whole chunk as waiting. Which set-ups fit? Which one do you take, and what do you still have to find out?</Prose>
<details><summary>Hint</summary><Prose>Add the row. A chunk makes its first frame wait for all the rest.</Prose></details>
<details><summary>Solution</summary><Prose>A: 12.5 + 320 + 160 + 60 = 552.5 ms, too late in the worst case, although its last frame waits only about 232.5 ms. B: 402.5 ms. C: 192.5 ms. B and C fit.</Prose>
<Prose>The sum cannot choose between them. You need the error rate of both on your own calls, at exactly these settings. B hears 240 ms more of the future before it decides; C only waits to see whether a decision lasts. If B makes fewer errors in times and names, its 210 ms may be worth it. And computing must be measured on your machine under full load, because a queue adds to it.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Two choices — core"}</H3>
<Prose>A recogniser adds λ times a language score to a sound score. Recording 1: <em>fair</em> (sound −3, language −6) or <em>fare</em> (−3, −4). Recording 2: <em>Ines</em> (−2, −12) or <em>in his</em> (−5, −6). For which λ does each output turn? Ines is a pilot at the ferry office and was really named. What do you do?</Prose>
<details><summary>Hint</summary><Prose>Set the two totals equal. In one of the recordings the sound says nothing.</Prose></details>
<details><summary>Solution</summary><Prose>Recording 1: the sounds are equal, so every λ above 0 chooses <em>fare</em>. A larger weight changes nothing. Recording 2: −2 − 12λ = −5 − 6λ gives λ = 0.5. Below it the output is <em>Ines</em>, above it <em>in his</em>.</Prose>
<Prose>Lowering λ for everything would harm other choices. Better: tell the language model which names occur here. If that raises the score of <em>Ines</em> from −12 to −7, the turning point moves to −2 − 7λ = −5 − 6λ, so λ = 3. Then test the other direction too: how often does it now write <em>Ines</em> when somebody said “in his”?</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. A note at the clinic — core"}</H3>
<Prose>Someone dictates: <Id>{"Give 5 mg, not 50 mg, at 8 pm."}</Id> System A writes <Id>{"Give 5 mg, not 15 mg, at 8 pm."}</Id> System B writes <Id>{"uh give five mg not fifty mg at eight pm"}</Id>. Count the word error rate as typed, and again after small letters and without signs. Which system would you use, and how would you report it?</Prose>
<details><summary>Hint</summary><Prose>The true text has 9 words. Line the words up one below the other.</Prose></details>
<details><summary>Solution</summary><Prose>System A: 1 of 9, 11.1%, in both cases. System B as typed: only <em>not</em> and <em>at</em> agree, 7 words are wrong and <em>uh</em> is extra, 8 of 9, 88.9%. After small letters and without signs three numbers are wrong and <em>uh</em> is extra: 4 of 9, 44.4%.</Prose>
<Prose>B wrote every dose correctly. A changed a number. (The normaliser of section 5 writes digits and drops <em>uh</em>, which gives B 0%; we ran it.) Report the rewriting rules, and beside the rate the number of wrong doses, units, times and “not”: here 1 for A and 0 for B. One sentence proves nothing about either system. It only shows what the rate cannot tell.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Behind one number — core"}</H3>
<Prose>A test has 1,000 words. 900 come from callers of group X, with 45 errors. 100 come from two callers of group Y, with 30.</Prose>
<ol><li>What is the overall rate, and what does each group get?</li>
<li>A year later the supplier reports 5.5% on a new test of 2,000 words. The program is the same, and each group still has its old rate. How many words of the new test came from group Y?</li>
<li>Two improvements are on offer. One brings group X from 5% to 3%. The other brings group Y down to 15%. Which one lowers the overall rate of the old test more?</li>
<li>What do the 100 words tell you about group Y, and what not?</li></ol>
<details><summary>Hint</summary><Prose>Count errors, not percentages. For the second question, call the words of group Y y; the other 2,000 − y have the rate of group X.</Prose></details>
<details><summary>Solution</summary><Prose>Overall 75 of 1,000, 7.5%. Group X 5%, group Y 30%.</Prose>
<Prose>The new test has 110 errors. 0.05 × (2,000 − y) + 0.30 × y = 110 gives y = 40. The share of group Y fell from 10% to 2%. The rate went down, and nobody is served better.</Prose>
<Prose>The first improvement saves 18 errors and gives 5.7%. The second saves 15 and gives 6.0%. So the overall rate prefers the first, although the second halves the errors of the group that is served worst. Whoever steers by the one number will choose the wrong work.</Prose>
<Prose>The 100 words show that these two callers were served badly. They do not show how large the gap is for the group. Errors come in clumps: one bad line or one unusual topic can cause most of the 30. More words from the same two callers would not help much. More callers would.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Six new tokens — core"}</H3>
<Prose>Give all fair readings, and say where only the place or the writer can tell: 9 Lake <strong>Dr.</strong>; Room <strong>205</strong>; due on <strong>5/6/2026</strong>; costs <strong>£1.50</strong>; the <strong>1990s</strong>; swim <strong>10 m</strong>. Then write one rule that stops a network from changing a fact in the £ token.</Prose>
<details><summary>Hint</summary><Prose>Ask for each token: who could write the same signs and mean something else?</Prose></details>
<details><summary>Solution</summary><Prose><em>Dr.</em>: drive; “doctor” is wrong here because it follows a street name. <em>205</em>: two oh five, two zero five, two hundred five, two hundred and five; the custom of the building decides. <em>5/6/2026</em>: the sixth of May or the fifth of June; only the writer’s country tells, so ask or use another form in your notices. <em>£1.50</em>: one pound fifty, a pound fifty, one pound fifty pence, one pound and fifty pence. <em>1990s</em>: nineteen nineties. <em>10 m</em>: ten metres; after “swim” hardly ten minutes or ten million.</Prose>
<Prose>A rule: a token with £ may only be read with “pound” or “pounds”, and its number words must give back the same digits, where “a” counts as one. Among the readings that pass, a network may choose. Everything else is refused, however likely the network finds it.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Review a claim"}</H3>
<Prose>A supplier writes: “A recogniser makes only 1.5% word errors on our made voice, and listeners give it 4.4 of 5. So it reads your timetables correctly.” What has not been tested? Plan a test with 60 lines.</Prose>
<details><summary>Hint</summary><Prose>Go through the four checks of section 9 and ask what each of them misses.</Prose></details>
<details><summary>Solution</summary><Prose>There is no single right plan. A good answer holds most of these points.</Prose>
<ul><li>Not tested: whether times, dates and names were right. 1.5% can be exactly the times. The recogniser may have repaired near misses, and its normaliser may have hidden others. Listeners judged how natural it seemed and may not have seen the text.</li><li>Missing facts: which sentences, how many listeners, which normaliser, and what recordings got in the same test.</li><li>60 lines from real timetables, chosen before anything is made: for example 15 with times, 10 with dates, 15 with pier names, 10 with prices or boat numbers, 10 with “not” or a cancelled trip.</li><li>Fair readings are written down first. Two people who know the piers listen without seeing each other’s marks, and note each hard token as right or wrong.</li><li>Every line is made several times if the system draws its versions.</li><li>The report gives counts per class, such as “14 of 15 times”, and says that 0 errors in 60 lines does not mean 0 in all: up to about 5% could still go wrong.</li></ul></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://lorenlugosch.github.io/posts/2020/11/transducer/">Loren Lugosch, Sequence-to-sequence learning with Transducers</a>. The grid of section 2 with drawings, training, search and code for a toy task.</li>
<li><a href="https://web.stanford.edu/~jurafsky/slp3/">Jurafsky and Martin, Speech and Language Processing</a>, the chapter on speech recognition. We used the draft of August 2026.</li>
<li><a href="https://arxiv.org/abs/2212.04356">Radford and others (2022), Whisper</a>. The recogniser of section 1; its section 4.4 and appendix C are about the normaliser.</li>
<li><a href="https://arxiv.org/abs/2006.04558">Ren and others (2020), FastSpeech 2</a>. The speaking system of section 7, with the test of the lengths.</li>
<li><a href="https://arxiv.org/abs/1611.00068">Sproat and Jaitly (2016), RNN Approaches to Text Normalization</a>. Its tables of wrong readings are worth a look.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/1211.3711">Graves (2012)</a>: the transducer. <a href="https://arxiv.org/abs/2510.06961">Open ASR Leaderboard</a>, version 4: places, error rates and speeds; all systems with open weights ran on one kind of graphics card.</li>
<li><a href="https://arxiv.org/abs/2602.11298">Voxtral Realtime</a>, version 2, table 3. The four delays were read there; the maker tested its own model.</li>
<li>Error rates of groups: <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7149386/">Koenecke and others (2020)</a>, interviews of 2004 to 2017; the date of the runs is not stated. <a href="https://arxiv.org/abs/2610.17761">Metzger and others (2026)</a>, on 16 systems of 2021 to 2025; we read the <a href="https://www.cs.toronto.edu/~fsamir/longitudinal_asr.pdf">copy on an author’s page</a>.</li>
<li>Text without speech: <a href="https://arxiv.org/abs/2501.11378">Barański and others (2025)</a>. Invented text: <a href="https://arxiv.org/abs/2402.08021">Koenecke and others (2024)</a>; among people with a speech disorder after brain damage (aphasia) the share was 1.7%, in the comparison group 1.2%.</li>
<li><a href="https://arxiv.org/abs/2409.02449">What is lost in normalization</a>, version 4: vowel signs. The raw rates were 86.9% for Hindi, 93.3% for Tamil and 287.4% for Malayalam; extra words can take a rate above 100%.</li>
<li><a href="https://arxiv.org/abs/1811.06621">He and others (2018)</a>, table 3: made and real number clips.</li>
<li><a href="https://arxiv.org/abs/1712.05884">Tacotron 2</a>: 24.6 hours of one speaker, at least eight ratings per clip, text already normalised. FastSpeech 2: one speaker, about 24 hours.</li>
<li><a href="https://arxiv.org/abs/2510.06927">Towards responsible evaluation for speech synthesis</a>, version 2: why points of different studies cannot be compared. We read about five sixths of it.</li>
<li><a href="https://arxiv.org/abs/2603.25551">Voxtral TTS</a>, version 2, tables 3 and 5. <a href="https://developers.openai.com/api/docs/guides/speech-to-text">OpenAI, Speech to text</a>. Both read on 24 December 2026.</li>
<li>Our sounds and word counts: <a href={files + 'data-provenance.md'}>where they come from</a>; <a href={files + 'README.md'}>how to run the programs</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say what sound and text each leave out; explain how CTC, a transducer and a decoder with attention live without the times, and what each can get wrong; add up a total wait and compare two ways to wait; split a mean by kind before you trust it; say when a language model repairs and when it writes something that was never said; count a word error rate with a named normaliser and ask what it hides; follow a line of text through sounds, lengths and sound picture to a wave; and plan a test in which the decisive words are counted on their own.</Prose>
<Prose>Related lessons: <a href={topic(ocr)}>OCR & Document Understanding</a> has CTC in full. <a href={topic('audio-synthesis-fundamentals-vocoders-wavenet-neural-audio-codecs')}>Audio Synthesis Fundamentals</a> turns the sound picture into a wave. <a href={topic('speaker-diarization-verification')}>Speaker Diarization & Verification</a> tells who spoke. <a href={topic('speech-emotion-recognition-paralinguistics')}>Speech Emotion Recognition & Paralinguistics</a> asks what the melody tells a machine, and what it does not.</Prose>
<Prose><a href={topic('voice-cloning-speaker-adaptation-vall-e-openvoice-xtts')}>Voice Cloning & Speaker Adaptation</a> builds on sections 7 and 8: it shows how a machine takes over a voice, and when it may.</Prose>
</section>
</div> };
