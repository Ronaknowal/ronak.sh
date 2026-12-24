import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { DistanceFigure, HabitFigure, LadderFigure, PlaneFigure, SlideFigure, SourceFigure, SplitFigure, ThreeFigure, VotesFigure } from '../../components/lesson-labs/speech-emotion-reading-flow/SeFigures.jsx';
import { LadderLab, ShiftLab, SplitLab, VoiceButtons } from '../../components/lesson-labs/speech-emotion-reading-flow/SeLabs.jsx';
import { Table } from '../../components/lesson-labs/speech-emotion-reading-flow/SeShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/speech-emotion/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-one-loud-call", "1. One loud call"], ["2-where-labels-come-from", "2. Where labels come from"], ["3-five-listeners", "3. Five listeners"], ["4-what-can-be-measured", "4. What can be measured"], ["5-high-for-whom", "5. High for whom?"], ["6-the-split-decides-the-score", "6. The split decides the score"], ["7-count-each-class-then-each-person", "7. Count each class, then each person"], ["8-pretrained-models-words-and-health-claims", "8. Pretrained models, words, and health claims"], ["9-what-science-and-law-say-and-what-to-build", "9. What science and law say, and what to build"], ["10-practice", "10. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Speech Emotion Recognition & Paralinguistics', readTime: '~55 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="semo-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Samples, frames, decibels and harmonics, as in Audio Sampling, Spectrograms & Speech Data Pipelines; labels from several people, as in Data Annotation & Labeling; recall, as in Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE).">Find out what a label such as “angry” really records, measure what a voice does, and test a model so that its score means something.</LessonIntro>

<Prose>A phone company wants a program that flags angry callers. The recording is a list of numbers. Which of those numbers is “angry”? None of them. Somebody has to say so first, and that is where this lesson begins.</Prose>
<Prose opening="route">Two sittings work well: sections 1 to 5, then 6 to 9. A shorter route is sections 1 to 7 and 9, without the parts marked deeper; it is enough for every practice task except one test in task 7.</Prose>
<Prose><strong>You do not need to hear the sounds.</strong> Every sound is also drawn or written in numbers, and no practice task needs listening. All sounds are generated; nobody was recorded.</Prose>

<H2>{"1. One loud call"}</H2>
<Prose>Sam calls about a bill. The call is flagged as angry, and a supervisor joins in. Sam is surprised: “I have always had a loud voice. I’m not angry.”</Prose>
<Prose>Nothing was wrong with the microphone, and the program did what it was built to do. It mixed up three things that can differ:</Prose>
<ThreeFigure />
<ul><li><strong>Felt:</strong> what goes on in the person.</li><li><strong>Shown:</strong> what the voice, the face and the body do.</li><li><strong>Perceived:</strong> what somebody else takes it to mean.</li></ul>
<Prose>A person can feel anger and hide it, or sound angry in a play and feel fine. So here is the sentence to keep: <strong>a label such as “angry” records what listeners said about a recording, or what an actor was asked to play. It does not record what the speaker feels.</strong></Prose>
<Prose><strong>Speech emotion recognition</strong> is the name for programs that predict such labels from a voice. The name promises more than the labels hold. They belong to a wider field, <strong>paralinguistics</strong>: everything a voice carries besides the words, such as pitch, loudness, pace and pauses.</Prose>

<H2>{"2. Where labels come from"}</H2>
<Prose>Before you train anything, ask who wrote the label, and when. There are three common kinds of recording:</Prose>
<SourceFigure />
<ul><li><strong>Acted:</strong> someone performs a feeling on request. This is clean and balanced, and the label is an instruction.</li><li><strong>Provoked:</strong> a situation is arranged that should bring something out. What each person then felt remains a guess.</li><li><strong>Natural:</strong> speech that would have happened anyway. Strong moments are rare, and listeners label them afterwards.</li></ul>
<Prose>Acted and natural speech are not interchangeable. A German study compared short passages from radio programmes with the same passages performed from a transcript by 42 actors. Five of 13 combined voice measures differed, and the actors’ pitch moved more. Mean pitch and speaking rate did not differ clearly.</Prose>
<H3>{"Names or scales"}</H3>
<Prose>A label can be a name from a list: angry, sad, neutral. It can also be a position on a scale. Two scales are used most. <strong>Arousal</strong> says how activated someone seems, from sleepy to excited. <strong>Valence</strong> says how pleasant the state seems, from unpleasant to pleasant.</Prose>
<PlaneFigure />
<Prose>The places are only an illustration. The drawing shows why both scales are needed: “angry” and “excited” are both activated, and only valence separates them. Loudness alone may hint at arousal. It says nothing about which side.</Prose>
<Prose>A scale does not solve the problem of section 1. It is still a listener’s answer, only a finer one. What if listeners disagree?</Prose>

<H2>{"3. Five listeners"}</H2>
<Prose>Five people label six calls. These votes are invented, to keep the arithmetic small. The last column is the share of listeners who chose A:</Prose>
<VotesFigure />
<Prose>The usual rule is the <strong>majority</strong>: a label wins with more than half of the votes, here three. <a href={topic('data-annotation-labeling')}>Data Annotation & Labeling</a> introduces it. Look at what it does to three of these calls.</Prose>
<ul><li>Calls 2 and 3 differ by a single vote and receive opposite labels.</li><li>Calls 1 and 2 receive the same label, though only one of them was clear.</li><li>Call 6 has no majority. It is thrown away.</li></ul>
<Prose>Throwing calls away is common. One study counted the clips lost under this rule in well-known collections: 45% of the MSP-Podcast corpus, 31% of IEMOCAP and 36% of CREMA-D. The milder <strong>plurality</strong> rule, most votes wins even without half, still loses 20%, 25% and 9%. The lost clips are the ones people could not agree on, so a test without them is easier than the real calls will be.</Prose>
<H3>{"Keep the spread"}</H3>
<Prose>The other choice is to keep the <strong>vote spread</strong>: the share of listeners behind each answer. Call 2 becomes 60% angry, 40% neutral. Call 6 stays, with 40%, 40% and 20%. A model can be trained towards these shares, and its output then answers an honest question: <em>what share of listeners would say “angry”?</em></Prose>
<H3>{"How far do they agree?"}</H3>
<Prose>Five listeners form ten pairs. Count the pairs that gave the same answer. Call 2 has three votes A, which make 3 pairs, and two votes N, which make 1: 4 of 10. The six calls have 10, 4, 4, 6, 10 and 2 agreeing pairs. That is 36 of 60, so the <strong>pairwise agreement</strong> is 0.60.</Prose>
<Program file="votes.py" />
<Output file="votes.py output">{`votes   majority   share A   agreeing pairs
AAAAA   A             1.0         10 of 10
AAANN   A             0.6          4 of 10
AANNN   N             0.4          4 of 10
NNNNA   N             0.2          6 of 10
NNNNN   N             0.0         10 of 10
AANNO   none          0.4          2 of 10
mean agreement 0.60, by chance 0.473, Fleiss' kappa 0.24`}</Output>
<Prose>The last line also prints a kappa. The next part, marked deeper, explains it; nothing later depends on it.</Prose>
<H3>{"Deeper: agreement beyond chance"}</H3>
<Prose>Some pairs would agree by luck. Of the 30 votes, 13 are A, 16 are N and 1 is O. Two votes drawn at random with these shares match with probability</Prose>
<Equation>{"\\left(\\tfrac{13}{30}\\right)^2+\\left(\\tfrac{16}{30}\\right)^2+\\left(\\tfrac{1}{30}\\right)^2=0.473"}</Equation>
<Prose><strong>Fleiss’ kappa</strong> asks how much of the room above chance was used: (0.600 − 0.473) / (1 − 0.473) = 0.24. It is 1 for full agreement and 0 for the level of chance. It extends the idea of Cohen’s kappa, which compares two people. The MSP-Podcast corpus reports a kappa of 0.41 for its emotion names; its paper calls the measure Fleiss’ in one place and Cohen’s in another. A low value need not mean careless listeners. The recordings themselves may allow several readings.</Prose>
<FlowCheck prompt="A data card says: “12% of the clips are angry.” What should it say instead?"><Prose>Who said so and by what rule. For example: “In 12% of the clips, at least three of five listeners chose ‘angry’ from a list of four words.” It should also say how many clips were dropped because no word won.</Prose></FlowCheck>
<Prose>Whatever the listeners answered, they answered it to a sound. What was there to go by?</Prose>

<H2>{"4. What can be measured"}</H2>
<Prose>We use generated voices with two settings, <strong>usual</strong> and <strong>raised</strong>. Raised means louder, higher and with stronger high harmonics. These are settings of a program and not feelings, and none of these voices stands for a person or for the calls of section 3. They leave out words, breath, and nearly everything that makes a voice human. In return we know exactly how each one was made.</Prose>
<H3>{"Loudness depends on the microphone"}</H3>
<Prose>The <strong>level</strong> of a frame is its power in decibels. It is easy to compute and easy to misread:</Prose>
<DistanceFigure />
<Prose>In the open, each doubling of the distance takes away 6 dB. Suppose a voice is raised by 8 dB while the phone moves from 10 to 40 cm. The level changes by 8 − 12 = −4 dB, so the raised voice arrives <em>weaker</em> than the usual one did. Rooms change this, and many phones adjust the level by themselves.</Prose>
<H3>{"Pace, pauses and voice quality"}</H3>
<Prose>The <strong>rate</strong> is the number of syllables per second. The <strong>share of pauses</strong> is the share of frames without voice. Both depend on the sentence and on the speaker’s habits. <strong>Voice quality</strong> is a group of measures for how the sound is made: how fast the high harmonics fade, and how regular the pulses are. We use one of them, the <strong>balance</strong>: power from 1,000 to 4,000 Hz against power below 1,000 Hz, in decibels.</Prose>
<H3>{"Pitch: slide a copy"}</H3>
<Prose>The vocal folds open and close in pulses. The number of pulses per second, <M>{"f_0"}</M>, is the pitch of the voice. So the sound nearly repeats itself after each pulse. To find the repeat, slide a copy of the sound along the sound, multiply the numbers that meet, and look for the shift with the best match. This is <strong>autocorrelation</strong>.</Prose>
<Prose>Here is a list of 16 numbers, taken at only 800 per second. The shift is called the <strong>lag</strong>, counted in samples.</Prose>
<SlideFigure />
<Prose>Large products mean that peaks meet peaks. At lag 8 the copy fits perfectly. One repeat lasts 8/800 of a second, and the pitch is 800/8 = 100 Hz.</Prose>
<Prose>Yet the plain <em>sum</em> is larger at lag 4: 51 against 40. That is no better fit. A longer shift simply leaves fewer pairs, 8 instead of 12. Divide by the number of pairs and the order turns round: 4.25 against 5.00.</Prose>
<Program file="pitch_by_hand.py" />
<Output file="pitch_by_hand.py output">{`lag   sum   pairs   mean
  3    -9      13  -0.69
  4    51      12   4.25
  5     3      11   0.27
  6   -45      10  -4.50
  7    -3       9  -0.33
  8    40       8   5.00
  9     5       7   0.71
 10   -27       6  -4.50
largest sum: lag 4
lag 8: the sound repeats every 8/800 s, pitch 100 Hz`}</Output>
<H3>{"Twice as high, half as high"}</H3>
<Prose>Choosing lag 4 would have given 200 Hz, twice the true pitch. A factor of 2 in pitch is called an octave, so this mistake is an <strong>octave error</strong>. It threatens when every second pulse is a little weaker, as in the list above. The sound then repeats only after two pulses, and we count full repeats. The opposite mistake exists too. A sound that repeats after 8 samples also repeats after 16, so twice the lag fits just as well and would give half the pitch. Our rule has two parts: <strong>use the mean, and when several lags nearly tie, take the shortest.</strong> Nearly means within a tenth of the best. Programs for real speech also follow the pitch from frame to frame, because it seldom jumps.</Prose>
<Prose><strong>Which shift makes this voice match itself?</strong> The voice below has 100 strong pulses a second and a weaker one halfway between them. It repeats 100 times a second, and at 16,000 samples per second the right shift is 160.</Prose>
<ShiftLab />
<Prose>Switch from the sum to the mean, and the chosen shift moves from 80 to 160. With nothing between the strong pulses, both rules are right.</Prose>
<H3>{"A voice in seven numbers"}</H3>
<Prose>This program makes one short generated sentence twice and measures it. The pitch it finds can be compared with the pitch it was given.</Prose>
<VoiceButtons />
<Program file="measure_clip.py" />
<Output file="measure_clip.py output">{`setting   pitch made   pitch found    level   balance   pauses   length
usual         109 Hz        110 Hz  -26.2 dB  -19.5 dB     16%    1.04 s
          -0.1 semitones from this voice's own usual 110 Hz
raised        138 Hz        138 Hz  -20.2 dB  -11.1 dB     16%    1.04 s
          +3.9 semitones from this voice's own usual 110 Hz`}</Output>
<Prose>The measuring itself is in <a href={files + 'voices.py'}><Id>{"voices.py"}</Id></a>. It returns seven numbers per clip: middle pitch, spread of the pitch, level, balance, share of pauses, length, and background level. Over 12,000 generated clips the middle pitch was off by 0.05 semitones in the middle case and never by a factor of two (<a href={files + 'one_measurement.py'}><Id>{"one_measurement.py"}</Id></a>). Section 5 explains the semitone: twelve of them make a factor of two. Real voices are much harder.</Prose>
<Prose>Now we have a pitch in hertz. Is 165 Hz high?</Prose>

<H2>{"5. High for whom?"}</H2>
<Prose>That question has no answer until you know who is speaking. Give each speaker an <strong>own usual pitch</strong> <M>{"f_{own}"}</M>, measured in earlier ordinary speech, and ask how far the pitch is from there.</Prose>
<LadderFigure />
<Prose>Hearing and music treat equal <em>ratios</em> of pitch as equal steps. An octave, a factor of 2, has 12 <strong>semitones</strong>. The distance in semitones is</Prose>
<Equation>{"12\\log_2\\frac{f_0}{f_{own}}"}</Equation>
<Prose>For a speaker with 110 Hz, 165 Hz is 12 log₂ 1.5 = 7.0 semitones up. For one with 220 Hz the same 165 Hz is 5.0 semitones <em>down</em>.</Prose>
<Prose><strong>High or low for whom?</strong> Keep the pitch and change the speaker.</Prose>
<LadderLab />
<Prose>In our generated data this matters a great deal. We asked a model to tell raised from usual for speakers it had never met, with one measurement at a time. A score of 0.50 is what guessing gives and 1 is perfect; section 7 defines it. The program is <a href={files + 'one_measurement.py'}><Id>{"one_measurement.py"}</Id></a>.</Prose>
<Table caption="Average over ten generated worlds. The own usual pitch came from five earlier clips per speaker, which were not scored." headings={['The only measurement', 'Score on new speakers']} rows={[['length', '0.50'], ['pitch in hertz', '0.62'], ['level', '0.72'], ['pitch from the own usual, in semitones', '0.88']]} />
<H3>{"What a baseline asks for"}</H3>
<Prose>An <strong>own baseline</strong>, measurements from a person’s earlier usual speech, is not free. It needs</Prose>
<ul><li>a caller who is known, and recognised again;</li><li>stored voice data, with a legal ground for keeping it;</li><li>several earlier calls;</li><li>somebody who can say that those calls were usual ones.</li></ul>
<Prose>A first-time caller offers none of these. And if the earlier calls were not usual, the baseline misleads. Section 7 shows how badly.</Prose>

<H2>{"6. The split decides the score"}</H2>
<Prose>We have clips with seven numbers each, and a setting to predict. Take a very simple model: for a test clip, find the <strong>five nearest</strong> training clips, those with the most similar numbers, and answer what most of them were. This is <a href={topic('k-nearest-neighbors-knn')}>k-nearest neighbours</a> with k = 5. Each measurement is first scaled to the same spread.</Prose>
<Prose>Which clips should be test clips? There are several ways to divide the same data:</Prose>
<SplitFigure />
<Prose>New rooms work the same way. To see what each split hides, we built data whose cause we know. In a <strong>world</strong>, 24 generated speakers say 12 sentences in 12 rooms, 600 clips in all. The label is always correct. What differs is which clips are raised:</Prose>
<ul><li>In one world it is a coin toss.</li><li>In the others the setting goes with the <em>speaker</em>, the <em>sentence</em> or the <em>room</em>: half of the names are raised in about 90% of their clips, the other half in about 10%.</li></ul>
<Prose>Real collections drift into this easily: every script line is written for one emotion, or the complaints are recorded in one office.</Prose>
<Prose><strong>What does each split hide?</strong> In the lab the setting goes with the sentence and the test clips are random. Look at the frames in the table, then test on new sentences.</Prose>
<SplitLab />
<Table caption="Five nearest clips: score, average of ten generated worlds. In bold, the split that separates the cause." headings={['The setting goes with', 'Random clips', 'New speakers', 'New sentences', 'New rooms']} rows={[['nothing', '0.85', '0.82', '0.83', '0.82'], ['the speaker', '0.85', <strong>0.78</strong>, '0.83', '0.82'], ['the sentence', '0.90', '0.87', <strong>0.72</strong>, '0.88'], ['the room', '0.85', '0.82', '0.84', <strong>0.78</strong>]]} />
<Prose>In each of the last three rows, <strong>on average only the split that separates the cause shows the full drop</strong>. It was below random clips in all ten worlds, and the lowest of the four in 9 (speaker), 10 (sentence) and 7 (room) of them. The drop is 0.17 for sentences and 0.07 for speakers and rooms. Part of it is not caused by our allocation: even with a coin toss, new speakers and new rooms cost about 0.03, because an unknown voice or room is harder in any case. What remains is about 0.03 for speakers (above zero in 10 of 10 worlds) and 0.04 for rooms (in 7 of 10). That is small. The intervals printed below stay above zero; they draw whole worlds again and again. A second simple model, <a href={topic('linear-logistic-regression')}>logistic regression</a>, shows the same pattern with smaller drops; the output below prints both.</Prose>
<H3>{"What we built in, and what we found"}</H3>
<Prose>These ten worlds were made after the plan was written; we had tried the idea on a few others before. Some of the result is our own doing. When 90% of a sentence’s clips are raised, a rule that never listens and only knows <em>which sentence</em> it is must score about 0.90. It pays to print such rules beside a model:</Prose>
<Table caption="Rules on random clips, average of ten worlds. The last row sees only the name of the speaker, the sentence or the room, whichever the setting goes with." headings={['Rule', 'Nothing', 'Speaker', 'Sentence', 'Room']} rows={[['the commonest setting', '0.49', '0.47', '0.48', '0.48'], ['length only', '0.48', '0.47', '0.56', '0.48'], ['level only', '0.72', '0.70', '0.72', '0.69'], ['the name only', '—', '0.90', '0.90', '0.90']]} />
<Prose>Look at the sentence world. On random clips the model scored 0.90, and so does a rule that never heard a sound. So that score is no evidence of listening. Length alone gets 0.56 there, a little above guessing, because each sentence has its own length. The first rule falls just below 0.50: the setting that is commoner in the training clips tends to be the rarer one among the clips left out.</Prose>
<Prose>The model gets seven measurements and no names. Can it use a name all the same? Look at the five nearest clips of a random test clip. In the sentence world 3.0 of them share its sentence, and a random draw would give 0.4. For speakers it is 1.1 against 0.2, for rooms 1.6 against 0.4 (<a href={files + 'shared_names.py'}><Id>{"shared_names.py"}</Id></a>). Clips with the same name lie close together, so their labels leak into the answer.</Prose>
<Prose>Sentences leak most, and that follows from our choice of measurements. Two of the seven, length and share of pauses, nearly name the sentence, whatever the label does: even in the coin-toss world 2.6 of the five nearest share it. We looked into this after seeing the scores. Without the two measurements the sentence drop is no longer the largest:</Prose>
<Table caption="Drop from random clips to the split that separates the cause, average of the same ten worlds." headings={['The setting goes with', 'All seven', 'Without length and pauses']} rows={[['the speaker', '0.065', '0.074'], ['the sentence', '0.172', '0.065'], ['the room', '0.069', '0.086']]} />
<Prose>The program is <a href={files + 'which_measurements.py'}><Id>{"which_measurements.py"}</Id></a>. So the sizes belong to our made-up worlds and our seven numbers. They say nothing about real systems.</Prose>
<Program file="splits.py" />
<Prose>It saves every answer. <Id>{"read_answers.py"}</Id> counts them:</Prose>
<Program file="read_answers.py" />
<Output file="read_answers.py output, first part">{`nearest five: mean of 10 worlds
goes with    random clips   new speakers   new sentences   new rooms
nothing              0.85           0.82           0.83           0.82
speaker              0.85           0.78           0.83           0.82
sentence             0.90           0.87           0.72           0.88
room                 0.85           0.82           0.84           0.78
logistic: mean of 10 worlds
goes with    random clips   new speakers   new sentences   new rooms
nothing              0.86           0.85           0.86           0.85
speaker              0.86           0.82           0.86           0.85
sentence             0.88           0.86           0.78           0.86
room                 0.86           0.84           0.85           0.83

rules, random clips     nothing  speaker  sentence  room
commonest                  0.49     0.47     0.48     0.48
length                     0.48     0.47     0.56     0.48
level                      0.72     0.70     0.72     0.69
name of the cause             -     0.90     0.90     0.90

nearest five, split on the cause against random clips
speaker    lower in 10 of 10 worlds, by 0.07; lowest of the four in 9
           beyond the 'nothing' world 0.03, interval 0.02 to 0.05; above zero in 10
sentence   lower in 10 of 10 worlds, by 0.17; lowest of the four in 10
           beyond the 'nothing' world 0.16, interval 0.12 to 0.21; above zero in 10
room       lower in 10 of 10 worlds, by 0.07; lowest of the four in 7
           beyond the 'nothing' world 0.04, interval 0.02 to 0.07; above zero in 7`}</Output>
<H3>{"In real recordings"}</H3>
<Prose>A Japanese study divided an acted corpus with fixed sentences in four ways, with equally large training sets. Plain accuracy:</Prose>
<Table caption="Atmaja and Sasou, one corpus of 20,000 acted utterances. The four test sets are different clips, so part of a difference may come from that." headings={['Test clips have', 'Accuracy']} rows={[['known speakers and known sentences', '89.4%'], ['new speakers', '86.6%'], ['new sentences', '62.4%'], ['new speakers and new sentences', '70.7%']]} />
<Prose>In this corpus shared sentences mattered more than shared speakers. How much each matters depends on the recordings and on what the model is given, as our own table shows. Another study, a preprint of 2026, tested seven models from five papers again on acted corpora. With new speakers their accuracy was 6.9 to 63.1 percentage points lower. That test also corrected a second mistake, altered copies of a clip on both sides of the split, so the fall has more than one cause.</Prose>
<Prose><strong>The rule:</strong> list everything two clips can share, such as speaker, sentence, room, microphone, day and script. For each, ask whether it will be new when the program is used. If so, it must be new in the test.</Prose>

<H2>{"7. Count each class, then each person"}</H2>
<H3>{"One score for two settings"}</H3>
<Prose>Raised calls are rare. Take 100 calls, 90 usual and 10 raised. A model gets 81 of the usual and 4 of the raised ones right.</Prose>
<ul><li>Accuracy: (81 + 4)/100 = 0.85. It sounds good.</li><li>A program that always says “usual” gets 0.90.</li><li>Recall per class: 81/90 = 0.90 for usual, 4/10 = 0.40 for raised.</li><li>Average of the recalls: (0.90 + 0.40)/2 = <strong>0.65</strong>. Always saying “usual” gives 0.50.</li></ul>
<Prose>This average gives each class the same weight, however rare it is. It is the <strong>unweighted average recall</strong>, UAR, the score used in sections 5 and 6. <a href={topic('evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae')}>Evaluation Metrics</a> calls it balanced accuracy. Papers on emotion often print “UA” for it and “WA” for plain accuracy, so check which one a headline uses. In a well-known challenge of 2009, always choosing the larger of two classes gave 70.1% accuracy and a UAR of 50%.</Prose>
<H3>{"What a flag is worth"}</H3>
<Prose>Now let 20 of 1,000 calls be raised. A model catches 80% of them, 16 calls, and wrongly flags 10% of the 980 others, 98 calls. Of its 114 flags, 16 are right: 14%. A <strong>false flag</strong> is a usual call marked raised. When the class is rare, most flags are false, even from a model that looks good.</Prose>
<H3>{"Who gets the false flags?"}</H3>
<Prose>Back to Sam, who has always had a loud voice. Averages hide such a caller. So we made new generated speakers with a habit: their <em>usual</em> voice is already 3 or 6 dB louder, with a higher pitch and a stronger balance to match. This is one invented habit. It does not describe any group of people.</Prose>
<HabitFigure />
<Prose>Here the model is logistic regression, trained on the coin-toss clips of all ten worlds. Without a baseline, it compares each speaker with everybody else. Speakers without the habit got 23 false flags in 160 usual calls, and 16 of the 23 fell on only three speakers. With a habit of 3 dB it was 83, with 6 dB 139, and then all 20 speakers were affected. Compared with the speaker’s own usual clips, the counts fall to 3, 1 and 0.</Prose>
<Prose>That good result is built in too: our speakers have exactly the same habit in every call. We come back to this below.</Prose>
<Prose>That a louder habit causes false flags was built in: at 6 dB the habit is nearly as large as the raised setting. Small trial runs had also shown us what to expect here, including the wrong baseline further down. The counts therefore say nothing about real callers. Two things do carry over as questions to ask. <strong>How many people received the false flags</strong>, not only how many calls? And <strong>what happens when the baseline is wrong?</strong> We tried that as well, with baselines taken from calls that were raised:</Prose>
<Table caption="20 generated speakers per row, 8 usual and 8 raised calls each." headings={['Habit', 'Baseline', 'False flags', 'Speakers with at least one', 'Raised calls caught']} rows={[['0 dB', 'none', '23 of 160', '6 of 20', '131 of 160'], ['0 dB', 'own, usual', '3 of 160', '2 of 20', '160 of 160'], ['0 dB', 'own, but raised', '0 of 160', '0 of 20', '2 of 160'], ['3 dB', 'none', '83 of 160', '16 of 20', '156 of 160'], ['3 dB', 'own, usual', '1 of 160', '1 of 20', '158 of 160'], ['3 dB', 'own, but raised', '0 of 160', '0 of 20', '0 of 160'], ['6 dB', 'none', '139 of 160', '20 of 20', '160 of 160'], ['6 dB', 'own, usual', '0 of 160', '0 of 20', '156 of 160'], ['6 dB', 'own, but raised', '0 of 160', '0 of 20', '3 of 160']]} />
<Prose>With a raised baseline there are no false flags, and that looks perfect. But the model missed 475 of the 480 raised calls, because each was compared with a voice that was already raised. A model that never flags anyone also has no false flags, which is why both columns are needed.</Prose>
<Output file="read_answers.py output, second part">{`habit   baseline   false flags   speakers with one   raised caught   false-flag share, interval
0 dB    none        23 of 160          6 of 20          131 of 160      0.14, 0.04 to 0.27
0 dB    usual        3 of 160          2 of 20          160 of 160      0.02, 0.00 to 0.05
0 dB    raised       0 of 160          0 of 20            2 of 160      0.00, 0.00 to 0.00
3 dB    none        83 of 160         16 of 20          156 of 160      0.52, 0.35 to 0.69
3 dB    usual        1 of 160          1 of 20          158 of 160      0.01, 0.00 to 0.02
3 dB    raised       0 of 160          0 of 20            0 of 160      0.00, 0.00 to 0.00
6 dB    none       139 of 160         20 of 20          160 of 160      0.87, 0.79 to 0.94
6 dB    usual        0 of 160          0 of 20          156 of 160      0.00, 0.00 to 0.00
6 dB    raised       0 of 160          0 of 20            3 of 160      0.00, 0.00 to 0.00`}</Output>
<Prose>The answers come from <a href={files + 'habit.py'}><Id>{"habit.py"}</Id></a>. The intervals draw whole speakers again and again, because eight calls of one speaker are not eight separate facts.</Prose>
<H3>{"When today is not like the baseline days"}</H3>
<Prose>A real voice is not the same every day. It changes with the day, the room and the person at the other end. So we took 40 more generated speakers without a habit, measured each baseline on ordinary days, and then shifted the whole voice, level, pitch and balance together:</Prose>
<Table caption="40 generated speakers, 8 usual and 8 raised calls each per row. Every call is compared with the speaker’s own usual baseline." headings={['That day the voice is', 'False flags', 'Speakers with at least one', 'Raised calls missed']} rows={[['6 dB quieter', '2 of 320', '2 of 40', '309 of 320'], ['3 dB quieter', '0 of 320', '0 of 40', '146 of 320'], ['the same', '4 of 320', '3 of 40', '6 of 320'], ['3 dB louder', '153 of 320', '38 of 40', '0 of 320'], ['6 dB louder', '315 of 320', '40 of 40', '0 of 320']]} />
<Prose>On a louder day the program flags usual calls. On a quieter day it misses raised ones. We knew the direction before this run; the sizes belong to our generator (<a href={files + 'other_days.py'}><Id>{"other_days.py"}</Id></a>). An own baseline answers one question only: is this call different from those calls? It cannot say why.</Prose>
<Prose>For Sam this means: without a baseline, a loud habit looks like a raised voice. A baseline helps only while the days it came from are like today. And even a perfect detector of raised voices would not have answered the company’s question, because a raised voice is something shown. It is not anger felt.</Prose>
<H3>{"Deeper: learning from the spread"}</H3>
<Prose>Section 3 suggested keeping the vote spread. Does it help? We simulated five listeners who say “raised” sooner or later than one another, and trained the same model on the majority and on the spread.</Prose>
<Program file="soft_votes.py" />
<Output file="soft_votes.py output">{`mean of ten draws, 4,000 test clips each
clips with 5-0 votes 0.27, with 3-2 votes 0.38
learned from   cross-entropy   agrees with majority: all    5-0    3-2
majority             0.618                        0.829  0.984  0.659
spread               0.539                        0.830  0.984  0.660
spread has the lower cross-entropy in 10 of 10 draws`}</Output>
<Prose>Both choices agree with the majority equally often. They differ in how sure they are: the cross-entropy, which punishes misplaced confidence, is lower with the spread in all ten draws. That is no surprise, because the spread is what the measure compares with. Look also at the last two columns. Where all five listeners agree, both models match them 98% of the time, and with 3–2 votes only 66%. A test that keeps only the clear clips would report the first number. The simulation assumes that a spread means something; it says nothing about real listeners.</Prose>

<H2>{"8. Pretrained models, words, and health claims"}</H2>
<Prose>Seven numbers are few. Today’s systems start from a network that has learned from many hours of unlabelled speech, and use its inner numbers as measurements. Such a network is then trained further on labelled clips. We ran none of these; what follows is from papers.</Prose>
<Prose>One study trained such a model on 62 hours of labelled podcasts and compared it with listeners’ ratings of new clips. On a measure where 1 is perfect agreement, it reached 0.75 for arousal, about the same as earlier models. For valence it reached 0.64, far better than an earlier model that had learned from sound alone (0.38), and about the same as one whose teacher had also read the text (0.63). It served women and men about equally well, and most single speakers too, but for some speakers agreement was low.</Prose>
<H3>{"Voice or words?"}</H3>
<Prose>Where did the valence come from? The authors let a computer voice read the transcripts without emotional tone. Models that were good at valence on the real recordings also did well there. So <strong>they had learned from the words</strong>, although nobody gave them a transcript. That is not wrong in itself, since words matter to listeners too. But “it hears the tone” would be a false description.</Prose>
<Prose>A test called LISTEN takes the two apart. In one part the words are neutral and only the voice carries the emotion. Five language models with audio input chose the expected answer from the sound in 16.5% to 34.9% of the questions. Always naming the commonest answer would give 16.9%. Its authors conclude that these models largely transcribe instead of listening. The test is from 2025, and models change quickly.</Prose>
<H3>{"Speech the models have not met"}</H3>
<Prose>A study of 2025 gave recordings from 434 speakers with Parkinson’s disease, cerebral palsy, ALS, Down syndrome or a speech disorder called dysarthria to several ready-made models. Specialists had rated how typical the speech was. Two models, Odyssey and Emotion2Vec, answered “sad” more often the less typical the speech was. A third, from Speechbrain, answered “happy” more often instead. The free speech in this data had no emotion labels, so for it the study shows changed answers and not measured errors. The warning is clear all the same: <strong>a model can take the way a person speaks for a feeling.</strong> The same question is due for every language, accent and age that callers have and the training data lacks.</Prose>
<H3>{"Health from a voice"}</H3>
<Prose>Other programs try to read age, tiredness or illness from a voice. Health claims need far stronger proof, because a wrong answer can harm, and because the traps of section 6 are everywhere. The best lesson comes from a careful British study of COVID-19.</Prose>
<Prose>It collected recordings and laboratory test results from 67,842 people, of whom 23,514 had the virus. On a scale where 0.5 is guessing and 1 is perfect (the AUC), a model reached <strong>0.846</strong> on a random split. But many volunteers had been tested <em>because</em> they had symptoms, so in this group illness, symptoms and the way of recruiting went together. The researchers then compared people with and without the virus who were alike in age, gender, symptoms and recruitment. The score fell to <strong>0.619</strong>. In a simulated general population, sound alone scored 0.733. A model that heard nothing and saw only reported symptoms and details such as age scored 0.757. Both together scored 0.787, a small gain.</Prose>
<Prose>The authors do not call the remaining 0.62 conclusive; other hidden differences may explain it. So before you believe a health claim, ask: compared with what simple question? Tested on people recruited in what way? Matched for what?</Prose>

<H2>{"9. What science and law say, and what to build"}</H2>
<H3>{"Does expression reveal feeling?"}</H3>
<Prose>Researchers disagree, and both sides deserve their own words.</Prose>
<ul><li>A review of 2019 by Barrett and four colleagues looked at <strong>faces</strong>: people do scowl when angry more often than chance would give, but how people express a feeling varies with culture, situation and person, and the same expression can go with different feelings.</li><li>An article in the same issue by Cowen and three colleagues agrees that a few posed expressions are too narrow a basis, and holds that expression, the voice included, carries much richer information than those few types suggest. Much of its evidence is what listeners and viewers <em>judge</em>.</li></ul>
<Prose>Neither shows that a program can tell what a caller feels.</Prose>
<H3>{"What European law says"}</H3>
<Prose>This is what we read on 24 December 2026. <strong>This is not legal advice</strong>, and other countries have other rules. The European Union’s AI Act speaks of systems that infer emotions or intentions from biometric data, which includes a voice.</Prose>
<ul><li><strong>Work and education: prohibited.</strong> Since 2 February 2025, AI systems may not be used to infer people’s emotions at the workplace or in education, except for medical or safety reasons (Article 5).</li>
<li><strong>Customers: not prohibited by that article, but listed as high-risk.</strong> The European Commission’s guidelines name a call centre: tracking the <em>employees’</em> emotions by voice is prohibited, with a narrow exception for personal training, while tracking <em>customers’</em> anger is not prohibited by this article, but counts as high-risk and may break other rules. The duties for such high-risk systems apply from 2 December 2027.</li>
<li><strong>People must be told.</strong> Since 2 August 2026, whoever uses an emotion recognition system must inform the people exposed to it, at the latest when they are first exposed, and must handle their data under data protection law. There is an exception for uses that the law permits against crime (Article 50). Telling people does not by itself make a system lawful.</li>
<li><strong>A raised voice is not yet an emotion.</strong> By the same guidelines, detecting that a voice is raised is not emotion recognition. Using that to infer an emotion is.</li></ul>
<Prose>The guidelines are the Commission’s view and are not binding; courts decide. One point follows from the company’s own set-up: a recorded call holds two voices. A system pointed at the caller also hears the employee.</Prose>
<H3>{"When not to build it"}</H3>
<Prose>Leave it alone if the result decides something about a person who cannot object, if nobody can say what a correct label would be, or if a simple question would do. The company in our story wanted fewer unhappy customers. It can have that without reading any voice:</Prose>
<ul><li><strong>Ask.</strong> “Was this call helpful?” or a key to press for a supervisor. The person decides what to tell.</li><li><strong>Measure the service, not the caller.</strong> Waiting time, transfers and repeat calls about the same bill say what went wrong, and they can be fixed.</li><li><strong>Let a person decide.</strong> If some signal must be used, let it offer help to a trained human, never a penalty. Name it for what it measures, for example “loud passage”. Tell everyone on the line, let them refuse, and count the false flags per person.</li></ul>
<Prose>So what does Sam get? The company sees that Sam waited 25 minutes and called three times about one bill. It calls back and repairs the bill. Nobody had to guess how Sam felt.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"10. Practice"}</H2>
<Prose>No task needs listening.</Prose>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. A radio play — warm-up"}</H3>
<Prose>An actor is asked to play fear and enjoys the evening. Three of five listeners write “nervous”. Name what was felt, what was shown and what was perceived. The data set files the clip under “fear”. Which of the three is that?</Prose>
<details><summary>Hint</summary><Prose>Ask who wrote the word in the file, and when.</Prose></details>
<details><summary>Solution</summary><Prose>Felt: enjoyment, by the actor’s own account. Shown: whatever the voice did, which we could measure. Perceived: “nervous” for three listeners; the other two said something else. The label “fear” is none of the three. It is the instruction the actor was given.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Four clips — core"}</H3>
<Prose>Votes: AAAAN, AAANN, NNNNN, AAOFN, where F is another word, “afraid”. Compute the pairwise agreement. Which clip does the majority rule lose? Does the plurality rule keep it, and what would you write in the data file instead?</Prose>
<details><summary>Hint</summary><Prose>Four equal votes make 6 pairs. A single vote makes none.</Prose></details>
<details><summary>Solution</summary><Prose>Agreeing pairs: 6, 3 + 1 = 4, 10 and 1. That is 21 of 40, or 0.525. The last clip has no three equal votes and is lost. Plurality keeps it as A, on two votes of five, although three listeners said something else. Better: store all five votes, or the shares 0.4, 0.2, 0.2 and 0.2.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. A tiny voice — core"}</H3>
<Prose>The list 5, −1, −4 is repeated three times, taken at 690 numbers per second. Try lags 1 to 6 with the mean of the products and find the pitch. Two lags fit equally well. Which one do you take, and what mistake would the other be?</Prose>
<details><summary>Hint</summary><Prose>There are nine numbers. A lag of 3 leaves six pairs. Use the rule for ties from section 4: take the shortest.</Prose></details>
<details><summary>Solution</summary><Prose>Lag 3: 25 + 1 + 16, twice, is 84; over 6 pairs the mean is 14. Lag 6: 42 over 3 pairs, again 14. Lags 1, 2, 4 and 5 have negative means. Take the shortest, lag 3: 690/3 = 230 Hz. Lag 6 would give 115 Hz, an octave too low: whatever repeats after 3 samples also repeats after 6.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. The phone on the table — core"}</H3>
<Prose>A caller raises the voice by 10 dB and puts the phone down, so that the distance grows from 12 to 48 cm. In the open, what happens to the level at the microphone? What would a loudness alarm conclude?</Prose>
<details><summary>Hint</summary><Prose>Count the doublings.</Prose></details>
<details><summary>Solution</summary><Prose>12 to 48 cm is two doublings, −12.0 dB. Together with +10 dB the level falls by 2.0 dB. The alarm would conclude that the caller became quieter.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. A higher pitch today — core"}</H3>
<Prose>A caller’s own usual pitch is 180 Hz. Today it is 214 Hz. How many semitones is that? Give three explanations that have nothing to do with anger, and say what you would need to know about the 180 Hz.</Prose>
<details><summary>Hint</summary><Prose>12 log₂ of the ratio. For the last part, look at the list of what a baseline asks for.</Prose></details>
<details><summary>Solution</summary><Prose>12 log₂(214/180) = 3.0 semitones up. A noisy street, a bad line, a question instead of a statement, joy, a cold or a child on the arm would all do; many answers are right. About the 180 Hz: how many calls it comes from, whether they were usual calls and who said so, whether it is the same person, and whether keeping it was allowed.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Three classes — core"}</H3>
<Prose>A test has 80 neutral, 30 happy and 10 sad clips by majority vote. A model gets 72, 12 and 2 right. Compute accuracy and UAR, and the two values for a program that always says “neutral”. Which number belongs in the headline?</Prose>
<details><summary>Hint</summary><Prose>UAR is the plain average of three recalls.</Prose></details>
<details><summary>Solution</summary><Prose>Accuracy 86/120 = 0.717. Recalls 0.90, 0.40 and 0.20, so UAR = 0.50. Always “neutral”: accuracy 80/120 = 0.667 and UAR 1/3 = 0.333. Give the UAR with its guessing level of 0.333, name both, and print the three recalls, because the model misses 8 of the 10 sad clips. If clips without a majority were dropped, say how many.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. An offer from a vendor — main task"}</H3>
<Prose>A vendor offers a school’s parent hotline a program that “detects stressed callers with 92% accuracy”. It was tested on ten actors who all read the same twelve sentences in one studio, with a random split. Write one page: what the 92% may contain, which tests you ask for, what must be settled before any use, and a design that serves the hotline without inferring emotions.</Prose>
<details><summary>Hint</summary><Prose>Go through the lesson in order: label, votes, baseline, split, score per class and per person, words, law, need.</Prose></details>
<details><summary>Solution</summary><Prose>Many pages can be good. A strong one says most of this. <strong>The label</strong> is an instruction to actors, not stress. <strong>The split</strong> shares speakers, sentences and the studio, and 92% is plain accuracy with no class shares and no simple rules beside it. <strong>Tests to ask for:</strong> new speakers, new sentences and real phone lines, all at once; recall per class; false flags per person, for the languages, accents, ages and ways of speaking of the real callers; from section 8, the same test on transcripts read by a computer voice, to see whether it hears the voice or reads the words; how listeners’ disagreement was handled. <strong>Before use:</strong> a lawyer’s view, since school staff are on the same line and inferring emotions at work and in education is prohibited in the EU, with narrow exceptions; notice to everyone on the call; a legal ground for the data. <strong>Instead:</strong> a key for “I need someone now”, a call-back within the hour, and a weekly look at waiting times and repeat calls. Saying “do not buy it” is a full answer if the reasons are given.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://www.fon.hum.uva.nl/paul/papers/Proceedings_1993.pdf">Paul Boersma on finding pitch by autocorrelation</a> (1993), free. The method behind the Praat program, with the correction for the window and the cost for octave jumps. For section 4.</li>
<li><a href="https://arxiv.org/abs/2510.05934">Huang-Cheng Chou’s thesis on listeners who disagree</a> (2025), free. Its introduction and tables show what each voting rule keeps and loses. For section 3.</li>
<li><a href="https://arxiv.org/abs/2212.08570">Coppock and others on COVID-19 from sound</a>, free. Read the figures on recruitment first. For section 8.</li>
<li><a href="https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-5">The AI Act, Article 5</a>, on the European Commission’s own service page. For section 9.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Papers and pages were read on 23 and 24 December 2026.</Prose>
<ul><li><a href="https://doi.org/10.3389/fpsyg.2011.00180">Jürgens, Hammerschmidt and Fischer (2011)</a>: radio speech and actors compared, section 2.</li>
<li><a href="https://arxiv.org/abs/2509.09791">Busso and others, The MSP-Podcast Corpus (2025)</a>: at least five listeners per clip, and the kappa.</li>
<li><a href="https://arxiv.org/abs/2510.05934">Chou and Lee (2025)</a>, table 4.1: clips lost by majority and plurality. The MSP-Podcast shares are for its main emotion label.</li>
<li><a href="https://arxiv.org/abs/2210.14501">Atmaja and Sasou (2022)</a>, table IV: the four splits.</li>
<li><a href="https://arxiv.org/abs/2610.33952">Baah-Mensah and Owusu (2026)</a>, preprint: published designs tested with new speakers.</li>
<li><a href="https://www.isca-archive.org/interspeech_2009/schuller09_interspeech.html">Schuller, Steidl and Batliner, The INTERSPEECH 2009 Emotion Challenge</a>: unweighted average recall.</li>
<li><a href="https://arxiv.org/abs/2203.07378">Wagner and others (2022)</a>: pretrained models, arousal and valence, and the test with a computer voice. The measure is the concordance correlation coefficient.</li>
<li><a href="https://arxiv.org/abs/2510.10444">The LISTEN benchmark (2025)</a>, version 2, table 2: the part with neutral words, sound only.</li>
<li><a href="https://arxiv.org/abs/2504.16283">Narain and others (2025)</a>: speech rated as less typical.</li>
<li><a href="https://arxiv.org/abs/2212.08570">Coppock and others</a>: the COVID-19 study.</li>
<li><a href="https://doi.org/10.1177/1529100619832930">Barrett, Adolphs, Marsella, Martinez and Pollak (2019)</a>, of which we read the summary and the part on reliability; <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6675572/">Cowen, Sauter, Tracy and Keltner (2019)</a>, read in large part.</li>
<li>AI Act: <a href="https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-3">Article 3 (39)</a>, <a href="https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-5">Article 5</a>, <a href="https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-50">Article 50 (3)</a>, <a href="https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-113">Article 113</a> and <a href="https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3">Annex III, 1 (c)</a>; <a href="https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai">the Commission’s page with the current dates</a>; <a href="https://ec.europa.eu/newsroom/dae/redirection/document/112367">its guidelines on prohibited practices</a>, paragraphs 247 to 266.</li>
<li>The programs: <a href={files + 'README.md'}>how to run them</a>; <a href={files + 'data-provenance.md'}>where the sounds and numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say who wrote a label and what it records; keep the spread of five votes and compute how far they agree; find a pitch by sliding a copy and avoid an octave error; judge a pitch against the speaker’s own; choose a split by asking what clips share; score rare classes and count false flags per person; and argue for a design that asks people instead of guessing.</Prose>
<Prose>Related lessons: <a href={topic('audio-sampling-spectrograms-speech-data-pipelines')}>Audio Sampling, Spectrograms & Speech Data Pipelines</a> has the samples and frames under every measurement here. <a href={topic('data-annotation-labeling-extended')}>Data Annotation & Labeling (Extended)</a> estimates how reliable each annotator is, and says when one hidden “true” label is a doubtful idea. <a href={topic('audio-classification-sound-event-detection')}>Audio Classification & Sound Event Detection</a> names sounds instead of moods. <a href={topic('calibration-conformal-prediction')}>Calibration & Conformal Prediction</a> tests whether “60% of listeners” means 60%.</Prose>
<Prose>Two lessons on neighbouring questions. <a href={topic('speaker-diarization-verification')}>Speaker Diarization & Verification</a> asks who is speaking, which an own baseline takes for granted. <a href={topic('speech-recognition-asr-text-to-speech-tts')}>Speech Recognition (ASR) & Text-to-Speech (TTS)</a> handles the words.</Prose>
</section>
</div> };
