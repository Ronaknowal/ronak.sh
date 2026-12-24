import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { BatchFigure, BitsFigure, CentresFigure, FoldFigure, FrameFigure, MapFigure, OpeningFigure, PhaseFigure, ProductFigure, RoutesFigure, RulerFigure, SamplesFigure, SpectrogramFigure, TraceFigure, TrianglesFigure, WindowFigure } from '../../components/lesson-labs/audio-sampling-reading-flow/AsFigures.jsx';
import { ColumnLab, FoldLab, LabelLab, MelLab, Sounds } from '../../components/lesson-labs/audio-sampling-reading-flow/AsLabs.jsx';
import { Table } from '../../components/lesson-labs/audio-sampling-reading-flow/AsShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/audio-sampling/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-a-sound-is-a-list-with-a-clock", "1. A sound is a list with a clock"], ["2-how-finely-each-sample-is-stored", "2. How finely each sample is stored"], ["3-what-a-sample-rate-cannot-hold", "3. What a sample rate cannot hold"], ["4-change-the-rate-without-inventing-sound", "4. Change the rate without inventing sound"], ["5-cut-the-clip-into-frames", "5. Cut the clip into frames"], ["6-read-a-spectrogram", "6. Read a spectrogram"], ["7-window-length-is-a-choice", "7. Window length is a choice"], ["8-group-the-rows-into-mel-bands", "8. Group the rows into mel bands"], ["9-when-is-column-m", "9. When is column m?"], ["10-keep-the-labels-on-their-frames", "10. Keep the labels on their frames"], ["11-from-one-clip-to-a-data-set", "11. From one clip to a data set"], ["12-deeper-what-the-features-left-out", "12. Deeper: what the features left out"], ["13-practice", "13. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Audio Sampling, Spectrograms & Speech Data Pipelines', readTime: '~75 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="asmp-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="What a discrete Fourier transform returns, as in Complex Numbers, Fourier & Laplace Transforms; and slicing and multiplying arrays, as in NumPy: Arrays, Broadcasting & Vectorization.">Turn a sound file into the table of numbers a speech model reads, know what every row and column of it means, and keep the labels on the right columns.</LessonIntro>

<Prose>A label file says that the sound “s” runs from 0.20 to 0.37 seconds. The model never sees seconds. It receives a table with 121 columns. Which columns are the “s”?</Prose>
<Prose opening="route">For a first pass, read sections 1 to 11 without the parts marked deeper. Section 12 is deeper as a whole. The sounds are short; set the volume low before you play the first one.</Prose>
<OpeningFigure />
<Sounds items={[['see-two.wav', 'The clip.', 'Built to follow the sounds of “see two”: noise for the s, the vowel “ee”, a short gap, a burst of noise for the t, the vowel “oo”.']]} />
<Prose>Answer “columns 20 to 36” and you may be right. With another setting of the same library function you would be 12.5 milliseconds off, and no error would tell you. To be sure, you have to know what one column was made from, so we start with what is in the file.</Prose>
<Prose>A word about this clip. A program made it, nobody was recorded. Nobody has listened to it to judge it either: the page says what was put in and what was measured. That is why its labels are exact: the program put each sound in its place. It also makes the clip much simpler than speech. It cannot show how voices differ, how real sounds blend into their neighbours, what a room or a microphone adds, or the boundaries on which two listeners would disagree. Section 5’s program can draw a recording of your own beside it.</Prose>

<H2>{"1. A sound is a list with a clock"}</H2>
<Prose>Sound is air pressure going up and down. A microphone turns the pressure into a voltage, and a converter reads that voltage at equal steps in time. Each reading is a <strong>sample</strong>. Here are 41 of them, from the vowel “ee”:</Prose>
<SamplesFigure />
<Prose>The file is nothing but this list of numbers, <M>{"x[0], x[1], x[2], \\ldots"}</M>, and one more number that says how fast they were taken. That is the <strong>sample rate</strong> <M>{"f_s"}</M>, in samples per second, also written as hertz (Hz). Our clip has <M>{"f_s=16{,}000"}</M> Hz. Sample number <M>{"n"}</M> was taken at the time</Prose>
<Equation>{"t=\\frac{n}{f_s},\\qquad\\text{and } L \\text{ samples last } D=\\frac{L}{f_s}\\text{ seconds.}"}</Equation>
<Prose>Sample 7,600 is at 7,600/16,000 = 0.475 seconds. The clip has 19,200 samples and lasts 1.2 seconds. In this lesson <M>{"t"}</M> is always a time in seconds and <M>{"n"}</M> always counts samples from 0.</Prose>
<Program file="make_clip.py" />
<Output file="make_clip.py output">{`samples 19200  rate 16000  duration 1.2 s
largest code 14747 of 32767,  as a fraction 0.45
samples 6000 to 6007: [2121 1983 1394  474    5 -368 -415 -147]  time of the first: 0.375 s
start_s,end_s,label
0.0,0.2,quiet
0.2,0.37,s
0.37,0.62,ee
0.62,0.7,quiet
0.7,0.75,t
0.75,1.02,oo
1.02,1.2,quiet`}</Output>
<Prose>The sample rate is only a note in the header of the file. Nothing in the samples checks it. Write 8,000 there instead of 16,000, and a player spreads the same list over twice the time:</Prose>
<Sounds items={[['see-two-wrong-header.wav', 'Same samples, wrong rate in the header.', 'Twice as long, 2.4 seconds, and an octave lower.']]} />
<Prose>Many functions take an array and a rate as two separate arguments, or an array alone. They believe whatever they are told. So carry the rate with the samples, and check it at every door.</Prose>

<H2>{"2. How finely each sample is stored"}</H2>
<Prose>Each sample is rounded to one of a fixed set of whole numbers. With <M>{"Q"}</M> <strong>bits per sample</strong> there are <M>{"2^Q"}</M> of them. Speech files usually have <M>{"Q=16"}</M>: whole numbers from −32,768 to 32,767. Programs divide by 32,768, which gives fractions from −1 up to just below 1. The rounding is called <strong>quantisation</strong>.</Prose>
<BitsFigure />
<Prose>To compare a sound with its rounding error we need a scale that copes with huge ratios. The <strong>decibel</strong> (dB) counts factors of ten in power:</Prose>
<Equation>{"\\text{ratio in dB}=10\\log_{10}\\frac{P_1}{P_2}=20\\log_{10}\\frac{A_1}{A_2}"}</Equation>
<Prose>Power <M>{"P"}</M> is the mean of the squared samples, and it grows with the square of the amplitude <M>{"A"}</M>; that is where the 20 comes from. So 10 dB is ten times the power, 20 dB a hundred times, 3 dB about double, and 0 dB means equal. Decibels always compare two things. “−60 dB” alone says nothing until you know what 0 is.</Prose>
<Prose>Files can also hold several <strong>channels</strong>, for instance left and right. Speech models usually want one, so the channels are averaged. Check first: if one of the two is wired upside down, the average is silence. Averaging also throws away the tiny differences between channels that tell where a sound came from. <a href={topic('spatial-audio-3d-sound-processing', '#9-a-direction-from-a-delay')}>Spatial Audio & 3D Sound Processing</a> uses them.</Prose>
<H3>{"Deeper: what each bit is worth"}</H3>
<Prose>One more bit halves the rounding steps, halves the error and lowers its power by a factor of four, about 6 dB. For a sine wave at full scale, with an error that behaves like even random noise, the ratio of signal to error is close to</Prose>
<Equation>{"6.02\\,Q+1.76\\ \\text{dB}."}</Equation>
<Program file="bits.py" />
<Output file="bits.py output">{`tone at 0.99 of full scale:  bits, measured dB, rule 6.02 Q + 1.76 dB
   4    23.6    25.8
   8    49.7    49.8
  12    73.9    73.9
  16    98.0    98.0

the clip, stored in 8 bits:  scale, peak, codes used, signal to error in dB
    1  0.450  106   32.9
  0.1  0.045   12   14.9
made louder again after rounding: 14.9 dB

channels: soundfile returns (samples, channels)
  shape (19200, 2)   loudest sample of the average of both channels: 0.0`}</Output>
<Prose>From 8 bits up the measurement follows the rule. At 4 bits the error no longer looks like random noise and the rule fails. More important in practice is the second table. The clip at a tenth of its level uses only 12 of the 256 codes in 8 bits. Making it louder afterwards raises the error with it, so nothing is won. Level matters at the moment of rounding. With 16 bits there is room to spare.</Prose>
<Prose>Bits limit how small a change can be stored. They do nothing for the question of what happens <em>between</em> two samples. That depends on the rate.</Prose>

<H2>{"3. What a sample rate cannot hold"}</H2>
<Prose>Take a tone of 5,000 Hz and sample it 8,000 times per second.</Prose>
<FoldFigure />
<Prose>The dots lie on the 5 kHz curve, and also on a 3 kHz curve. Once the sound is a list, the two are the same list. You can see why from one step. Between two samples the 5 kHz tone makes 5/8 of a turn. A cosine that has gone 5/8 of a turn forward stands where it would be after 3/8 of a turn backward, and a cosine cannot tell forward from backward. So the samples are those of a tone at |5,000 − 8,000| = 3,000 Hz.</Prose>
<Prose>In general a tone at frequency <M>{"f"}</M> is found at its distance from the nearest multiple of the sample rate. This is called <strong>aliasing</strong> or <strong>folding</strong>, because the frequency axis is folded like a paper strip:</Prose>
<MapFigure />
<Prose>Only frequencies strictly below half the sample rate keep their place. That limit, <M>{"f_s/2"}</M>, is the <strong>Nyquist frequency</strong>. A tone exactly on it is not safe either: its samples may fall on the peaks or all on the zeros. <a href={topic('complex-numbers-fourier-laplace-transforms', '#7-distinguish-a-signal-from-its-samples')}>The Fourier lesson</a> proves the sampling theorem behind this.</Prose>
<Prose><strong>Where is a tone found at this sample rate?</strong> The tone starts above the dashed limit. Listen to both buttons, then move it below the limit and compare again. “Play the samples” does not send the raw samples to your loudspeaker: it plays the one clean tone, no higher than the limit, that an ideal player would make from them.</Prose>
<FoldLab />
<Prose>At 8,000 samples per second a rising tone climbs to 4 kHz and then comes back down. The deceiving part is that the folded tone is a perfectly good tone. Nothing in the file marks it as false. At 16,000 the whole range of the slider is safe.</Prose>

<H2>{"4. Change the rate without inventing sound"}</H2>
<Prose>Datasets mix rates: 44,100 or 48,000 from studio recordings, 16,000 in much speech data, 8,000 from telephones. A model wants one rate. The tempting way to go from 16,000 to 8,000 is to keep every second sample. But that is sampling again, now at 8,000, and everything between 4 and 8 kHz folds. The “s” of our clip lies entirely up there:</Prose>
<RoutesFigure />
<Sounds items={[['see-two-8k-every-second.wav', 'Every second sample kept.', 'The noise of the s is still in the file, but folded down to false, lower frequencies.'], ['see-two-8k-filtered.wav', 'Filtered first, then every second sample.', 'The s is gone. Below the filter’s edge the vowels are almost unchanged.']]} />
<Prose>The rule is: <strong>first remove what the new rate cannot hold, then drop samples.</strong> The first step is a low-pass filter. Each new value is a weighted average of its neighbours, with weights that let slow changes through and cancel fast ones. Losing the “s” is honest: 8,000 samples per second cannot carry it. This clip shows the extreme case, because we built an “s” with nothing below 4.5 kHz.</Prose>
<Program file="change_rate.py" />
<Output file="change_rate.py output">{`5 kHz tone, amplitude 0.5, from 16,000 to 8,000 samples per second
  every second sample: 3000 Hz, amplitude 0.500
  this file  what is left:   -92.4 dB
  SciPy      what is left:   -57.5 dB
  torchaudio what is left:   -45.3 dB
  librosa    what is left:  -146.5 dB

the s of the clip, root mean square level
  at 16,000: 0.0969   every second sample: 0.0969   filtered first: 0.0019

same samples, header changed to 8,000: 19200 samples, 2.4 s
share of the clip's power above 4,200 Hz: original 0.1466, down to 8,000 and back up 0.000004

44,101 samples from 44,100 to 16,000 per second; exact length 16000.36
  SciPy 16001  torchaudio 16001  librosa 16001`}</Output>
<Prose>Read the output from the top.</Prose>
<ul><li>The “root mean square” level is the square root of the power, so it measures amplitude.</li>
<li>Every second sample turns the 5 kHz tone into a 3 kHz tone at full level. With a filter, what is left is tiny. The numbers differ because every library chooses its own compromise between sharpness and computing time. They are default settings on a single tone and do not rank the libraries.</li>
<li>Going back up to 16,000 gives a file with the right rate and an empty upper half. <strong>Raising the rate restores nothing.</strong> A dataset that says 16,000 may still hold telephone sound.</li>
<li>The new length is rounded to a whole number of samples. Labels in seconds stay valid through all of this; labels in samples do not.</li></ul>
<Prose>For rates that do not divide evenly, such as 44,100 to 16,000, libraries raise the rate by a whole factor, filter, and drop samples, or compute the same result directly. The ratio here is 160/441.</Prose>
<FlowCheck prompt="A colleague resamples telephone speech from 8,000 to 16,000 and says the model now gets twice the detail. What does it get?"><Prose>Twice as many samples and the same detail. Everything between 4 and 8 kHz is empty. If the model was trained on speech with a real upper half, this input is new to it.</Prose></FlowCheck>
<Prose>The list is now clean and at the right rate. But it still does not show what a listener hears first: which frequencies sound, and when.</Prose>

<H2>{"5. Cut the clip into frames"}</H2>
<Prose>A Fourier transform of the whole clip tells which frequencies occur in it, but not when. So we transform a short piece, move on a little, and transform again. This is the <strong>short-time Fourier transform</strong> (STFT). Three lengths describe it, all counted in samples:</Prose>
<ul><li>the <strong>window length</strong> <M>{"W"}</M>: how much sound goes into one piece. Here 400 samples, 25 ms.</li>
<li>the <strong>hop</strong> <M>{"H"}</M>: how far the window moves each time. Here 160 samples, 10 ms, so there are <M>{"f_s/H=100"}</M> pieces per second.</li>
<li>the <strong>transform length</strong> <M>{"N"}</M>: how many numbers go into the Fourier transform, at least <M>{"W"}</M>. Here also 400. If it is longer, zeros fill the rest.</li></ul>
<Prose>One piece is called a <strong>frame</strong>, and <M>{"m"}</M> counts frames from 0.</Prose>
<FrameFigure />
<Prose><strong>The hop must be short compared with the window.</strong> If it is longer, the samples between two windows are never read. If it is only a little shorter, some samples lie only near the faded edge of a window and hardly count. A common choice is a hop of half a window or less. Ours is 160 of 400 samples, so every sample away from the ends lies in two or three windows.</Prose>
<Prose>Step 2 of the drawing needs a reason. A piece cut out with scissors starts and ends with a jump, and the jumps would spread every tone over many frequencies. So the piece is multiplied by a <strong>window</strong> that fades in and out, usually the Hann window <M>{"w[j]=\\tfrac12-\\tfrac12\\cos(2\\pi j/W)"}</M>. <a href={topic('complex-numbers-fourier-laplace-transforms', '#8-understand-the-window-before-reading-a-spectrum')}>The Fourier lesson</a> explains this spreading, called leakage.</Prose>
<Prose>Now do one column by hand, with a frame of only four samples:</Prose>
<TraceFigure />
<Prose>The product is [0, 0.5, 0, −0.5]. Its Fourier transform is</Prose>
<Equation>{"\\begin{aligned}Z[0]&=0+0.5+0-0.5=0\\\\Z[1]&=0.5(-i)-0.5(i)=-i\\\\Z[2]&=0.5(-1)-0.5(-1)=0\\end{aligned}"}</Equation>
<Prose>Squared magnitudes give the power 0, 1, 0. Row <M>{"k"}</M> stands for the frequency <M>{"k f_s/N"}</M>. With <M>{"N=4"}</M> at 16,000 samples per second that is 0, 4,000 and 8,000 Hz. The frame 0, 1, 0, −1 repeats every four samples, which is 4,000 times a second, and that is the row that lights up. Rows above <M>{"N/2"}</M> would only mirror the ones below, so <M>{"K=N/2+1"}</M> rows are kept.</Prose>
<Prose>For all frames together, <M>{"Z[k,m]"}</M> is the complex table and <M>{"S[k,m]=|Z[k,m]|^2"}</M> the table of powers, the <strong>spectrogram</strong>. With <M>{"N=400"}</M> it has 201 rows, 40 Hz apart, and one column per frame. In code the order is (frequency, time). Many models want (time, frequency), so look for the transpose.</Prose>
<Prose>Until section 9 all frames are <strong>centred</strong>: frame <M>{"m"}</M> has the middle of its window on sample <M>{"mH"}</M>, so column <M>{"m"}</M> stands at the time <M>{"mH/f_s"}</M>. Half a window of zeros is added at both ends to make that possible.</Prose>
<Program file="spectrogram_from_scratch.py" />
<Output file="spectrogram_from_scratch.py output">{`window  [0.  0.5 1.  0.5]   frame x window [ 0.   0.5  0.  -0.5]
Z       [0.+0.j 0.-1.j 0.+0.j]   power [0. 1. 0.]

clip of 19200 samples:  centred (201, 121)   uncentred (201, 118)
frame 20 is at 0.2 s centred, 0.2125 s uncentred
frame 28: strongest bin 124 = 4960 Hz, 100.0% of its power above 4 kHz
frame 48: strongest bin 6 = 240 Hz, 0.0% of its power above 4 kHz

largest difference from torch.stft, zero padding: 7.381104677948019e-15
frames that change with torch's default, reflect padding: [  0   1 119 120]

back to samples, largest error: 2.220446049250313e-16
magnitudes kept, all phases set to zero: correlation with the clip 0.018
clip turned upside down: largest change in magnitude 0.0`}</Output>
<Prose>Our table equals PyTorch’s to 14 decimals once both add zeros at the ends. By default PyTorch mirrors the sound there instead. That changes only the four frames whose windows reach past the ends. The last three lines belong to section 12.</Prose>
<Prose>To see real speech, record a sentence and run <Id>{"python spectrogram_from_scratch.py my-recording.wav"}</Id>. The picture is drawn on your computer and the file goes nowhere.</Prose>
<Prose>One note on letters. The Fourier lesson writes <M>{"N"}</M> for the observed samples and <M>{"M"}</M> for the padded length. Audio libraries call the padded length <Id>{"n_fft"}</Id>, and here it is <M>{"N"}</M>. <M>{"T"}</M> will be the number of frames, not a duration.</Prose>

<H2>{"6. Read a spectrogram"}</H2>
<Prose>Time runs to the right, frequency upward, and colour shows power. The powers in one picture easily differ by a factor of a million, so they are shown in decibels, compared here with the strongest cell.</Prose>
<SpectrogramFigure />
<Prose>With a little practice you can read sounds off such a picture.</Prose>
<ul><li><strong>A, noise.</strong> The “s” has no pitch. Air hisses through a narrow gap, and the power is speckled over a broad range of high frequencies.</li>
<li><strong>B, harmonics.</strong> In a vowel the vocal folds open and close about 120 times per second. This rate is the <strong>pitch</strong>, <M>{"f_0"}</M>. A pulse that repeats 120 times per second contains the frequencies 120, 240, 360 Hz and so on, the <strong>harmonics</strong>: evenly spaced lines. Sounds made this way are called <strong>voiced</strong>.</li>
<li><strong>C, formants.</strong> Some groups of lines are brighter. The mouth and throat amplify certain frequencies, like the body of an instrument. These resonances are the <strong>formants</strong>. In our “ee” they lie near 270, 2,290 and 3,010 Hz, and in “oo” the second one is much lower. The tongue moves them, so they tell which vowel it is, whatever the pitch.</li>
<li><strong>D, a stop.</strong> A “t” is a short silence while the tongue closes the mouth, then a burst.</li>
<li><strong>E, a glide.</strong> After the “t” the second formant slides down while the tongue travels to the “oo”. In real speech nearly everything glides like this, and the sounds have no sharp borders.</li></ul>
<Prose>The clip begins with a quiet part that is dark, but not empty: a faint noise was added, as every recording has some. Where a recording holds exact zeros, the logarithm of zero is minus infinity, so programs replace very small powers by a <strong>floor</strong>, such as <M>{"10^{-10}"}</M>.</Prose>
<Prose><strong>Which stretch of sound, and which frequencies, made this column?</strong> Move the column across a border between two sounds, then change the window. (The transform length is fixed at 1,024 here, so that the picture keeps its rows while <M>{"W"}</M> changes.)</Prose>
<ColumnLab />
<Prose>At column 37 the window covers the end of the “s” and the start of the “ee”, and the column shows both: a column is not an instant but a stretch of <M>{"W"}</M> samples. With a window of 5 ms it is a much shorter stretch, but the harmonics are gone. That trade is the next question.</Prose>
<Prose>At 5 ms you also see about five broad stripes across the “ee”. <strong>They are not in the sound. The hop makes them.</strong> It is still 10 ms, so half of the samples are never read, and each column catches the voice at another moment of its cycle. The voice pulses about 120 times per second and the columns come 100 times per second, so the pattern repeats about 20 times per second. This is the folding of section 3 once more, now between columns. Make the window longer and the stripes fade; at 25 ms, where the hop is less than half the window, they are gone.</Prose>

<H2>{"7. Window length is a choice"}</H2>
<Prose>Here are the same 0.26 seconds, from the gap to the start of “oo”, with three windows. The hop is 2 ms in all three.</Prose>
<WindowFigure />
<Prose>A short window sees <em>when</em>: the burst has a sharp edge, and even single pulses of the voice appear as vertical stripes. These stripes are real. With a hop of 2 ms the 5 ms windows overlap well, and there are several columns for every pulse; the broad stripes of the lab came from a hop that was too long. A long window sees <em>which frequency</em>: the harmonics become thin lines, but the burst is smeared into the silence before it. You cannot have both from one window. To tell two tones apart, the window must be long enough for them to fall out of step with each other. The closer they are, the longer that takes.</Prose>
<Program file="window_length.py" />
<Output file="window_length.py output">{`window ms   dip between harmonics 1200 and 1320 Hz   dip between two clicks 20 ms apart
     5                  0.0 dB                                over 60 dB
    10                  0.0 dB                                over 60 dB
    15                  0.0 dB                                over 60 dB
    20                  2.3 dB                                over 60 dB
    25                  9.5 dB                                   17.4 dB
    40                 40.3 dB                                    3.0 dB
    64                 61.8 dB                                    0.0 dB

hop 10 ms or 2 ms, window 64 ms: dip between the clicks
  H = 160: 0.0 dB
  H =  32: 0.0 dB`}</Output>
<Prose>With harmonics 120 Hz apart, 10 ms shows no dip between them, 20 ms a faint one, and from 25 ms they stand clearly apart. Two clicks 20 ms apart are fully separate up to 20 ms and one blur at 64 ms. Lower voices have closer harmonics and need longer windows. Speech systems mostly take 20 to 30 ms, short enough that a vowel hardly changes within it. For music, where nearby notes must be told apart, windows are often longer.</Prose>
<Prose>The last lines answer a common hope. With the 64 ms window, a hop of 2 ms instead of 10 still shows one blur. <strong>The hop sets how often you look. The window sets how sharply you see.</strong> Once the windows overlap well, a shorter hop adds columns but no detail. Zeros added by a larger <M>{"N"}</M> do not sharpen anything either; they only put more rows between the same blurred peaks.</Prose>

<H2>{"8. Group the rows into mel bands"}</H2>
<Prose>The table has 201 rows, spaced evenly in hertz. Hearing is not even: the step from 200 to 300 Hz sounds large, the step from 6,200 to 6,300 Hz tiny. The <strong>mel scale</strong>, first proposed in 1937, bends the frequency axis so that equal steps in mel are meant to sound equally large. Two formulas are in use:</Prose>
<Equation>{"\\begin{aligned}\\text{HTK:}\\quad&2595\\,\\log_{10}\\!\\left(1+\\frac{f}{700}\\right)\\\\[4pt]\\text{Slaney:}\\quad&\\begin{cases}\\dfrac{3f}{200}&f<1000\\\\[8pt]15+27\\,\\dfrac{\\ln(f/1000)}{\\ln 6.4}&f\\ge 1000\\end{cases}\\end{aligned}"}</Equation>
<Prose>The names come from a speech toolkit and from Malcolm Slaney’s Auditory Toolbox. The units differ, 1,000 Hz is 1,000 mel in one and 15 in the other, and so does the curve.</Prose>
<Prose>To make <M>{"B"}</M> bands, place <M>{"B+2"}</M> points at equal steps in mel and convert them back to hertz. Band <M>{"b"}</M> is a triangle: it rises from one point to the next and falls to the one after. Neighbours overlap.</Prose>
<TrianglesFigure />
<Prose>The weight of a row in a band is the height of the triangle at its frequency. Take a band with corners 900, 1,000 and 1,150 Hz. The row at 1,040 Hz lies on the falling side, so its weight is (1,150 − 1,040)/150 = 0.733. All weights together form a table, and one matrix product does the work:</Prose>
<ProductFigure />
<Equation>{"E[b,m]=\\sum_{k=0}^{K-1}A[b,k]\\,S[k,m]"}</Equation>
<Prose>With <M>{"B=80"}</M> the picture shrinks from 201 rows to 80. The fine rows at the bottom survive, the many rows at the top are pooled. Harmonics there blur together, but formants remain. Finally the logarithm is taken, giving <strong>log-mel features</strong>.</Prose>
<Prose>The last panel of the triangle drawing shows one more choice: the <strong>filter height</strong>. Either every triangle has peak 1, or every triangle has the same area, which makes wide filters low: height 2/(upper corner − lower corner).</Prose>
<Prose><strong>Which setting makes two libraries disagree, and by how much in each band?</strong> Library A stays fixed. Change one setting of B at a time, then change the sound.</Prose>
<MelLab />
<Prose>The two settings behave quite differently. Height alone moves each band by a fixed amount, from 13.5 dB in the lowest band to 24.2 dB in the highest, whatever is heard. You can check one by hand: if the corners of a band are 100 Hz apart, its equal-area height is 2/100, and peak 1 is 50 times that, <M>{"10\\log_{10}50=17"}</M> dB more. The formula alone moves the bands to other places, so the gap depends on the sound: large where a sharp harmonic, or the edge of the hiss, falls inside one library’s band and beside the other’s.</Prose>
<Program file="mel_features.py" />
<Output file="mel_features.py output">{`Hz     HTK mel   Slaney mel
  500    607.4       7.50
 1000   1000.0      15.00
 4000   2146.1      35.16
 8000   2840.0      45.25

table of weights (80, 201) x power (201, 121) = mel (80, 121)
defaults:    librosa (128, 38)   torchaudio (128, 97)
same sizes:  largest value  librosa 8.33   torchaudio 252.64
formula and height also set: largest difference 6.7e-06
this file against torchaudio 2.4e-06, against librosa 1.9e-07, as a share of the peak

height only (peak 1 minus equal area), dB in bands 0, 20, 40, 60, 79
  htk    [13.5 16.2 18.9 21.6 24.2]   change over time within a band: 2.5e-14
  slaney [15.7 15.7 18.2 21.5 24.7]   change over time within a band: 2.1e-14
formula only (HTK minus Slaney, both peak 1), dB, middle 90% of all cells
  the clip from -8.5 to 8.4, median 0.2
  noise    from -7.5 to 7.4, median 0.1

bands that contain no frequency bin (HTK, N = 400): B = 80: 0   B = 128: 4`}</Output>
<Prose>With their defaults the two libraries do not even agree on the shape of the table. After the sizes are set, the largest values are still 8.33 and 252.64. After formula and height are set as well, they agree to rounding error. So “80-band mel spectrogram” does not name one computation. This list does:</Prose>
<Table caption="Defaults, read from the installed librosa 0.11.0 and torchaudio 2.6.0. The Kaldi column is torchaudio’s fbank function that copies the speech toolkit Kaldi. The last column is what OpenAI’s Whisper computes." headings={['Setting', 'librosa melspectrogram', 'torchaudio MelSpectrogram', 'Kaldi fbank', 'Whisper']} rows={[
  ['Sample rate', '22,050; load() resamples to it and averages the channels unless told otherwise', '16,000; never checked', '16,000', '16,000'],
  ['N, W, H', '2048, 2048, 512', '400, 400, 200', '25 ms padded to 512, 10 ms', '400, 400, 160'],
  ['Frames', 'centred, zeros', 'centred, mirrored', 'uncentred', 'centred, mirrored; last frame dropped'],
  ['Window', 'Hann', 'Hann', 'Povey, after pre-emphasis (see below)', 'Hann'],
  ['Bands', '128', '128', '23', '80; 128 in large-v3'],
  ['Lowest frequency', '0', '0', '20 Hz', '0'],
  ['Formula', 'Slaney', 'HTK', 'HTK curve', 'Slaney'],
  ['Filter height', 'equal area', 'peak 1', 'peak 1', 'equal area'],
  ['Logarithm', 'none; power_to_db gives dB', 'none; AmplitudeToDB gives dB', 'natural', 'base 10, then clipped and rescaled'],
]} />
<Prose>Two words in the Kaldi column are new. The <strong>Povey window</strong> is a Hann window raised to the power 0.85, so it is slightly wider. <strong>Pre-emphasis</strong> strengthens the high frequencies before anything else is done; <a href="#12-deeper-what-the-features-left-out">section 12</a> gives the formula.</Prose>
<Prose>One trap is in the last lines of the output. With 128 bands and <M>{"N=400"}</M> the lowest triangles are narrower than the 40 Hz between two rows. Four of them contain no row at all and stay empty for every sound.</Prose>
<Prose>These versions matter. The newest librosa when this was written, on 23 December 2026, was 1.1.0. Its changelog lists no change to these defaults since 0.11.0, but we did not run it. An older change shows the risk: librosa 0.9.0 switched its padding from mirroring to zeros. Pass every setting by name and store the list with the features.</Prose>

<H2>{"9. When is column m?"}</H2>
<Prose>Back to time. A column is made from a whole window of sound, so it needs a rule for the one moment it stands for. Take the <strong>middle of its window</strong>: there the window is highest, and it looks equally far to both sides. The rest is finding out where the library put the window.</Prose>
<CentresFigure />
<Prose>With ten samples, <M>{"N=4"}</M> and <M>{"H=2"}</M>, centring gives six frames and no centring gives four. The number of frames is <M>{"T"}</M>:</Prose>
<Equation>{"\\begin{aligned}\\text{centred:}\\quad&t_m=\\frac{mH}{f_s},&&T=1+\\left\\lfloor\\frac{L}{H}\\right\\rfloor\\\\[4pt]\\text{uncentred:}\\quad&t_m=\\frac{mH+N/2}{f_s},&&T=1+\\left\\lfloor\\frac{L-N}{H}\\right\\rfloor\\end{aligned}"}</Equation>
<Prose>The uncentred count is the output length of a <a href={topic('convolution-pooling-receptive-fields')}>convolution</a> with kernel size <M>{"N"}</M> and stride <M>{"H"}</M>. In our clip, <strong>frame 20 is at 0.2000 s if frames are centred and at 0.2125 s if they are not</strong>. There are 121 centred frames and 118 uncentred ones.</Prose>
<Prose>Why <M>{"N/2"}</M> and not <M>{"W/2"}</M>? librosa and PyTorch put a shorter window in the middle of the <M>{"N"}</M> samples. Kaldi puts its zeros after the window instead. So do not learn one formula by heart. <strong>Find where the library puts the window; its centre is the time.</strong></Prose>
<Table caption="Centre of frame m, counted in samples. Divide by the sample rate for seconds." headings={['Call', 'Centre of frame m', 'Example: H = 160, W = 400', 'Frames for L = 19,200, N = 400']} rows={[
  ['librosa and torch, centred (the default)', 'mH', '160m', '121'],
  ['librosa and torch, center=False', 'mH + N/2', '160m + 200 with N = 400; 160m + 256 with N = 512', '118'],
  ['Kaldi, snip_edges=True (the default)', 'mH + W/2', '160m + 200, also when N = 512 (to half a sample)', '118'],
  ['Kaldi, snip_edges=False', '(m + ½)H', '160m + 80', '120'],
]} />
<Prose>The test for any library takes three lines: put a single click into silence, compute the features, and look which column is strongest. The time you assign to that column must lie within half a hop of the click. The next program does it.</Prose>

<H2>{"10. Keep the labels on their frames"}</H2>
<Prose>Now each frame can get a label. Compare whole samples, not seconds:</Prose>
<ol><li>Turn the label’s start and end from seconds into samples and <strong>round</strong> to whole numbers.</li>
<li>Take each frame’s centre in samples. It is a whole number already.</li>
<li>The frame gets the label whose stretch contains its centre, with the start included and the end left out: start ≤ centre &lt; end.</li></ol>
<RulerFigure />
<Prose>This answers the opening question. The “s” starts at 0.20 × 16,000 = 3,200, and 3,200/160 = 20. It ends at 0.37 × 16,000 = 5,920, and 5,920/160 = 37, which is left out. So the “s” is <strong>columns 20 to 36</strong>, if the frames are centred and the hop is 160. For the same sound, uncentred frames 19 to 35 have their centres inside.</Prose>
<Prose>Two mistakes are common. One reads uncentred features with the centred clock: every noted time is 12.5 ms too small, always by the same amount. The other uses a hop that is not quite what the notes say. At 22,050 samples per second, 10 ms would be 220.5 samples. The hop must be whole, 220, which is 9.977 ms. Call it 10 ms, and every frame adds a little to the error.</Prose>
<Prose><strong>What happens to the labels when the clock is slightly wrong?</strong> Compare the two mistakes at 1.2 seconds, then at 60. The clip is repeated to fill the length, and the drawing shows the last 1.2 seconds. The lab leaves out the centred frame that stands on the very end of the sound, so with the correct clock it counts 120 frames in 1.2 seconds, not 121.</Prose>
<LabelLab />
<Prose>In 1.2 seconds both mistakes cost six frames, one at each border between two sounds. In 60 seconds the wrong centre still costs 5% of the frames, but the wrong hop costs 33%, because its error has grown from 2.7 to 136 ms. A short test clip cannot tell the two apart. So <strong>test the clock at the end of a long file, not at its start.</strong></Prose>
<Program file="label_frames.py" />
<Output file="label_frames.py output">{`frames per label, centred:
  quiet  0.00 to 0.20 s   frames 0 to 19
  s      0.20 to 0.37 s   frames 20 to 36
  ee     0.37 to 0.62 s   frames 37 to 61
  quiet  0.62 to 0.70 s   frames 62 to 69
  t      0.70 to 0.75 s   frames 70 to 74
  oo     0.75 to 1.02 s   frames 75 to 101
  quiet  1.02 to 1.20 s   frames 102 to 119

uncentred features read with the centred clock: 6 of 118 labels wrong

22,050 samples per second, hop 220, written down as 10 ms
  after   1.2 s the notes say 1.203 s: 2.7 ms too large
  after    60 s the notes say 60.136 s: 136.4 ms too large
  after   600 s the notes say 601.364 s: 1363.6 ms too large

0.209 s: librosa.time_to_frames 20   nearest centre 21
2.010 s: librosa.time_to_frames 200   whole samples first 201   because 2.01 x 16000 = 32159.999999999996
times 0.01, 0.02, ... 19.99 s that come out one frame early: 18 of 1999

frame 20: 0.2 s;  with n_fft given: 0.2125 s
click at 0.500 s, center=True: strongest column 50, whose time is 0.5 s
click at 0.500 s, center=False: strongest column 49, whose time is 0.5025 s`}</Output>
<Prose>Frame 120 is centred exactly on the end of the clip, so no label contains it. The program gives it the last one; leaving it out is just as good, if you always do the same.</Prose>
<Prose>The middle lines show why rounding comes first. 2.01 × 16,000 comes out as 32,159.999… in floating point, and <Id>{"librosa.time_to_frames"}</Id> cuts off the fraction. It answers “how many full hops have passed?”, not “which centre is nearest?”.</Prose>
<Prose>One habit avoids most of this. <strong>Store labels in seconds, and compute frame labels from them each time.</strong> When you change the hop, the rate or the library, seconds stay true. If you cut 0.5 s of silence from the start of a clip, subtract 0.5 from its labels in the same step.</Prose>
<Prose>Where do such labels come from in real speech? Rarely from people marking borders by hand. Usually a <strong>forced aligner</strong> takes the sound and its transcript and finds the most likely times. Its answers come in steps too: the Montreal Forced Aligner by default takes a window every 10 ms, so its borders are no finer than that.</Prose>

<H2>{"11. From one clip to a data set"}</H2>
<Prose>A training set is thousands of clips, and most trouble starts in the bookkeeping. Keep a <strong>manifest</strong>: one row per clip, holding everything that must not be guessed later.</Prose>
<Table caption="What a row of a speech manifest should hold, and the mistake it prevents." headings={['Field', 'Prevents']} rows={[
  ['path, and a checksum of the file', 'training on a file that was silently replaced'],
  ['sample rate, channels and duration, read from the file', 'wrong speed, lost channels, labels beyond the end'],
  ['speaker, as a code without a name', 'the same voice in training and test'],
  ['transcript or time-stamped labels, in seconds', 'labels tied to one hop or one library'],
  ['source, licence, consent and what it covers', 'using a voice in a way its owner never agreed to'],
  ['split', 'a split that changes from run to run'],
]} />
<Prose>Then work in this order: check the row, average the channels, resample, cut or trim (moving the labels too), compute features, label the frames.</Prose>
<H3>{"Clips have different lengths"}</H3>
<Prose>A batch is one block of numbers, so short clips are filled up with <strong>padding</strong>. The model must be told which frames are real. That is the job of a <strong>mask</strong>, or of a list of lengths.</Prose>
<BatchFigure />
<Prose>Padding is not silence. In our log-mel features (base 10) the quiet parts of the clip lie near −2.6 and exact zeros give −6, while 0 is a level that only the louder cells reach. Even correct silence would distort any average that counts it. Use the mask in the loss, in averages and in the statistics below. Lengths are counted in frames here, so compute them after framing.</Prose>
<H3>{"Test on new speakers"}</H3>
<Prose>Two clips of one person share the voice, the microphone and the room. Split clips at random, and the test asks how well the model does on voices it has already heard. So put each <em>speaker</em> into one split only. <a href={topic('ml-problem-formulation-baselines-data-leakage')}>ML Problem Formulation, Baselines & Data Leakage</a> explains such grouped splits in general.</Prose>
<Prose>Features are often scaled so that every band has mean 0 and spread 1. Take the mean and the spread from the training clips alone, over real frames alone, and store them with the model.</Prose>
<Program file="speech_pipeline.py" />
<Output file="speech_pipeline.py output">{`id    speaker  rate   seconds  source     split
g0-0        0  16000    0.900  generated  train
g1-2        1  16000    0.767  generated  train
g3-1        3  16000    0.843  generated  train
g5-0        5  16000    0.782  generated  test

speakers in training [0, 1, 2, 3]  in test [4, 5]
batch (clips, frames, bands) (18, 95, 80)   frames per clip from 72 to 95
real frames 1490, padding 220 = 13% of the batch;  labels 1490

band 40 over the training clips:  mean, spread
  real frames only      -2.14  0.86
  padding counted too   -1.86  1.08
after scaling, training frames: mean -0.000, spread 1.000`}</Output>
<Prose>Here 13% of the batch is padding. Counting it moves the average of band 40 from −2.14 to −1.86 and widens the spread, and with other clips in the batch it would move differently.</Prose>
<H3>{"A voice belongs to someone"}</H3>
<Prose>A recording carries more than words. It can reveal who is speaking, and hint at age, health, origin and mood. Taking the name off does not change that. So record what each person agreed to, for what purpose and how they can withdraw, and make withdrawal possible: you must be able to find and delete every file and feature made from their voice. Collect no more than the task needs. A licence on a file says what you may do with the recording. It does not prove that the person speaking agreed. And check the results for groups of speakers separately, where people chose to describe themselves, because an average can hide that a system fails for some of them.</Prose>
<H3>{"Deeper: what a mismatch costs"}</H3>
<Prose>Features must be computed in use exactly as in training. What if they are not? <Id>{"mismatch.py"}</Id> makes 18 generated “speakers”, trains a small classifier to name the sound in each frame for 12 of them, and tests it on the other 6. Then it changes one thing at a time in the test features.</Prose>
<Program file="mismatch.py" />
<Output file="mismatch.py output">{`frame accuracy, five seeds                mean   range            change from matched, range
always answer quiet                      0.397  0.369 to 0.429   
matched                                  0.982  0.978 to 0.987   
formula changed                          0.977  0.972 to 0.980   -0.005  -0.009 to -0.001
height changed                           0.500  0.443 to 0.576   -0.482  -0.540 to -0.402
both changed                             0.457  0.408 to 0.504   -0.526  -0.576 to -0.475
both changed, model retrained            0.982  0.978 to 0.988   -0.001  -0.002 to +0.001
bands scaled per clip, matched           0.929  0.903 to 0.955   -0.053  -0.081 to -0.032
bands scaled per clip, height changed    0.929  0.903 to 0.956   -0.054  -0.081 to -0.031
nothing above 4 kHz in the sound         0.770  0.673 to 0.834   -0.212  -0.314 to -0.145
8,000 a second passed as 16,000          0.441  0.382 to 0.495   -0.541  -0.605 to -0.488
whole-number codes, not divided          0.277  0.175 to 0.398   -0.706  -0.812 to -0.585
training labels 12.5 ms late             0.967  0.959 to 0.973   -0.016  -0.020 to -0.013
training labels 100 ms late              0.791  0.763 to 0.803   -0.191  -0.217 to -0.175
share called quiet, height changed       0.798  0.729 to 0.876   `}</Output>
<Prose>Every one of these runs finished without an error message. The changes are paired: each is measured against the matched result of the same seed, and the range is over the five seeds.</Prose>
<ul><li><strong>Filter height</strong> takes accuracy from 0.98 to 0.50. The new filters weigh 13 to 24 dB less, and the classifier takes most frames for quiet: 80% of them, although only 40% are.</li>
<li><strong>The mel formula</strong> alone costs half a point here, small but in the same direction in all five seeds. On top of the height it costs more on average.</li>
<li><strong>Retrained</strong> with both changed, the model is as good as before. Neither setting is better. Only the disagreement hurts.</li>
<li><strong>Scaling each clip’s bands</strong> to mean 0 and spread 1 costs five points in these very short clips, but the change of height then does no harm: a fixed offset per band is removed with the mean.</li>
<li><strong>The wrong rate and undivided whole numbers</strong> from sections 1 and 2 do more damage on average than the height.</li>
<li><strong>Labels 12.5 ms late</strong> in training cost 1.6 points, again in every seed.</li></ul>
<Prose>What you may take from this: a mismatch can be silent, and it can be large. What you may not take: these sizes. The sounds are generated, the classifier is simple, and real speech and larger models will give other numbers. The experiment was first planned with 30 speakers and stopped after two of five seeds to free the computer; that run is not used here.</Prose>

<H2>{"12. Deeper: what the features left out"}</H2>
<H3>{"Phase"}</H3>
<Prose><M>{"Z"}</M> is complex. Its magnitude says how strong each frequency is in a frame, and its <strong>phase</strong> says where in its cycle it starts. With both, the clip can be rebuilt exactly. Transform every frame back, multiply by the window again, add the overlapping frames, and divide by the sum of the squared windows. The output of section 5 shows an error of <M>{"10^{-16}"}</M>. The division has a condition: that sum must not be 0 for any sample. <strong>Every sample must lie under at least one window at a place where the window is not 0.</strong> So the shape of the window counts as well as the hop. The Hann window is 0 at its first sample; with a hop as long as the window, one sample per frame would be lost. And where the sum is tiny, any change made to <M>{"Z"}</M> is magnified. With overlapping windows like ours neither happens away from the ends, and the zeros added by centring protect the ends.</Prose>
<Prose>A spectrogram keeps only the magnitude. Set all phases to zero and rebuild:</Prose>
<PhaseFigure />
<Prose>The new wave repeats every 10 ms, which is the hop, and no longer about every 8.3 ms, which was the voice. Over the whole clip its correlation with the original is 0.018. And a clip turned upside down, <M>{"-x"}</M> instead of <M>{"x"}</M>, has exactly the same spectrogram. So the picture is not the sound. Usually the lost information hardly matters for recognising words. It matters a great deal if you want sound back, and guessing a fitting phase is one task of a <strong>vocoder</strong>. The mel step loses more: 201 rows cannot be recovered from 80.</Prose>
<H3>{"MFCC"}</H3>
<Prose>Neighbouring log-mel bands are strongly related, which older statistical models handled badly. The remedy was one more transform: take a cosine transform down each log-mel column and keep the first 13 or so numbers. These <strong>mel-frequency cepstral coefficients</strong> (MFCC) describe the smooth outline of the column, so the formants, and drop its fine ripples, so mostly the pitch. Neural networks usually get the log-mel table itself.</Prose>
<H3>{"Pre-emphasis"}</H3>
<Prose>Voiced speech is much weaker at high frequencies than at low ones. Some pipelines first replace <M>{"x[n]"}</M> by <M>{"x[n]-0.97\\,x[n-1]"}</M>, which lifts the high ones. Kaldi’s features do so by default, librosa’s and torchaudio’s do not. It is one more line for the list of settings.</Prose>
<H3>{"Eight bits on the telephone"}</H3>
<Prose>Digital telephone lines store 8,000 samples per second with 8 bits, yet quiet speech stays clear. They space the 256 codes unevenly, close together near zero and far apart at high levels. One such curve is called <strong>mu-law</strong>:</Prose>
<Equation>{"F(x)=\\operatorname{sign}(x)\\,\\frac{\\ln(1+255\\,|x|)}{\\ln 256},\\qquad -1\\le x\\le 1"}</Equation>
<Prose>A file with this encoding must be decoded before use. Read as ordinary whole numbers, it is loud noise.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"13. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. The wrong label on the tape — warm-up"}</H3>
<Prose>A recorder took 144,000 samples at 48,000 per second. The header says 44,100. How long does a player think the recording is? What happens to the pitch, and by how many semitones? (A semitone is a factor of <M>{"2^{1/12}"}</M>.)</Prose>
<details><summary>Hint</summary><Prose>The number of samples stays the same. Every cycle is stretched by the same factor as the whole recording.</Prose></details>
<details><summary>Solution</summary><Prose>144,000/44,100 = 3.265 s instead of 3 s. All frequencies are multiplied by 44,100/48,000 = 0.919, which is <M>{"12\\log_2 0.919=-1.47"}</M>, about one and a half semitones lower. A listener may not notice. A check of the duration against a trusted source finds it.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. The whistle that moved — core"}</H3>
<Prose>A machine in a factory whistles at 15 kHz. A cheap logger stores 22,050 samples per second and has no filter in front. At what frequency does the whistle appear? Can software remove it afterwards? Can software tell it from a real tone at that frequency?</Prose>
<details><summary>Hint</summary><Prose>Which multiple of the sample rate is nearest to 15,000?</Prose></details>
<details><summary>Solution</summary><Prose>The nearest multiple is 22,050, so it appears at 22,050 − 15,000 = 7,050 Hz. A narrow filter can remove whatever is at 7,050 Hz, but a real sound there goes with it. From the samples alone the two cannot be told apart. The repair belongs before the converter: a low-pass filter below 11,025 Hz, or a higher rate.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Count the columns — core"}</H3>
<Prose>Two seconds of sound at 24,000 samples per second, <M>{"N=W=1024"}</M>, <M>{"H=256"}</M>. How many columns does librosa return with centring and without? At what time is frame 100 in each case? How many rows are there, and how far apart?</Prose>
<details><summary>Hint</summary><Prose><M>{"L=48{,}000"}</M>. Use the two formulas of section 9 and round the fractions down.</Prose></details>
<details><summary>Solution</summary><Prose>Centred: <M>{"1+\\lfloor 48000/256\\rfloor=188"}</M>. Uncentred: <M>{"1+\\lfloor 46976/256\\rfloor=184"}</M>. Frame 100 is at 25,600/24,000 = 1.067 s, or at (25,600 + 512)/24,000 = 1.088 s. There are 513 rows, 24,000/1,024 = 23.4 Hz apart.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. One filter, two heights — core"}</H3>
<Prose>A mel filter has its corners at 1,200, 1,400 and 1,650 Hz. What is the weight at 1,520 Hz when the peak is 1? What is it with equal area? A colleague’s features are lower than yours in this band by a fixed number of decibels. How many would the height explain?</Prose>
<details><summary>Hint</summary><Prose>On which side of the peak is 1,520? The equal-area height depends only on the outer corners.</Prose></details>
<details><summary>Solution</summary><Prose>Falling side: (1,650 − 1,520)/250 = 0.52. The equal-area height is 2/450 = 0.00444, so the weight is 0.00231. The ratio of the two is 225 for every row, and <M>{"10\\log_{10}225=23.5"}</M> dB. If the gap in this band is 23.5 dB for every sound, height explains it. If it changes from sound to sound, something else differs too, such as the mel formula.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Fine at the start, late at the end — core"}</H3>
<Prose>In a 30 s recording at 44,100 samples per second the frame labels fit at the start and are off by about two frames at the end. The features used <M>{"H=512"}</M>. The notes say “hop 11.6 ms”. Is that enough to explain it? What do you change?</Prose>
<details><summary>Hint</summary><Prose>Compute the true hop to more digits, then the number of frames in 30 s.</Prose></details>
<details><summary>Solution</summary><Prose>The true hop is 512/44,100 = 11.610 ms. Thirty seconds hold 2,584 frames, and 2,584 × 11.6 ms = 29.974 s. The last noted time is 26 ms too small, a little over two frames, so the rounding explains it. An error that grows points to the hop. One that is the same everywhere would point to centring. Store the hop as 512 samples and the rate as 44,100, and compute times from those two whole numbers.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Make a clip ready for a model — main task"}</H3>
<Prose><a href={files + 'practice.wav'}>practice.wav</a> and <a href={files + 'practice-labels.csv'}>practice-labels.csv</a> hold a generated clip at a rate of its own, with labels in seconds. Write <Id>{"prepare(path, label_path)"}</Id>, which returns the samples at 16,000 per second, the log-mel features and one label per frame. Then prove that it is right. Your code passes if</Prose>
<ul><li>the duration changes by less than one sample of 16,000 per second;</li><li>the number of frames is the one the formula predicts, and there is one label for each;</li><li>the borders read back from the frame labels, halfway between the two frames where the label changes, lie within half a hop of the file’s borders, in the same order;</li><li>a click placed at 0.640 s is strongest in the column you expect.</li></ul>
<Prose>Then break it on purpose: use uncentred frames with the centred clock. Which of the checks notices?</Prose>
<details><summary>Hint</summary><Prose>Read the rate from the file and reduce the ratio of the two rates to whole numbers. <Id>{"features"}</Id>, <Id>{"read_labels"}</Id> and <Id>{"frame_labels"}</Id> from the lesson’s programs do the rest.</Prose></details>
<details><summary>Solution</summary><CodeBlock language="python" filename="ready.py">{`import numpy as np
import soundfile as sf
from label_frames import frame_labels, read_labels
from scipy.signal import resample_poly
from speech_pipeline import features

FS, H = 16000, 160


def prepare(path, label_path):
    x, fs = sf.read(path, always_2d=True)
    x = resample_poly(x.mean(axis=1), FS // np.gcd(FS, fs), fs // np.gcd(FS, fs))
    F = features(x)
    centres = np.arange(len(F)) * H                # centred frames, in samples
    return x, F, frame_labels(read_labels(label_path), centres, FS)


x, F, Y = prepare("practice.wav", "practice-labels.csv")
info = sf.info("practice.wav")
print("duration", info.duration, "->", len(x) / FS)
print("features", F.shape, " expected frames", 1 + len(x) // H, " labels", len(Y))

rows = read_labels("practice-labels.csv")
changes = np.flatnonzero(Y[1:] != Y[:-1])          # last frame before each change
found = (changes + 0.5) * H / FS
print("largest boundary error in ms", (1000 * np.abs(found - [start for start, _, _ in rows[1:]])).max().round(2))
print("order kept:", [str(Y[0])] + [str(Y[m + 1]) for m in changes] == [name for *_, name in rows])

click = np.zeros(len(x))
click[round(0.640 * FS)] = 1
print("a click at 0.640 s is strongest in column", features(click).sum(axis=1).argmax())`}</CodeBlock>
<Output file="ready.py output">{`duration 0.9859583333333334 -> 0.986
features (99, 80)  expected frames 99  labels 99
largest boundary error in ms 0.6
order kept: True
a click at 0.640 s is strongest in column 64`}</Output>
<Prose>The duration grows by a fraction of a sample, because lengths are whole numbers. With uncentred features and the centred clock the frame count is too low and the click lands one column early. The border check stays green, because it only tests the labels against the same wrong clock. That is why the click is in the list: it is the only check here that goes through the sound itself.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Read a manifest like a detective — deeper"}</H3>
<Prose>Before training, you look through a manifest. Find what is wrong, say what it would do to the model or to its test, and what you would do about it.</Prose>
<Table caption="Eight rows of a made-up manifest. Durations and ends are in seconds." headings={['Clip', 'Speaker', 'Rate', 'Channels', 'Duration', 'Last label ends', 'Consent', 'Split']} rows={[
  ['a1', 'p03', '16,000', '1', '4.20', '4.11', 'research, public', 'train'], ['a2', 'p03', '16,000', '1', '3.75', '3.70', 'research, public', 'test'], ['b1', 'p07', '22,050', '1', '5.02', '4.90', 'research, public', 'train'], ['b2', 'p07', '16,000', '2', '2.80', '2.71', 'research, public', 'train'], ['c1', 'p11', '16,000', '1', '3.10', '6.18', 'research, public', 'train'], ['c2', 'p11', '16,000', '1', '4.44', '4.40', '—', 'train'], ['d1', 'p12', '16,000', '1', '3.96', '3.90', 'research, internal', 'test'], ['d2', 'p15', '16,000', '1', '4.05', '4.00', 'research, public', 'test'],
]} />
<details><summary>Hint</summary><Prose>Compare rows with each other as well as looking at each one. One of the numbers is about twice what it should be.</Prose></details>
<details><summary>Solution</summary><Prose>Speaker p03 is in training and test, so the test result would be too good: move a1 or a2. b1 needs resampling, or all its frequencies are read too low. b2 needs its channels averaged, after a check that they do not cancel. In c1 the last label ends far beyond the sound, at nearly twice the duration: probably someone took the times at half the true rate, or read the file at double. Find out which before you use it; do not just cut the label off. c2 has no consent, so it is left out until that is settled. d1 may be used inside the project but must not go into anything published, including a demo clip. d2 is fine.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://web.stanford.edu/~jurafsky/slp3/15.pdf">Jurafsky and Martin, Speech and Language Processing, chapter 15</a>, free draft. How speech sounds are made and heard, then the same path from samples to log-mel. Read it after section 8.</li>
<li><a href="https://www.audiolabs-erlangen.de/resources/MIR/FMP/C2/C2_STFT-Basic.html">Meinard Müller, FMP notebooks on the STFT</a>. Runnable notebooks with music, including <a href="https://www.audiolabs-erlangen.de/resources/MIR/FMP/C2/C2_STFT-Padding.html">one on centring and padding</a>. They go with sections 5 and 9.</li>
<li><a href="https://ocw.mit.edu/courses/6-003-signals-and-systems-fall-2011/resources/mit6_003f11_lec21/">MIT 6.003, lecture 21, Sampling</a>, and <a href="https://ocw.mit.edu/courses/6-003-signals-and-systems-fall-2011/resources/mit6_003f11_lec22/">lecture 22, Sampling and quantization</a>. Slides with the pictures behind sections 2 to 4 and small questions to check yourself.</li>
<li><a href="https://speechprocessingbook.aalto.fi/representations/short-time-analysis">Bäckström and others, Introduction to Speech Processing</a>, free online. Short chapters on windows and on why speech is analysed in short pieces.</li>
<li><a href="https://docs.pytorch.org/audio/stable/tutorials/audio_resampling_tutorial.html">torchaudio’s resampling tutorial</a>. What the filter’s settings do, with pictures of folding. It goes with section 4.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://librosa.org/doc/0.11.0/generated/librosa.stft.html">librosa 0.11.0, stft</a>, <a href="https://librosa.org/doc/0.11.0/generated/librosa.filters.mel.html">filters.mel</a> and <a href="https://librosa.org/doc/0.11.0/generated/librosa.load.html">load</a>: the defaults of section 8. The two mel formulas were read in the installed source.</li>
<li><a href="https://librosa.org/doc/main/changelog.html">librosa changelog</a>: zero padding since 0.9.0; versions 1.0.0 to 1.1.0. Read 23 December 2026.</li>
<li><a href="https://docs.pytorch.org/audio/stable/generated/torchaudio.transforms.MelSpectrogram.html">torchaudio, MelSpectrogram</a>. Since version 2.8 the package is <a href="https://github.com/pytorch/audio/issues/3902">in maintenance</a>, and reading files moves to TorchCodec. The programs here read files with soundfile.</li>
<li><a href="https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.resample_poly.html">SciPy, resample_poly</a>: raise the rate, filter, drop samples.</li>
<li><a href="https://arxiv.org/abs/2212.04356">Radford and others (2022), Robust Speech Recognition via Large-Scale Weak Supervision</a>, section 2.2: Whisper’s 16,000 Hz, 80 bands, 25 ms and 10 ms. The 128 bands of large-v3 are in <a href="https://huggingface.co/openai/whisper-large-v3/blob/main/preprocessor_config.json">its published settings</a>.</li>
<li><a href="https://doi.org/10.1121/1.1915893">Stevens, Volkmann and Newman (1937), A Scale for the Measurement of the Psychological Magnitude Pitch</a>: the origin of the mel scale.</li>
<li>Peterson and Barney (1952), Control Methods Used in a Study of the Vowels: the resonances of our vowels, taken from <a href="https://www.cs.princeton.edu/courses/archive/spr99/cs325/formants.html">a secondary table</a>, not from the paper.</li>
<li><a href="https://montreal-forced-aligner.readthedocs.io/en/latest/user_guide/">Montreal Forced Aligner, user guide</a>: labels from a transcript; the default step of 10 ms is in its <a href="https://montreal-forced-aligner.readthedocs.io/en/latest/user_guide/configuration/global.html">global options</a>.</li>
<li><a href="https://arxiv.org/abs/2406.19363">Rousso and others (2024), Tradition or Innovation: A Comparison of Modern ASR Methods for Forced Alignment</a>, section 2.1: why that step limits how finely the aligner can place a border.</li>
<li>The sounds: <a href={files + 'data-provenance.md'}>how they were generated</a>; <a href={files + 'README.md'}>how to run the programs</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now turn samples into seconds and back; say where a tone too high for the rate will be found; change a rate without folding; compute a column by hand and a whole spectrogram in code; choose a window for a question; name every setting behind a mel feature and find the one on which two libraries disagree; say when column <M>{"m"}</M> is; attach labels to frames and test the clock with a click; and build a batch that respects lengths, speakers and consent.</Prose>
<Prose>Related lessons: <a href={topic('complex-numbers-fourier-laplace-transforms')}>Complex Numbers, Fourier & Laplace Transforms</a> has the mathematics behind sections 3, 5 and 7. <a href={topic('multimodal-tokenization-visual-audio-video')}>Multimodal Tokenization</a> turns sound into tokens, with the same arithmetic of rate and stride. <a href={topic('digital-images-sampling-color-geometric-transforms')}>Digital Images, Sampling, Color & Geometric Transforms</a> meets folding again in two dimensions, and labels that must move with the picture.</Prose>
<Prose>Lessons that build on this one: <a href={topic('audio-classification-sound-event-detection')}>Audio Classification & Sound Event Detection</a> predicts labels for clips and for events; <a href={topic('speech-recognition-asr-text-to-speech-tts')}>Speech Recognition & Text-to-Speech</a> learns the alignment that was given here; <a href={topic('speaker-diarization-verification')}>Speaker Diarization & Verification</a> asks who spoke when; <a href={topic('source-separation-audio-denoising-demucs-band-split-rnn')}>Source Separation & Audio Denoising</a> edits the table <M>{"Z"}</M> itself; <a href={topic('audio-synthesis-fundamentals-vocoders-wavenet-neural-audio-codecs')}>Audio Synthesis Fundamentals</a> gets sound back when the phase is gone; <a href={topic('multimodal-dataset-alignment-missing-modalities-evaluation')}>Multimodal Dataset Alignment</a> meets the same clock problem across video, sound and text. <a href={topic('music-information-retrieval-beat-tracking-chord-recognition-genre')}>Music Information Retrieval</a> finds beats and chords in the same tables.</Prose>
</section>
</div> };
