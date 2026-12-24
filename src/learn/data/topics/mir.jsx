import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { ChordResults, FoldFigure, GapFigure, KeyboardFigure, MatchFigure, NeighboursFigure, OpeningFigure, PathsFigure, RisesFigure, SixFigure, SlideFigure, SongCurveFigure, SplitFigure, StripsFigure, TodayFigure, ToleranceFigure, WalkFigure, WorldsFigure } from '../../components/lesson-labs/mir-reading-flow/MirFigures.jsx';
import { BeatLab, ChordLab, Song } from '../../components/lesson-labs/mir-reading-flow/MirLabs.jsx';
import { Table } from '../../components/lesson-labs/mir-reading-flow/MirShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/mir/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-three-jobs-three-kinds-of-truth", "1. Three jobs, three kinds of truth"], ["2-what-is-new-in-this-frame", "2. What is new in this frame?"], ["3-slide-the-curve-over-itself", "3. Slide the curve over itself"], ["4-the-best-beat-path", "4. The best beat path"], ["5-was-that-beat-right", "5. Was that beat right?"], ["6-fold-the-keyboard-and-name-the-chord", "6. Fold the keyboard and name the chord"], ["7-put-a-price-on-changing-the-name", "7. Put a price on changing the name"], ["8-who-said-what-genre-it-is", "8. Who said what genre it is?"], ["9-what-the-methods-assume-and-what-you-may-use", "9. What the methods assume, and what you may use"], ["10-practice", "10. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Music Information Retrieval (Beat Tracking, Chord Recognition, Genre)', readTime: '~65 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="mir-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="What a spectrogram is and when each of its columns happens, as in Audio Sampling, Spectrograms & Speech Data Pipelines; the best path through hidden states, as in Hidden Markov Models (HMM); precision, recall and F1, as in Evaluation Metrics; and a linear classifier, as in Linear & Logistic Regression. You need no instrument and no music theory.">Find the beats of a song, name its chords and guess its genre, with methods you can trace by hand. Learn to ask of every score what it was measured against.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 8 without the parts marked deeper. Everything on this page can be followed by eye. The sounds add nothing that the drawings, numbers and text do not say.</Prose>
<Prose>A phone picks up twenty seconds of a song. Mark the beats, name the chords, give it a genre.</Prose>
<OpeningFigure />
<Song src={files + 'song.wav'} title="The song of this lesson, 20 seconds.">Low, middle and higher plucked notes with a simple drum pattern, 96 beats per minute.</Song>

<H2>{"1. Three jobs, three kinds of truth"}</H2>
<Prose>All three jobs take in sound and give out labels. They differ in what makes a label right.</Prose>
<ul><li>A <strong>beat</strong> is one of the regular moments that people mark when they tap, nod, clap or watch a flash in time with music. The truth is what people do, and two people may do different things.</li>
<li>A <strong>chord</strong> is a set of notes that sound together and carry one name. The truth is mostly in the notes, though which notes count is a judgement.</li>
<li>A <strong>genre</strong> is a name for a kind of music, such as blues or techno. The truth is whatever somebody wrote on the label: a shop, a student, the artist.</li></ul>
<Prose>Keep this in mind for every score below. The first question is always: right according to whom?</Prose>
<Prose>Our song was made by a program from sine tones and noise. The chords were drawn at random from six common ones, and so were the notes of the melody (the single line one would hum), so no existing song is copied. This buys us something that real music cannot give: we placed every note, so the true beats and chords are known exactly. The price is that this music is far too tidy. It has no voices, no recorded instruments, no player who hurries or lingers, no effects, and nobody could disagree about its beats. <strong>The results on this page show how the methods behave. They say nothing about how well a method does on real songs.</strong> For that we use published results.</Prose>
<Program file="make_music.py" />
<Output file="make_music.py output">{`331200 samples   20.70 s   96 beats per minute   key of C major
first beats, s:  [0.3   0.925 1.55  2.175 2.8   3.425]
chords: C 0.3  Am 2.8  Dm 5.3  G 7.8  C 10.3  F 12.8  Am 15.3  G 17.8
pitches struck on the first beat: [36, 52, 55]
largest sample 0.45   root mean square 0.058`}</Output>
<Prose>Pitches are written as numbers here. Section 6 shows what they mean. The <strong>key</strong> of a song is the family of notes it mostly uses. C major is the seven white keys of a piano.</Prose>

<H2>{"2. What is new in this frame?"}</H2>
<Prose>A <a href={topic('audio-sampling-spectrograms-speech-data-pipelines', '#6-read-a-spectrogram')}>spectrogram</a> says where the energy is: one column for every short stretch of sound, called a frame, and one row for every band of frequencies. It does not say when to tap. People mostly tap where something begins: a drum hit, a new note. The start of a sound is called an <strong>onset</strong>.</Prose>
<Prose>A start shows up as a band that is suddenly louder than it was one frame before. So compare each frame with the one before it:</Prose>
<RisesFigure />
<Prose>The numbers in the cells are levels in decibels. At frame 1, band 2 rises by 18. At frame 2, band 3 rises by 30. From then on band 3 fades by 6 per frame, and band 2 stays the same and then stops.</Prose>
<Prose><strong>Keep the rises, throw away the falls, and add up over the bands.</strong> Frame 3 shows why the falls must go. Band 1 rises by 18 while band 3 fades by 6. If we added all changes, the new sound would count as 12 only, partly hidden by the old one dying away. And the end of a sound at frame 5 would give −30, although nobody taps to an ending.</Prose>
<Prose>With <M>{"X[b,m]"}</M> for the level of band <M>{"b"}</M> in frame <M>{"m"}</M>, the <strong>onset curve</strong> is</Prose>
<Equation>{"o[m]=\\sum_{b}\\max\\bigl(0,\\;X[b,m]-X[b,m-1]\\bigr)."}</Equation>
<Prose>Papers also call it novelty or onset strength. Here is the curve of our song, with 40 mel bands and a frame every 10 milliseconds:</Prose>
<SongCurveFigure />
<Prose>There is a tall peak on every beat. There are also peaks between the beats, where the light drum and some melody notes fall. The program makes two small repairs that this drawing already includes: it subtracts the average of the curve over half a second around each frame, so that a busy passage does not count as one long onset, and it divides by the standard deviation, so that loud and quiet songs give curves of the same size.</Prose>
<Prose>One caution about time. A column stands at the <a href={topic('audio-sampling-spectrograms-speech-data-pipelines', '#9-when-is-column-m')}>centre of its window</a>, and our window is 64 ms long. It begins to see a drum hit up to 32 ms before the hit is at its centre. Onsets found this way tend to come a little early.</Prose>
<FlowCheck prompt="A held organ note gets slowly louder for two seconds. What does the onset curve do?"><Prose>Each frame is a little louder than the one before, so the curve is slightly above zero the whole time, without a peak. The subtraction of the average over half a second then removes nearly all of it. Soft entries like this one, or a bowed string, are hard for this curve.</Prose></FlowCheck>

<H2>{"3. Slide the curve over itself"}</H2>
<Prose>We have peaks. How far apart are the beats? In a drum pattern some hits are strong and some weak, so the distance between neighbouring peaks is a poor guide. But music repeats. Lay a copy of the curve over itself, move it later step by step, and see when hits meet hits.</Prose>
<SlideFigure />
<Prose>The shift is called the <strong>lag</strong>, counted in frames. The match is the average product of the two curves where they overlap:</Prose>
<Equation>{"\\text{match}(\\ell)=\\text{average over } m\\text{ of }\\; o[m]\\,o[m-\\ell]"}</Equation>
<Prose>This comparison of a signal with its own past is called <strong>autocorrelation</strong>. For the pattern 4, 0, 1, 0, 2, 0, 1, 0, repeated four times, lag 2 gives 1.47, lag 4 gives 2.25, lag 6 gives 1.54 and lag 8 gives 2.75. Lag 16 gives 2.75 again. <strong>If a curve matches itself after <M>{"\\ell"}</M> frames, it also matches after <M>{"2\\ell"}</M>, <M>{"3\\ell"}</M> and so on.</strong></Prose>
<Prose>The <strong>tempo</strong> is the number of beats per minute. With <M>{"f_s/H"}</M> frames per second (sample rate over hop) and <M>{"P_{\\text{beat}}"}</M> frames from beat to beat,</Prose>
<Equation>{"\\text{tempo}=\\frac{60\\,f_s}{P_{\\text{beat}}\\,H}."}</Equation>
<Prose>At 100 frames per second a lag of 62 frames is 97 beats per minute. Now look at the song:</Prose>
<MatchFigure />
<Prose>The true tempo, 96, has a peak. So have 192 and 48, and the peak at 48 is the highest. (The peak at lag 94 is one and a half beats: there the main drum hits meet the light ones halfway between beats.) Is a program that answers 48 wrong?</Prose>
<Prose>It has not miscounted. Somebody who nods on every second beat follows the music perfectly well. This is a different <strong>level of tapping</strong>: every beat, every second beat, or twice per beat. Papers call it the metrical level. In an experiment that Ellis (2007) describes, 40 people tapped to 30-second excerpts. For each of the 20 excerpts that were published, their taps fell into two groups, one tapping two or three times as fast as the other. So half and double are a disagreement about the level. They count as errors only against a reference that has chosen one level.</Prose>
<Prose><a href={topic('speech-emotion-recognition-paralinguistics', '#4-what-can-be-measured')}>Speech Emotion Recognition</a> finds the pitch of a voice with the same sliding copy. There an answer of twice the pitch is plainly a mistake, because the pulses of the vocal folds can be counted. Nobody can count beats in the sound itself.</Prose>
<Prose>A tracker has to pick one all the same. The usual way is an assumption: most people prefer a middling tempo. So the match is multiplied by a bell-shaped weight that is highest at 120 beats per minute and falls off evenly for half and double. With it our song gives lag 62. <strong>That is a prior belief about music, not something found in the sound.</strong> It helps when it is true and hurts when it is not. In a difficult collection studied in 2026, a widely used tracker gave 45 of 217 songs (21%) twice their tempo. It does not look below 55 beats per minute unless told to.</Prose>
<Program file="onset_tempo.py" />
<Output file="onset_tempo.py output">{`small table, rises only : [ 0 18 30 18  0  0]
small table, all changes: [  0  18  30  12 -12 -30]
strong and weak hits, lag 2, 4, 6, 8, 16: [1.47, 2.25, 1.54, 2.75, 2.75]
equal hits,           lag 4, 8, 12, 16  : [2.25, 2.25, 2.25, 2.25]

the song: 2071 frames, true beat every 62.5 frames
   48 per minute, lag 125: match 0.85
   96 per minute, lag  62: match 0.84
  192 per minute, lag  31: match 0.79
best lag without a preference: 125   with one: 62`}</Output>
<Prose>The program also shows a pattern of equal hits. Lags 4, 8, 12 and 16 all match with exactly 2.25. When all hits are alike, the curve holds no reason to prefer one level.</Prose>

<H2>{"4. The best beat path"}</H2>
<Prose>We know the usual distance between beats but not where they are. Here are 13 frames with hits of strength 5, 4, 3 and 5, and an expected step of 4 frames. Two ways to mark the beats:</Prose>
<PathsFigure />
<Prose>The first path takes every hit, but limps: steps of 4, 2 and 6. The second is even, but skips the hit at frame 6 and puts a beat on frame 8, where nothing sounds. Most people would do the second. A beat is a place in a regular order, and it can be silent.</Prose>
<Prose>To let a program weigh the two wishes, give points for onsets and take points away for uneven steps. A step of <M>{"g"}</M> frames costs</Prose>
<Equation>{"w\\,\\Bigl(\\log_2\\frac{g}{P_{\\text{beat}}}\\Bigr)^2."}</Equation>
<Prose>A step of exactly <M>{"P_{\\text{beat}}"}</M> costs nothing. Half and double cost the same, <M>{"w"}</M>, because the logarithm counts ratios. The <strong>steadiness weight</strong> <M>{"w"}</M> sets how much evenness is worth. (Papers use other letters for it, and librosa calls it tightness.) For our two paths:</Prose>
<ul><li>every hit: 5 + 4 + 3 + 5 = 17 points. The step of 2 costs <M>{"w"}</M>, the step of 6 costs <M>{"w\\,(\\log_2 1.5)^2=0.342\\,w"}</M>. Total <M>{"17-1.342\\,w"}</M>.</li>
<li>equal steps: 5 + 4 + 0 + 5 = 14 points, no cost. Total 14.</li></ul>
<Prose>They are level at <M>{"w=3/1.342=2.24"}</M>. Below that the first path wins, above it the second.</Prose>
<H3>{"Find the best path without trying them all"}</H3>
<Prose>A song has far too many paths to list. But this is the kind of problem you know from <a href={topic('hidden-markov-models-hmm', '#5-viterbi-keep-the-best-path-not-the-sum')}>Hidden Markov Models</a>: there Viterbi’s method keeps, for every state, only the best way to get there. Here the “state” is the last beat. (The general idea is in <a href={topic('dynamic-programming-states-transitions-optimization')}>Dynamic Programming</a>.) Let <M>{"\\text{Best}[m]"}</M> be the best total of any path that ends with a beat at frame <M>{"m"}</M>:</Prose>
<Equation>{"\\begin{aligned}\\text{Best}[m]&=o[m]+\\max\\Bigl(0,\\\\&\\max_{g}\\bigl(\\text{Best}[m-g]-w(\\log_2\\tfrac{g}{P_{\\text{beat}}})^2\\bigr)\\Bigr)\\end{aligned}"}</Equation>
<Prose>where <M>{"g"}</M> runs from half to twice <M>{"P_{\\text{beat}}"}</M>. The 0 lets a path begin at any frame. <M>{"\\text{From}[m]"}</M> remembers which earlier beat was used. With <M>{"w=6"}</M> and steps from 2 to 8 frames:</Prose>
<Table caption="Best and From for the 13 frames, w = 6. A dash means that the path starts here. Frame 11 could come from frame 7 just as well." limit={20} headings={['Frame m', 'Onset o[m]', 'Best[m]', 'From[m]']} rows={[['0', '5', '5', '—'], ['1', '0', '0', '—'], ['2', '0', '0', '—'], ['3', '0', '3.97', '0'], ['4', '4', '9', '0'], ['5', '0', '4.38', '0'], ['6', '3', '6', '4'], ['7', '0', '7.97', '4'], ['8', '0', '9', '4'], ['9', '0', '8.38', '4'], ['10', '0', '6.95', '4'], ['11', '0', '7.97', '8'], ['12', '5', '14', '8']]} />
<Prose>Check two rows. Frame 4 can come from frame 0 with a step of 4: 4 + 5 − 0 = 9. Frame 6 can come from frame 4 with a step of 2: 3 + 9 − 6 = 6; or from frame 0 with a step of 6: 3 + 5 − 6 × 0.342 = 5.95. The first is a little better. At the end take the largest Best, 14 at frame 12, and walk back:</Prose>
<WalkFigure />
<Prose>12, 8, 4, 0. The hit at frame 6 lost its place although it scored on the way.</Prose>
<Prose><strong>When does the path skip a loud moment, or mark a silent one?</strong> The lab starts with this example. Lower the weight step by step, then try the other curves. The number below a bar is its frame. A frame of the curve lasts 0.14 seconds when it is played.</Prose>
<BeatLab />
<Prose>With <M>{"w=0"}</M> steps cost nothing, and the path takes as many beats as it is allowed. With a very large weight it becomes a rigid grid. If no grid fits, as with the hits that slow down, it gives up after two beats and leaves the rest unmarked. “One hit a frame late” is where a middle setting shows its worth: the path bends by one frame to catch the late hit and then goes on. On the curve of equal hits, with a step of 4, every weight above 0 gives the same path. There is nothing to weigh.</Prose>
<Program file="beat_path.py" />
<Output file="beat_path.py output">{`w = 0: beats [ 0  2  4  6  8 10 12], total 17.00
w = 2: beats [ 0  4  6 12], total 14.32
w = 6: beats [ 0  4  8 12], total 14.00
best: [ 5.    0.    0.    3.97  9.    4.38  6.    7.97  9.    8.38  6.95  7.97
 14.  ]
from: [-1 -1 -1  0  0  0  4  4  4  4  4  8  8]

the song: period 62 frames, 33 beats found, 32 true
found minus true, ms: from -25 to -5`}</Output>
<Prose>The method is from Ellis (2007). The assumption is in the formula: <strong>one tempo for the whole song, with small deviations</strong>. Ellis himself writes that it does not suit music whose tempo changes much. Much music does: a singer who lingers on a line, a piano piece that breathes, the free opening of a raga performance, which has no steady beat at all. Such music is not badly played. It follows an order that this formula does not contain.</Prose>
<H3>{"Deeper: the same tracker in librosa"}</H3>
<Prose>librosa’s <Id>{"beat_track"}</Id> uses the same recursion with the natural logarithm and a <Id>{"tightness"}</Id> of 100. Since <M>{"\\ln x=0.693\\log_2 x"}</M>, that is <M>{"w=100\\times0.693^2=48"}</M> here.</Prose>
<Program file="with_librosa.py" />
<Output file="with_librosa.py output">{`onset curves, correlation at the best shift of up to 5 frames: 0.89
tempo: ours 96.8   librosa 96.8   true 96.0
F, 70 ms: ours 1.00   librosa 0.97
the same curve and tempo given to both, w = 48.05; beats of librosa's 34 that ours has on the same frame:
  our curve as it is: 19
  our curve blurred as librosa does: 31
  and librosa ending by our rule: 33, of librosa's 33 and our 33
chroma: average cosine similarity 0.87; same chord named in 74% of the frames
tuning: ours -0.5 cents   librosa -2 cents`}</Output>
<Prose>The onset curves are alike but not equal, because librosa’s has no local average removed and other bands. That is also why its beats can differ. Given the same curve and tempo, 19 of librosa’s 34 beats are on exactly the same frame as ours. The installed version blurs the curve a little first. Do the same to ours and 31 of 34 agree. The other three come from librosa’s own rule for the last beat. Make it end where the total is highest, as we do, and all 33 beats agree. The fold is less alike: librosa’s filters are shaped differently, and only 74% of the frames get the same chord name.</Prose>

<H2>{"5. Was that beat right?"}</H2>
<Prose>A found beat never falls on exactly the same millisecond as the true one. So we allow a <strong>tolerance</strong>. For beats 70 milliseconds on either side is customary.</Prose>
<ToleranceFigure />
<Prose>Each true beat may be paired with at most one found beat. Then the usual <a href={topic('evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae')}>F score</a> follows:</Prose>
<Equation>{"F=\\frac{2\\times\\text{pairs}}{\\text{true beats}+\\text{found beats}}."}</Equation>
<Prose>Take 16 true beats, half a second apart, and a few answers one might get:</Prose>
<Table caption="Three scores for the same answers. “Longest run” is the longest unbroken stretch of right beats, as a share of all beats. “Any level” is the longest run when tapping every second beat, twice a beat, or between the beats is accepted too." headings={['Answer', 'F', 'Longest run', 'Any level']} rows={[['exact', '1.00', '1.00', '1.00'], ['twice as many', '0.68', '0', '1.00'], ['every second', '0.67', '0', '1.00'], ['between the beats', '0', '0', '1.00'], ['all 60 ms late', '1.00', '1.00', '1.00'], ['all 80 ms late', '0', '1.00', '1.00'], ['one missing in the middle', '0.97', '0.44', '0.44'], ['a click every 0.52 s', '0.26', '0.31', '0.40']]} />
<Prose>Read it row by row.</Prose>
<ul><li><strong>F is hard on the level.</strong> Half and double get about two thirds. With 16 true beats and 31 found, all 16 are paired: 2 × 16/47 = 0.68.</li>
<li><strong>F does not see gaps.</strong> One missing beat hardly matters to it. For somebody who dances to it, it does: the longest run falls to 7 of 16.</li>
<li><strong>The tolerance decides.</strong> At 60 ms late F is perfect, at 80 ms it is zero. The longest run still says 1, because its tolerance is 17.5% of a beat, here 87.5 ms.</li></ul>
<Prose>So report more than one number, and always say the tolerance. The rules in the program are those that mir_eval, a common scoring library, publishes. We wrote our own version and did not run mir_eval. By default it also drops the first five seconds of every song; we do not.</Prose>
<Program file="scores.py" />
<Output file="scores.py output">{`answer               F     longest run   any level
exact               1.00       1.00        1.00
twice as many       0.68       0.00        1.00
every second        0.67       0.00        1.00
between the beats   0.00       0.00        1.00
all 60 ms late      1.00       1.00        1.00
all 80 ms late      0.00       1.00        1.00
one missing         0.97       0.44        0.44
click every 0.52 s  0.26       0.31        0.40

chord overlap: 0.75   always C: 0.333
refused: found beats: times must be finite, not negative, and rising
refused: found beats: times must be finite, not negative, and rising
refused: found beats: one flat list of numbers is needed
refused: found beats: one flat list of numbers is needed
refused: found beats: one flat list of numbers is needed
refused: found beats: times must be finite, not negative, and rising`}</Output>
<H3>{"Compared with what?"}</H3>
<Prose>A score needs rivals that know less. We use two. A <strong>fixed click</strong> marks 120 beats per minute whatever is played. A <strong>rigid grid</strong> has equal steps too, but it gets the same estimated tempo as the path, and then its step and its start are fitted finely to the onset curve. If the best path cannot beat the grid, its freedom to bend is worth nothing.</Prose>
<Prose>The test pieces are generated like our song. In 100 the tempo is steady. In 80 it moves: half of them slow down by a quarter, half swing back and forth, with steps up to 30% longer and shorter. In 40 the beats are uneven on purpose, in groups of 2, 2 and 3 quick pulses. That is a regular order too, but equal steps are the wrong idea of it.</Prose>
<Prose>The weight was chosen beforehand on 40 other pieces, half steady and half moving: <M>{"w=5"}</M>. That was the smallest value we tried, so a smaller one might do better still. On the same pieces the grid got the widest freedom we tried: its step may move by 4% from the estimated tempo. Earlier small trials had already shown which way the results would probably go.</Prose>
<Table caption="Average F with 70 ms tolerance." headings={['Pieces', 'Best path', 'Rigid grid', 'Fixed click']} rows={[['steady tempo, 100', '0.896', '0.897', '0.33'], ['moving tempo, 80', '0.80', '0.40', '0.39'], ['uneven beats, 40', '0.81', '0.47', '0.36']]} />
<GapFigure />
<Prose>The numbers beside each name count pieces: path ahead, level, grid ahead.</Prose>
<ul><li><strong>Steady tempo: the path wins nothing.</strong> It is ahead in no piece and level in 94. In the other six it is behind by one or two extra marks. The average difference is 0.001 (95% interval 0.0003 to 0.0018), far too small to matter. Those six are the pieces whose tempo was taken at half its value. When nothing bends, a method that can bend has nothing to gain.</li>
<li><strong>Moving tempo: the path is ahead in all 80 pieces</strong>, by 0.40 on average (0.38 to 0.42). Bending is what it is for.</li>
<li><strong>Uneven beats: ahead in 34 of 40, level in 6</strong>, although its formula expects equal steps. With so small a weight it follows the strong onsets and finds 92% of the true beats. But it also sets extra marks between them, 1.3 marks for every true beat, so only about seven marks in ten are right.</li></ul>
<Prose>Path, grid and click are all cut to the part of the piece that sounds. (In our first scoring the path was not cut. It then marked a beat or two in the fading last notes and seemed to lose a little on steady pieces. The cut was made equal afterwards, and nothing else was changed.)</Prose>
<Prose>The click got help. Its start was chosen with the true beats in hand, and it still finds a third.</Prose>
<Prose>Why only 0.90 on pieces this tidy? In 69 of the 100 the estimated tempo is right, and there path and grid both reach 1.00. In the other 31 it is half or double, and F drops to about two thirds. Here are the steady pieces by their true tempo, with and without the preference for 120:</Prose>
<Table caption="Estimated tempo on the 100 steady pieces: right, half, double, or something else." headings={['True tempo', 'With the preference', 'Without it']} rows={[['60 to 86, 28 pieces', '3 right, 25 double', '20 right, 4 half, 4 double'], ['87 to 124, 37 pieces', '37 right', '15 right, 19 half, 2 double, 1 other'], ['125 to 180, 35 pieces', '29 right, 6 half', '8 right, 14 half, 13 other']]} />
<Prose><strong>The belief in a middling tempo helps where it is true and does harm where it is not.</strong> Overall it raises the right answers from 43 to 69. For slow songs it lowers them from 20 to 3. And it looks good here partly because our tempos lie around the middle. In a collection of slow songs it would look bad.</Prose>
<Prose>For real music, Ellis (2007) reports 58.8% for the tracker on a collection of real excerpts. That is a different score, so the two numbers cannot be compared directly. It averages over 40 listeners for each of 20 excerpts, and those listeners tapped at different levels, so no single answer could agree with all of them. Ellis also chose the weight behind that number on the same excerpts. In the 43% of cases where the program’s tempo matched the listener’s, the agreement was 86.6%. The program is <a href={files + 'run_beats.py'}>run_beats.py</a> and <a href={files + 'run_beats.py.stdout.txt'}>its full output</a>.</Prose>

<H2>{"6. Fold the keyboard and name the chord"}</H2>
<Prose>Now the notes. <strong>Pitch</strong> is how high a note is. We number pitches so that neighbouring piano keys differ by 1, white and black keys alike.</Prose>
<KeyboardFigure />
<Prose>The names repeat after 12 keys. From C 48 to C 60 the frequency doubles, and the distance is called an <strong>octave</strong>. Notes an octave apart share a name because they are used in the same way. So drop the octave and keep the remainder after division by 12: the <strong>pitch class</strong> <M>{"c"}</M>, 0 for C, 1 for C♯ (say “C sharp”), up to 11 for B. Pitch 69 is tuned to 440 Hz, which gives</Prose>
<Equation>{"\\text{pitch}=69+12\\log_2\\frac{f}{440},\\qquad c=\\text{pitch}\\bmod 12."}</Equation>
<Prose>Add up the energy of every spectrogram row in its class, and each frame becomes just twelve numbers. This table is called <strong>chroma</strong>, <M>{"v[c,m]"}</M>. To tell neighbouring low notes apart the window must be <a href={topic('audio-sampling-spectrograms-speech-data-pipelines', '#7-window-length-is-a-choice')}>long</a>: we use 256 ms, four times as long as for onsets.</Prose>
<H3>{"What folding adds, and what it throws away"}</H3>
<FoldFigure />
<Prose>A single plucked note is not a single frequency. It also contains weaker <strong>overtones</strong> at 2, 3, 4 … times its frequency. One C 48 therefore puts energy on G and a little on E, although nobody played them. If overtone number <M>{"h"}</M> has strength <M>{"1/h"}</M>, that one note gives C 1.88, G 0.49, E 0.17 and A♯ 0.10. (An overtone that falls between two keys is shared by both, by nearness.)</Prose>
<Prose>Folding also loses things for good:</Prose>
<ul><li><strong>which octave</strong> a note was in;</li><li><strong>which note is lowest</strong>: pitches 48, 52, 55 and pitches 52, 55, 60 give the same twelve numbers up to scale, though musicians treat them as different forms of the chord;</li><li><strong>which instrument</strong> played, and <strong>how many times</strong> a note was struck.</li></ul>
<Prose>And it assumes that the music uses these twelve places. If a recording is tuned 40 <strong>cents</strong> high (a cent is a hundredth of the step between two keys), every note spills into the class above. That can be repaired: measure by how much the spectrum’s peaks lie off the keys on average, and shift the classes. But much music uses pitches in between on purpose, as in many Turkish, Arabic and Indian traditions. A note halfway between two keys has no place among twelve numbers, and no shift of the whole table will give it one. Finer tables with 24 or more classes exist.</Prose>
<H3>{"Compare with 24 patterns"}</H3>
<Prose>The simplest chords have three notes. The <strong>root</strong> gives the name. A <strong>major</strong> chord has the root, the note 4 keys higher and the note 7 keys higher: C major is 48, 52, 55, or C, E, G. A <strong>minor</strong> chord has 0, 3 and 7: C minor, written Cm, is C, D♯, G. Twelve roots and two kinds make 24 names. Each gets a pattern of twelve numbers, 1 for its notes and 0 elsewhere, and we name the chord whose pattern points most nearly in the same direction as <M>{"v"}</M> (cosine similarity, 1 for the same direction):</Prose>
<Equation>{"\\text{closeness}=\\frac{v\\cdot\\text{pattern}}{\\lVert v\\rVert\\,\\lVert\\text{pattern}\\rVert}"}</Equation>
<Prose>For C, E, G with those overtones the closest names are C 0.97, Em 0.78, Cm 0.65 and Am 0.61. These runners-up are no accident:</Prose>
<NeighboursFigure />
<Prose>Each shares two of its three notes with C major. The other 20 names share one or none. When a chord namer slips, expect it to slip to one of these.</Prose>
<Prose><strong>What does the name of a chord rest on?</strong> Take away the middle note, E. Then change the overtones and the tuning. Numbers are pitches; the area of a dot shows the energy of its class.</Prose>
<ChordLab />
<Prose>Without the E, C major and C minor are nearly level. With overtones the C still wins slightly, because the overtones of C and G supply a faint E but hardly any D♯. Without overtones it is a tie: only the middle note tells major from minor. At 50 cents every class shares half its energy with the next. The names blur, and with strong overtones C, E, G is called Fm. Moving the lowest note up an octave never changes anything here. That is the loss described above.</Prose>
<Prose>And the 24 patterns are a choice. Pitches 48, 52, 55, 58 (C, E, G, A♯) are a common four-note chord with a name of its own. Our list has to call it C, with closeness 0.84. A larger list can name it, at the price of more names to confuse.</Prose>

<H2>{"7. Put a price on changing the name"}</H2>
<Prose>Name each frame of the song by itself, and the result flickers. A melody note, a drum hit or a frame that straddles two chords is enough to tip it.</Prose>
<StripsFigure />
<Prose>Chords change far more slowly than frames. The remedy is a best path once more. Now the states are the 24 names, each frame gives points for the closeness of its name, and every change of name costs a fixed <strong>switch cost</strong>. This is the Viterbi path of a <a href={topic('hidden-markov-models-hmm')}>hidden Markov model</a> in which staying is likely and all changes are equally unlikely.</Prose>
<Prose>The steadied strip is not free of mistakes. The fifth chord, a C, is called Em from beginning to end. The two share E and G.</Prose>
<Prose>By hand, with two names and seven frames:</Prose>
<Table caption="Closeness of two names in seven frames." headings={['Name', 'Frame 0', '1', '2', '3', '4', '5', '6']} rows={[['C', '0.9', '0.9', '0.6', '0.9', '0.3', '0.3', '0.2'], ['Am', '0.5', '0.4', '0.7', '0.5', '0.8', '0.9', '0.9']]} />
<Table caption="Three paths through them." headings={['Path', 'Names, frame 0 to 6', 'Points', 'Changes']} rows={[['frame by frame', 'C C Am C Am Am Am', '6.0', '3'], ['one change', 'C C C C Am Am Am', '5.9', '1'], ['no change', 'Am Am Am Am Am Am Am', '4.7', '0']]} />
<Prose>Taking the best name in each frame earns 6.0 and changes three times. Calling frame 2 a C costs 0.1 point and saves two changes. So as soon as a change costs more than 0.05, the path with one change wins. If a change costs more than 1.2, the path stays on Am throughout, and a real change of chord has been wiped out. Steadying can also do harm.</Prose>
<Program file="chroma_chords.py" />
<Output file="chroma_chords.py output">{`C alone, folded: {'C': 1.88, 'C#': 0.0, 'D': 0.0, 'D#': 0.03, 'E': 0.17, 'F': 0.0, 'F#': 0.0, 'G': 0.49, 'G#': 0.01, 'A': 0.04, 'A#': 0.1, 'B': 0.0}
C alone  C 0.75  Cm 0.71  Am 0.62  F 0.57
C E G    C 0.97  Em 0.78  Cm 0.65  Am 0.61
E G C    C 0.97  Em 0.78  Cm 0.65  Am 0.61
C G      C 0.84  Cm 0.80  G 0.57  Gm 0.56
C E G A# C 0.84  Gm 0.68  Em 0.68  D# 0.59
patterns that share two notes with C: ['Cm', 'Em', 'Am']
switch cost 0: C C Am C Am Am Am
switch cost 0.1: C C C C Am Am Am
switch cost 3: Am Am Am Am Am Am Am

the song: tuning -0.5 cents, true chords C Am Dm G C F Am G
switch cost 0: right for 59.0% of the time, 75 pieces
switch cost 0.8: right for 77.0% of the time, 9 pieces`}</Output>
<Prose>Chord names are scored by <strong>overlap</strong>: the share of the labelled time that carries the right name. A frame at a wrong but related chord gets no credit; there are other scores that look at the root only. One very simple rival is to call the whole song by its commonest chord.</Prose>
<Prose>How much steadying helps depends on how long a chord lasts. We chose the switch cost on 30 separate pieces in which every chord lasts four beats. The best was 0.8. The same cost was then used for all test pieces, also for those with faster chords:</Prose>
<ChordResults />
<Table caption="Share of time with the right name, average over pieces." headings={['A chord lasts', 'Frame by frame', 'Steadied', 'Steadied ahead', 'One name, best choice']} rows={[['4 beats', '0.65', '0.89', 'in 60 of 60 pieces', '0.32'], ['2 beats', '0.61', '0.68', 'in 22 of 30, behind in 7', '0.27'], ['1 beat', '0.59', '0.49', 'in 4 of 30, behind in 26', '0.24']]} />
<Prose>With slow chords, steadying gains 0.24 (95% interval 0.22 to 0.26). At two beats the gain shrinks to 0.06 (0.02 to 0.11). At one beat it does harm: −0.10 (−0.14 to −0.07). There are 32 chords in such a piece, and the steadied strip has only 17 stretches on average. <strong>The switch cost is a belief about how fast chords change.</strong> Like the belief about tempo, it must fit the music.</Prose>
<Prose>Calling a whole piece by its commonest chord is the simple rival. Even when that chord is looked up in the answers, it is right for only a quarter to a third of the time. (Naming every piece C, the commonest chord of the 30 separate pieces, gives about 0.05, because each piece has its own key.)</Prose>
<Prose>Do the mistakes go where the shared notes point? Among the wrong frames of the four-beat pieces, 55% carry a name with two notes in common with the true chord. If the wrong names were spread evenly over the other five chords of the piece, it would be 34%. So yes, clearly more often, but far from always.</Prose>
<Prose>Tuning is a smaller matter here. When 30 pieces are played 40 cents too high, correcting for it raises the steadied score from 0.82 to 0.88. The average gain is 0.05 (0.02 to 0.10), but it comes from a few pieces: 13 gain and 11 lose. The program is <a href={files + 'run_chords.py'}>run_chords.py</a>, with <a href={files + 'run_chords.py.stdout.txt'}>its full output</a>.</Prose>

<H2>{"8. Who said what genre it is?"}</H2>
<Prose>The third job looks like the easiest: features in, genre out, any classifier will do. <a href={topic('audio-classification-sound-event-detection')}>Audio Classification</a> shows how clips are tagged. Here the question is what such a score means.</Prose>
<Prose>Six songs by four invented artists, placed on a map so that songs which sound alike lie close together. Give each song the genre of its nearest song:</Prose>
<SixFigure />
<Prose>With all other songs allowed, four of six are right. But look who the neighbours are: Ana’s songs find each other, and so do Cleo’s. If a song may not use another one by the same artist, two of six are right, and guessing would give three. The four right answers were not about genre. <strong>The method recognised the artist, and the artist came with the label.</strong></Prose>
<Prose>A new listener’s song is by an artist the program has never met. So the test must be too. This is the split rule from <a href={topic('ml-problem-formulation-baselines-data-leakage')}>data leakage</a>: find the thing that a new example will not share with the training data, here the artist, and keep each one wholly on one side. <a href={topic('speech-emotion-recognition-paralinguistics', '#6-the-split-decides-the-score')}>Speech Emotion Recognition</a> measures the same effect for speakers.</Prose>
<SplitFigure />
<Prose>Can such a leak arise with an ordinary classifier? We invented 20 worlds of music. Each has three made-up genres A, B and C, eight artists per genre and five short pieces per artist. A genre shifts the tempo and the brightness a little. An artist has a sound of their own: more or fewer overtones, louder or softer drums, a colouring of the frequency bands, as from one studio. Each piece becomes 81 numbers: the average and the spread of 40 band levels, and the tempo. A plain <a href={topic('linear-logistic-regression')}>logistic regression</a> names the genre. Chance is one in three.</Prose>
<Prose>To see what causes a gap, there are two more sets of worlds. In one, artists have no sound of their own. In the other they do, but the genres mean nothing: the names A, B and C are handed out without any effect on the music.</Prose>
<WorldsFigure />
<Table caption="Share of songs with the right genre, average of 20 worlds. Chance is 0.33." headings={['Worlds', 'Songs split', 'Artists split', 'Gap, 95% interval']} rows={[['artists have their own sound', '0.66', '0.45', '0.21 (0.18 to 0.25)'], ['artists have none', '0.61', '0.60', '0.01 (−0.01 to 0.03)'], ['own sound, genre means nothing', '0.55', '0.34', '0.21 (0.18 to 0.25)']]} />
<ul><li><strong>Look at the last row.</strong> There is nothing to learn about genre, and still the song split gives 0.55. The model recognises artists and recalls their label. With whole artists held out it falls to chance.</li>
<li>With their own sound the gap shows in all 20 worlds. Without it there is no clear difference: the song split is ahead in 12 worlds, behind in 6 and level in 2.</li>
<li>More numbers did not help with artists the model had never met. The tempo alone reaches 0.55 in the first set of worlds, better than all 81 numbers with 0.45, and is ahead in 17 of 20. A likely reason: the band levels carry the artists’ sound, and the model leaned on it.</li></ul>
<Prose>The size of these gaps follows from how strongly we made the artists differ. <strong>The experiment shows that such a leak can arise. It cannot say how large it is in real music.</strong></Prose>
<Program file="genre_split.py" />
<Output file="genre_split.py output, 20 worlds">{`  A1 (Ana) -> A2 (Ana): genre A, right
  A2 (Ana) -> A1 (Ana): genre A, right
  A3 (Ben) -> B3 (Dev): genre B, wrong
  B1 (Cleo) -> B2 (Cleo): genre B, right
  B2 (Cleo) -> B1 (Cleo): genre B, right
  B3 (Dev) -> A2 (Ana): genre A, wrong
all other songs allowed: 4 of 6 right

  A1 (Ana) -> B3 (Dev): genre B, wrong
  A2 (Ana) -> B3 (Dev): genre B, wrong
  A3 (Ben) -> B3 (Dev): genre B, wrong
  B1 (Cleo) -> B3 (Dev): genre B, right
  B2 (Cleo) -> B3 (Dev): genre B, right
  B3 (Dev) -> A2 (Ana): genre A, wrong
artist left out: 2 of 6 right

own sound            songs split 0.661  artists split 0.451  tempo alone 0.552  naming the artist 0.860
no own sound         songs split 0.612  artists split 0.602  tempo alone 0.537  naming the artist 0.057
genres mean nothing  songs split 0.552  artists split 0.340  tempo alone 0.336  naming the artist 0.851
chance: 1/3 for a genre, 1/24 for an artist.  worlds: 20`}</Output>
<H3>{"What real collections show"}</H3>
<Prose>Whether it does arise in real music has been measured. Flexer (2007) used 729 songs by 128 artists. A method that compares songs one by one scored 75.7% with songs split at random and 58.5% with whole artists held out. A method with one model per genre went from 69.0% to 61.2%. With the random split the first looked better, and the difference was significant. With artists held out it was not.</Prose>
<Prose>GTZAN, 1,000 half-minute excerpts in ten genres, has been the most used public collection. Sturm (2013) went through it excerpt by excerpt. That search found 50 exact repetitions and more recordings that appear twice in different form. All 100 blues excerpts are by nine artists. More than a third of the reggae is by one artist. Some labels are plainly wrong. When Sturm trained five published systems without artist overlap, all fell, by 7 to 25 percentage points, and their order changed. Several works published by then reported accuracies that a perfect system could not honestly reach with so many faulty labels.</Prose>
<H3>{"Who gives the labels, and what they leave out"}</H3>
<ul><li><strong>Sources differ.</strong> In GTZAN one researcher assigned them. In the Free Music Archive collection (FMA) the artists chose the genre themselves, and its authors note that artists may do so inconsistently or to be found more often. Others come from shops or from people who upload.</li>
<li><strong>One song, several labels.</strong> A song can be blues and rock and a dance tune. A list where exactly one is right creates errors that are nobody’s. Allow several labels, and say who gave them.</li>
<li><strong>Listeners disagree too.</strong> McKay and Fujinaga (2006) report a study in which listeners agreed with each other 76% of the time on six labels. We have read their report, not the study itself.</li>
<li><strong>“Other” erases.</strong> A list of ten genres with “world” or “other” at the end puts most of the planet’s music in one drawer. The name itself carries a history. In November 2020 the Recording Academy renamed its “World Music” award “Global Music”, to leave associations with colonialism behind.</li></ul>
<Prose>GTZAN’s ten names are a fact about one collection. They are no map of music.</Prose>

<H2>{"9. What the methods assume, and what you may use"}</H2>
<Prose>Today’s systems keep the outline of what you built, and learn the parts that were rules here.</Prose>
<TodayFigure />
<Prose>A network trained on annotated songs replaces the sum of rises, or the twelve folded numbers. What follows is often a best path as in sections 4 and 7, or a simple rule that keeps the peaks. Beat This! (2024) dropped the best path on purpose, because it forces a steady tempo and metre. On GTZAN, which has beat labels too, its authors report an F of 89.1 for beats and 78.3 for downbeats. Its unbroken runs are slightly shorter than those of an earlier system. The <strong>metre</strong> is how beats are grouped, for example in threes or fours. Each group is a <strong>bar</strong>, and its first beat is the <strong>downbeat</strong>. For chords, a system of April 2026 predicts whole stretches instead of frames, because networks that name frames still flicker.</Prose>
<Prose>The assumptions have not gone away. They moved into the training data. A paper of October 2026 splits its results by metre. For songs in steady groups of four, Beat This! gets a downbeat score of 78.9 (the total share in unbroken agreement, on a scale to 100). For other steady metres it is 54.4, and for songs that change metre 36.4. Three quarters of the pieces in the data were in steady fours. A 2025 survey of collections used to train music <em>generators</em> counted hours of music: 5.7% came from non-Western genres, and its regions leave out East Asia.</Prose>
<Prose>Human references have limits as well. Koops and others (2019) had four experts name the chords of the same 50 songs. Averaged over pairs of experts, they agreed on the root for 76% of the time and on the major or minor chord for 73%. When four-note chords and the lowest note had to match too, it was 54%. A program that agrees with one of them more often than the others do has learned that person’s habits.</Prose>
<Table caption="Before you trust a method on a piece of music, ask what it takes for granted." headings={['Step', 'Assumes', 'Look out for']} rows={[['Onset curve', 'sounds begin suddenly', 'choirs, strings, soft entries'], ['Tempo', 'one tempo, near the middle of the range', 'very slow or fast songs, half and double'], ['Beat path', 'equal steps', 'free tempo, uneven beats'], ['Chroma', 'twelve equal steps, known tuning', 'in-between pitches, old or detuned recordings'], ['24 patterns', 'three-note chords, one at a time', 'larger chords, music without chords'], ['Genre classifier', 'one right label, given by the right people', 'artists on both sides, “other”']]} />
<H3>{"Three permissions, not one"}</H3>
<Prose>“Open source” on a music tool answers one of three questions. May I use the <strong>code</strong>? May I use the trained <strong>model</strong>? And did anybody permit the use of the <strong>recordings</strong> it was trained on?</Prose>
<Table caption="Some tools and collections, as their own pages stated on 23 and 24 December 2026. None of these was run here except librosa." headings={['Name', 'What it is', 'Terms']} rows={[['librosa', 'analysis library in Python', 'code ISC'], ['mir_eval 0.8.2', 'scoring library', 'code MIT'], ['Beat This!', 'beat and downbeat tracker', 'code and model MIT; its page notes that some training files are fully copyrighted and leaves the judgement to the user'], ['madmom 0.16.1', 'beats, chords, onsets', 'code BSD; models CC BY-NC-SA 4.0, no commercial use'], ['Essentia', 'large analysis library with models', 'code AGPLv3; its makers’ models CC BY-NC-SA 4.0 or by agreement'], ['FMA', '106,574 tracks with genres', 'code MIT, metadata CC BY 4.0, each recording under the licence its artist chose'], ['MTG-Jamendo', 'over 55,000 tracks with tags', 'metadata CC BY-NC-SA 4.0, recordings under Creative Commons licences one by one; the collection is offered for non-commercial research and academic use only'], ['GTZAN', '1,000 excerpts', 'no commercial licence, according to the MARBLE benchmark (2023)']]} />
<Prose>A song usually has two sets of rights, one in the composition and one in the recording. In the European Union, Directive 2019/790 lets research organisations copy works they lawfully have access to for text and data mining (Article 3). For everybody else such copying is allowed unless the rightholders have expressly reserved it (Article 4). Other countries have other rules, and this is a pointer, not legal advice. A licence also does not settle what is fair. An artist who shared a song for listening may not have meant it as training data. Keep a list of what you used, under which terms, and a way to take a song out again.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"10. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Two bands, five frames — warm-up"}</H3>
<Prose>Levels in decibels. Band 1: 20, 26, 24, 21, 33. Band 2: 9, 9, 31, 27, 24. Compute the onset curve. In which frame would a plain sum of all changes hide part of a new sound, and how much?</Prose>
<details><summary>Hint</summary><Prose>Write down the change from the frame before in each band. Cross out the negative ones.</Prose></details>
<details><summary>Solution</summary><Prose>Changes in band 1: +6, −2, −3, +12. In band 2: 0, +22, −4, −3. The curve is 0, 6, 22, 0, 12. All changes together would give 6, 20, −7, 9. So the new sound in frame 2 would lose 2 and the one in frame 4 would lose 3.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Which tempos fit? — core"}</H3>
<Prose>A curve was computed at 22,050 samples per second with a hop of 512. It matches itself best at lags 22, 43, 65 and 86. Which tempos fit? A colleague says that the song has 117 beats per minute, from the first lag. Can you do better without a shorter hop?</Prose>
<details><summary>Hint</summary><Prose>There are 22,050/512 = 43.07 frames per second. A lag is a whole number, but the true period need not be. What do the later lags tell about it?</Prose></details>
<details><summary>Solution</summary><Prose>60 × 43.07/lag gives 117.5, 60.1, 39.8 and 30.0 beats per minute. The four lags are about 1, 2, 3 and 4 times one period. Lag 86 divided by 4 is 21.5 frames, which gives 120.2. The rounding of a lag by up to half a frame matters four times less at four times the lag. So about 120, or 60 for somebody who marks every second beat; 40 and 30 fit the curve as well, but are slower than most people would mark. From the curve alone no level is the right one.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Trace a path — core"}</H3>
<Prose>Ten frames with <M>{"o=6,0,0,1,3,0,2,0,0,5"}</M> and an expected step of 3. Steps from 2 to 6 are allowed. Fill in Best and From for <M>{"w=2"}</M> and walk back. Then find the weight at which the answer changes, and say what the new path gives up.</Prose>
<details><summary>Hint</summary><Prose>For steps of 2, 3, 4, 5 and 6 the squared logarithms are 0.342, 0, 0.172, 0.543 and 1. For the last question write both totals with <M>{"w"}</M> in them.</Prose></details>
<details><summary>Solution</summary><Prose>Best: 6, 0, 5.32, 7, 8.66, 6.32, 9.97, 8.66, 9.29, 14.97. From: —, —, 0, 0, 0, 3, 4, 4, 6, 6. Walking back from frame 9: 9, 6, 4, 0. This path has 16 points of onsets and costs <M>{"(0.172+0.342+0)w=0.514\\,w"}</M>. The even path 0, 3, 6, 9 has 6 + 1 + 2 + 5 = 14 and costs nothing. They are level at <M>{"w=2/0.514=3.9"}</M>. Above that the even path wins. It gives up the strong hit at frame 4 for the weak one at frame 3. (No other path is best at any weight from 1 to 20.)</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Four keys, two names — core"}</H3>
<Prose>Somebody holds down the piano keys 50, 53, 57 and 60. Ignore overtones. Fold them, compare with the 24 patterns and say which name wins. Then the left hand adds key 38. What changes? Now it plays 41 instead of 38. What could a musician use that the twelve numbers do not contain?</Prose>
<details><summary>Hint</summary><Prose>Classes are the remainders after division by 12. A pattern with three notes has length <M>{"\\sqrt3"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>The remainders are 2, 5, 9 and 0: D, F, A, C. Dm is D, F, A and F major is F, A, C. Each finds three of the four notes: <M>{"3/(\\sqrt4\\,\\sqrt3)=0.87"}</M>. It is a tie. With 38 there are two Ds: <M>{"v"}</M> has length <M>{"\\sqrt{4+1+1+1}=\\sqrt7"}</M>, and Dm gets <M>{"4/(\\sqrt7\\sqrt3)=0.87"}</M> while F gets 0.65. With 41 there are two Fs. F is in both chords, so both get 0.87 and the tie stays. A musician would hear, or see on the keyboard, that the lowest note is an F and lean towards F. Folding has thrown that away. Four-note names exist for this case, Dm7 and F6, and they contain the same four classes: even a longer list would not decide it without the lowest note.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Repair a score — core"}</H3>
<Prose>This function is meant to count right beats. Find an input for which it gives more than 1, explain why, and repair it.</Prose>
<CodeBlock language="python" filename="hits.py">{`def beat_score(true, found, tolerance=0.07):
    hits = sum(any(abs(f - t) <= tolerance for t in true) for f in found)
    return 2 * hits / (len(true) + len(found))


print(round(beat_score([1.0, 2.0], [0.95, 1.0, 1.05, 2.0]), 2))`}</CodeBlock>
<Output file="hits.py output">{`1.33`}</Output>
<details><summary>Hint</summary><Prose>How many of the four found beats are counted? How many true beats are there?</Prose></details>
<details><summary>Solution</summary><Prose>All four found beats are within 70 ms of some true beat, so three marks share the beat at 1.0. A true beat may be used once only:</Prose>
<CodeBlock language="python" filename="hits_repaired.py">{`def beat_score(true, found, tolerance=0.07):
    free, hits = sorted(true), 0
    for f in sorted(found):
        while free and free[0] < f - tolerance:
            free.pop(0)                     # too early for this mark and all later ones
        if free and free[0] <= f + tolerance:
            free.pop(0)
            hits += 1
    return 2 * hits / (len(true) + len(found))


print(round(beat_score([1.0, 2.0], [0.95, 1.0, 1.05, 2.0]), 2))`}</CodeBlock>
<Output file="hits_repaired.py output">{`0.67`}</Output>
<Prose>Two pairs, 2 × 2/6. There are other good repairs. The two-finger walk in <Id>{"scores.py"}</Id> does the same. A general matching between two sets, with an edge for every pair within the tolerance, gives the same count and also works when the allowed error differs from beat to beat. Pairing each true beat with its nearest mark is not enough by itself: two true beats could claim the same mark. All versions still have to say what happens when both lists are empty; here the division fails.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Design the split — main task"}</H3>
<Prose>You have this list and want to know how well a genre classifier will do on songs by artists it has not met. Put the songs into two groups for training and test. Name what your split still cannot protect against.</Prose>
<Table caption="Eight rows of a made-up collection." headings={['Song', 'Artist', 'Album', 'Note', 'Label', 'Label given by']} rows={[['r1', 'Kestrel', 'North', '—', 'folk', 'artist'], ['r2', 'Kestrel', 'North', 'live version of r1', 'folk', 'artist'], ['r3', 'Lumen', 'Glass', '—', 'electronic', 'shop'], ['r4', 'Lumen and Kestrel', 'Glass', '—', 'electronic', 'shop'], ['r5', 'Odile', 'Harbour', '—', 'folk', 'artist'], ['r6', 'Pell', 'Static', '—', 'electronic', 'shop'], ['r7', 'Quarry', 'Static', 'song by Odile, played by Quarry', 'folk', 'shop'], ['r8', 'Rook', 'Sundries', '—', 'other', 'shop']]} />
<details><summary>Hint</summary><Prose>Draw a line between any two songs that share something a new song would not share. What hangs together must stay together.</Prose></details>
<details><summary>Solution</summary><Prose>r1 and r2 are one song, r4 joins Lumen and Kestrel, so r1 to r4 form one group. r7 is Odile’s song, and it is on the same album as r6, so r5, r6 and r7 belong together. r8 stands alone. One valid split is r1 to r4 for training and r5 to r7 for the test, and the reverse is just as valid. Each side then has both folk and electronic. If you decide that a shared album name does not matter, r6 may be moved on its own. Then check first whether “Static” is one release with one sound engineer, and notice that the test side is left with folk only, which cannot test a genre classifier. r8 cannot be used: “other” says only what somebody did not find in their list. Give it a real label or leave it out of the score, and say so.</Prose><Prose>What remains: all artists’ labels are folk and most shop labels are electronic, so the source of the label is tied to the genre. The table does not show producers, studios or shared samples. Seven songs in two groups are far too few for a score with any meaning. And a good result would still mean agreement with whoever gave the labels.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Your own thirty seconds — project"}</H3>
<Prose>Choose about thirty seconds of music that you may use: something you play or clap yourself, or a recording whose licence allows it. Then:</Prose>
<ol><li>Write down the times of the beats, twice, on different days. Do it by one of these routes: mark the peaks you see in a drawing of the waveform; step through a video of the player, a dancer or a conductor and note the frames; tap a key while a program notes the time.</li><li>Score your second list against your first with <Id>{"scores.py"}</Id>.</li><li>Run <Id>{"onset_tempo.py"}</Id> and <Id>{"beat_path.py"}</Id> on the recording, read at 16,000 samples per second with one channel, and score the result against both lists.</li><li>Find the longest stretch where the tracker goes wrong. Name the assumption that failed there.</li></ol>
<details><summary>Hint</summary><Prose>If the F score is near two thirds, draw both lists on one time axis before you blame the tracker. If everything is late or early by the same amount, look at the clock of your marking first.</Prose></details>
<details><summary>Solution</summary><Prose>There is no single right result. A good report has your agreement with yourself first, because no tracker can be expected to agree with you better than you do. It gives F with its tolerance, the longest run, and the longest run at any level. It shows the same scores for a rigid grid. It names one failure with its time and a cause that you checked, for example by trying another expected step or another weight. And it says who made the recording and under which terms you used it.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://www.audiolabs-erlangen.de/resources/MIR/FMP/C6/C6.html">Meinard Müller, FMP notebooks, chapter 6</a>: tempo and beat tracking with runnable code and real recordings, including <a href="https://www.audiolabs-erlangen.de/resources/MIR/FMP/C6/C6S3_BeatTracking.html">a waltz on which the method of section 4 fails at one level</a>. Read it after section 5.</li>
<li><a href="https://www.audiolabs-erlangen.de/resources/MIR/FMP/C5/C5S2_ChordRec_Templates.html">The same notebooks on chord patterns</a> and <a href="https://www.audiolabs-erlangen.de/resources/MIR/FMP/C5/C5S3_ChordRec_HMM.html">on steadying them with a hidden Markov model</a>, with songs by the Beatles as test. They go with sections 6 and 7.</li>
<li><a href="https://arxiv.org/abs/1306.1461">Bob Sturm, The GTZAN dataset: its contents, its faults</a>. Long, and easy to read. A model of what looking at one’s data means.</li>
<li><a href="https://github.com/CPJKU/beat_this">Beat This!</a>. Its page has a notebook that tracks a song of your own in the browser. Use it for step 4 of the project.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li>Daniel Ellis (2007), <a href="https://hajim.rochester.edu/ece/sites/zduan/teaching/ece472/reading/Ellis_2007.pdf">Beat Tracking by Dynamic Programming</a>, sections 2 to 4: the recursion, the preference near 120, the tapping data, and the 58.8% on real excerpts.</li>
<li><a href="https://mir-eval.readthedocs.io/latest/api/beat.html">mir_eval, beat</a> and <a href="https://mir-eval.readthedocs.io/latest/api/chord.html">chord</a>: 70 ms, 17.5%, the other levels, overlap weighted by time.</li>
<li><a href="https://librosa.org/doc/0.11.0/generated/librosa.beat.beat_track.html">librosa 0.11.0, beat_track</a>: defaults. The smoothing of the curve was read in the installed source.</li>
<li>Arthur Flexer (2007), <a href="https://archives.ismir.net/ismir2007/paper/000341.pdf">A Closer Look on Artist Filters for Musical Genre Classification</a>, Tables 1 to 3.</li>
<li>Bob Sturm (2013), <a href="https://arxiv.org/abs/1306.1461">The GTZAN dataset</a>, version 1.</li>
<li>Cory McKay and Ichiro Fujinaga (2006), <a href="https://archives.ismir.net/ismir2006/paper/000109.pdf">Musical Genre Classification: Is It Worth Pursuing and How Can It Be Improved?</a>, section 3.</li>
<li>Hendrik Vincent Koops and others (2019), <a href="https://doi.org/10.1080/09298215.2019.1613436">Annotator subjectivity in harmony annotations of popular music</a>, abstract and Table 3.</li>
<li>Francesco Foscarin, Jan Schlüter and Gerhard Widmer (2024), <a href="https://arxiv.org/abs/2407.21658">Beat This!</a>. <a href="https://arxiv.org/abs/2610.14817">Explore This!</a> (October 2026), Table 3: downbeats by metre. <a href="https://arxiv.org/abs/2605.12287">A study of failures on the SMC collection</a> (May 2026): slow songs and the lower limit. <a href="https://arxiv.org/abs/2604.24386">Chords as whole stretches</a> (April 2026).</li>
<li><a href="https://arxiv.org/abs/2502.07328">Mehta and others (2025)</a>: the share of hours by region in data for music generation.</li>
<li>Collections and terms: <a href="https://github.com/mdeff/fma">FMA</a> and <a href="https://arxiv.org/abs/1612.01840">its paper</a>; <a href="https://github.com/MTG/mtg-jamendo-dataset">MTG-Jamendo</a>; <a href="https://arxiv.org/abs/2306.10548">MARBLE</a>; <a href="https://github.com/CPJKU/madmom">madmom</a>; <a href="https://essentia.upf.edu/models.html">Essentia’s models</a>.</li>
<li><a href="https://www.wipo.int/wipolex/en/text/513598">Directive (EU) 2019/790</a>, Articles 3 and 4. <a href="https://www.grammy.com/news/why-grammy-awards-best-global-music-album-category-name-change-matters/">Recording Academy, November 2020</a>, on the change of name.</li>
<li>The music and the runs: <a href={files + 'data-provenance.md'}>how the pieces were made and scored</a>; <a href={files + 'README.md'}>how to run the programs</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now turn a spectrogram into an onset curve; read several tempos from one curve and say why more than one fits; trace a best beat path and predict what its weight does; score beats with a stated tolerance and against a well-fitted rival; fold pitches into twelve classes and say what is lost; name chords and steady the names; split a collection so that no artist is on both sides; and ask who gave the labels and who allowed the use of the music.</Prose>
<Prose>Both best paths here say the same thing in two ways: trust each frame, but make sudden changes earn their place. How much they must earn is an assumption about the music.</Prose>
<Prose>Related lessons: <a href={topic('hidden-markov-models-hmm')}>Hidden Markov Models</a> gives the switch cost its meaning as a probability. <a href={topic('ml-problem-formulation-baselines-data-leakage')}>ML Problem Formulation, Baselines & Data Leakage</a> treats grouped splits in general. <a href={topic('audio-classification-sound-event-detection')}>Audio Classification & Sound Event Detection</a> labels sounds that need no beat. <a href={topic('hypothesis-testing-confidence-intervals')}>Hypothesis Testing & Confidence Intervals</a> explains the intervals. <a href={topic('audio-music-generation-audiolm-musicgen-udio-suno')}>Audio & Music Generation</a> goes the other way, from a description to music.</Prose>
</section>
</div> };
