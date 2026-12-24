import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { ArrivalFigure, ChannelsFigure, ConeFigure, DirectionFigure, FilterTraceFigure, HeadFilterFigure, InStepFigure, LineFigure, MirrorFigure, PathFigure, PeaksFigure, PhaseFigure, PlaybackFigure, ShadowFigure, SlideFigure, TailFigure, TurnHeadFigure } from '../../components/lesson-labs/spatial-audio-reading-flow/SaFigures.jsx';
import { BrowserFilters, EarsLab, FieldLab, FilteredNoise, LineLab, RoomLab, StereoCheck } from '../../components/lesson-labs/spatial-audio-reading-flow/SaLabs.jsx';
import { Table } from '../../components/lesson-labs/spatial-audio-reading-flow/SaShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/spatial-audio/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-one-source-two-arrivals", "1. One source, two arrivals"], ["2-the-delay-for-a-round-head", "2. The delay for a round head"], ["3-why-pitch-decides-which-cue-helps", "3. Why pitch decides which cue helps"], ["4-many-directions-the-same-two-cues", "4. Many directions, the same two cues"], ["5-one-filter-for-each-ear", "5. One filter for each ear"], ["6-the-first-reflection-and-the-tail", "6. The first reflection and the tail"], ["7-store-the-sound-field-and-turn-it", "7. Store the sound field and turn it"], ["8-deeper-channels-objects-scenes", "8. Deeper: channels, objects, scenes"], ["9-a-direction-from-a-delay", "9. A direction from a delay"], ["10-add-microphones-in-step", "10. Add microphones in step"], ["11-test-it-and-use-it", "11. Test it and use it"], ["12-practice", "12. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Spatial Audio & 3D Sound Processing', readTime: '~65 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="spau-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Samples, sample rate and decibels, as in Audio Sampling, Spectrograms & Speech Data Pipelines; convolution with a filter, as in Complex Numbers, Fourier & Laplace Transforms; sine, cosine and radians, as in Geometry, Trigonometry & Coordinate Reasoning. Section 7 also multiplies a matrix by a vector, as in Vectors, Matrices & Tensor Operations.">Work out how two ears turn tiny differences into a direction, create those differences on purpose, and use the same arithmetic to find a sound with several microphones.</LessonIntro>

<Prose>Close your eyes and someone speaks: you know roughly where they stand. Yet each ear receives only air pressure going up and down, one list of numbers with no direction in it. The direction lies in the comparison of the two lists.</Prose>
<Prose opening="route">Two sittings work well. First: sections 1, 2, 3, 4, 5 and 9, without the parts marked deeper, and the start of section 11 on testing. Second: sections 6, 7 and 10 and the rest of 11.</Prose>
<Prose><strong>You do not need to hear the sounds.</strong> They are extras. Every result is also drawn and written in numbers, no practice task needs listening, and a second button plays the two ears’ signals one after the other in both channels, for listening with one ear. All sounds are generated; nobody was recorded.</Prose>

<H2>{"1. One source, two arrivals"}</H2>
<Prose>Put a source in front of a listener, a little to the left. We need words for “a little to the left”, so here is the convention of this lesson. The <strong>azimuth</strong> <M>{"\\theta_{az}"}</M> is the angle seen from above: 0° is straight ahead, and <strong>positive angles go to the left</strong>. The left ear points to 90°, the right ear to −90°.</Prose>
<DirectionFigure />
<Prose>Most work on spatial sound counts this way. The lesson on <a href={topic('camera-geometry-calibration-stereo-vision')}>Camera Geometry</a> counts angles positive to the right, so change the sign when you join a picture to a sound.</Prose>
<Prose>The path to the left ear is shorter. A short click therefore arrives there first, and it is also stronger there, because the head stands in the way of the right ear:</Prose>
<ArrivalFigure />
<Prose>These are the two cues that compare the ears:</Prose>
<ul><li>the <strong>delay between the ears</strong>, <M>{"\\tau_{itd}"}</M>: arrival at the right ear minus arrival at the left. Papers call it the interaural time difference, ITD.</li>
<li>the <strong>level difference</strong>: level at the left ear minus level at the right, in decibels. Papers call it the interaural level difference, ILD.</li></ul>
<Prose>Both are positive for a source on the left. How large can the delay be? The head is small and sound is fast, so we expect very little. Let us compute it.</Prose>

<H2>{"2. The delay for a round head"}</H2>
<Prose>Replace the head by a ball of radius <M>{"r_{head}=0.0875"}</M> m, with an ear at each side. Let the source be far away, so that its waves arrive as parallel lines, and let sound travel at <M>{"c_{air}=343"}</M> metres per second.</Prose>
<PathFigure />
<Prose>At the moment the wave touches the left ear, the sound heading for the right ear still has two pieces to go. The first is straight and has the length <M>{"r_{head}\\sin\\theta_{az}"}</M>. The second follows the curve of the head. An arc is radius times angle, with the angle in radians, so it has the length <M>{"r_{head}\\,\\theta_{az}"}</M>. Dividing by the speed gives the delay:</Prose>
<Equation>{"\\tau_{itd}=\\frac{r_{head}}{c_{air}}\\left(\\theta_{az}+\\sin\\theta_{az}\\right)"}</Equation>
<Prose>For a source 30° to the left, 30° is 0.5236 radians and its sine is 0.5:</Prose>
<Equation>{"\\begin{aligned}0.0875\\times(0.5236+0.5)&=0.0896\\ \\text{m}\\\\0.0896/343&=0.000261\\ \\text{s}\\end{aligned}"}</Equation>
<Prose>That is 261 microseconds (µs), about four samples at 16,000 samples per second. The largest value, for a source at the side, is 656 µs. So your hearing works with differences of less than a thousandth of a second.</Prose>
<Prose>This is <strong>Woodworth’s formula</strong>. It is an approximation. It assumes a round head, a distant source at 0° to 90° on either side, and a sound that runs round the head like a ray. That last assumption is good for the first arrival of a click and for high pitches. (In this lesson “pitch” means the frequency of a tone, in hertz. A noise or a voice contains many pitches at once. In Audio Sampling the word meant one number only, the rate of the vocal folds.)</Prose>
<H3>{"Deeper: low pitches bend round the head"}</H3>
<Prose>At low pitches a wave is much longer than the head and does not follow a ray. Solving the wave equation for a ball gives, in that limit,</Prose>
<Equation>{"\\tau_{itd}=\\frac{3\\,r_{head}}{c_{air}}\\sin\\theta_{az}."}</Equation>
<Prose>At 30° this is 383 µs instead of 261, and at the side 765 µs instead of 656. Both formulas are right in their own range. In this lesson “the delay” means Woodworth’s value unless it says otherwise.</Prose>

<H2>{"3. Why pitch decides which cue helps"}</H2>
<Prose>Suppose the sound is a steady tone, with no click to mark its start. Then the ears can only compare cycles: a peak on the left with the nearest peak on the right. Here is a source at 60°, where the right ear is 488 µs late.</Prose>
<PhaseFigure />
<Prose>At 500 Hz a cycle lasts 2,000 µs, and the nearest peak is the true one. At 1,500 Hz a cycle lasts only 667 µs. Now the nearest peak of the right ear comes 179 µs <em>before</em> the left one, and points to the wrong side. The rule is: <strong>the delay of a steady tone is unambiguous only while it is shorter than half a cycle.</strong> Human hearing gives up near the same place: for steady tones, sensitivity to the delay is best around 700 to 1,000 Hz and gone by about 1,450 Hz.</Prose>
<Prose>The level difference behaves the other way round.</Prose>
<ShadowFigure />
<Prose>A long wave closes behind the head as if it were not there. A short one leaves the far side in a <strong>head shadow</strong>. So low pitches give a usable delay and hardly any level difference, high pitches the reverse. This division of labour is known as the <strong>duplex theory</strong>. It describes pure tones best. A sound with clicks, or one whose loudness goes up and down, offers delays at high pitches too.</Prose>
<Prose>Before the first left-right sound, check your headphones. Set the volume low. One tone belongs to the left ear only and one to the right only. If they are swapped, turn the headphones round.</Prose>
<StereoCheck />
<Prose><strong>Which cue can be used at this pitch?</strong> The waves below are those at the two ears. The tone you can play has the printed delay and level difference. <strong>It needs headphones:</strong> loudspeakers send both signals to both ears. When you play the ears one after the other, you can compare their levels, but the delay is not audible that way.</Prose>
<EarsLab />
<Prose>Leave the source at 40° and raise the pitch. At 250 Hz the levels are almost equal and the delay is clear. At 1,500 Hz the delay becomes ambiguous, and by then the level difference is several decibels.</Prose>
<Prose>Now stay at 1,500 Hz and move the source outward. The level difference grows until about 50° and then <em>shrinks</em>: 8.2 dB at 50°, only 3.5 dB at 90°. Sound that goes round a ball on all sides meets again at the far point, in step, and makes a <strong>bright spot</strong> in the middle of the shadow. It misled real listeners too. In an experiment with 1,500 Hz tones, those who had two directions with the same level difference to choose from usually picked the one nearer the front, and were wrong almost half the time.</Prose>
<Prose><strong>What this round head cannot show.</strong> It has no outer ears, so front and back sound the same to it and height does not exist. Its bright spot rests on perfect symmetry, which no real head has. The shorter the wave, the more such details of shape matter, which is why the lab stops at 4,000 Hz. The deeper you look into one number from it, the less it says about a person.</Prose>

<H2>{"4. Many directions, the same two cues"}</H2>
<Prose>Take a source at 30° and mirror it behind the listener, at 150°. By symmetry its distances to the two ears are unchanged, and so are both cues.</Prose>
<ConeFigure />
<Prose>There are more such directions. Everything on a cone round the line through both ears gives the same pair of cues: in front, above, behind and below. It is called the <strong>cone of confusion</strong>. Hearing a sound in front as behind, or the reverse, is a <strong>front-back confusion</strong>. For real heads the cues do vary somewhat along the cone, because heads are not round and ears do not sit exactly at the sides.</Prose>
<Prose>People still tell front from back most of the time. Two things help.</Prose>
<ul><li><strong>The outer ear.</strong> Its folds reflect sound into the ear canal. The reflections strengthen some high pitches and weaken others, and the pattern depends on the direction. This cue needs a sound that contains many high pitches. It works in each ear alone.</li>
<li><strong>Turning the head.</strong> A turn moves the cues of a source in front one way and those of a source behind the other way.</li></ul>
<TurnHeadFigure />
<FlowCheck prompt="A phone rings somewhere ahead or behind, with equal cues at both ears. You turn your head to the left, and the right ear is now reached first. Where is the phone?"><Prose>In front. After a turn to the left, a source that was straight ahead lies to the right of your nose, so the right ear leads. A source behind would now lie nearer to the left ear.</Prose></FlowCheck>
<Prose>So a direction leaves its mark on a sound in three ways: delay, level, and a colouring by the outer ear. All three can be put into one description.</Prose>

<H2>{"5. One filter for each ear"}</H2>
<Prose>Send a click from one direction and record what arrives in the ear. The answer is a short list of numbers. By <a href={topic('complex-numbers-fourier-laplace-transforms')}>convolution</a>, that list tells what the ear receives for <em>any</em> sound from there: every sample of the sound starts its own scaled copy of the list, and the copies are added. The two lists for one direction are the <strong>head-related impulse responses</strong> (HRIR), here <M>{"g_L[n]"}</M> and <M>{"g_R[n]"}</M>. Their Fourier transforms are the <strong>head-related transfer functions</strong> (HRTF).</Prose>
<Prose>A tiny example with invented filters shows how a delay and a level fit into a list:</Prose>
<FilterTraceFigure />
<Prose>Follow the third value on the left. The sound’s 1 meets the filter’s 1, and the 0 before it meets the 0.5: 1 × 1 + 0 × 0.5 = 1. The two zeros at the start of the right filter are the delay. Its smaller numbers are the level. A filter whose shape differs between the ears would also change the colour of the sound.</Prose>
<Prose>For the round head the filters can be computed exactly. These are the pair for 45° to the left:</Prose>
<HeadFilterFigure />
<Prose>The near ear gets a sharp spike. The far ear gets a later, lower and wider one, because the shadow takes away the high pitches first. Here is a burst of noise through both filters. <strong>Headphones needed</strong>; the drawing and the numbers say the same without them.</Prose>
<FilteredNoise />
<Program file="round_head.py" />
<Program file="two_ears.py" />
<Output file="two_ears.py output">{`azimuth   path delay   low-pitch delay   (microseconds)
     30          261               383
     60          488               663
     90          656               765

level, left ear minus right ear, in dB
azimuth     250    500   1000   1500   2000   3000   4000  Hz
     15     0.1    0.9    2.7    1.7    2.8    2.7    3.3
     30     0.1    1.5    4.9    4.5    4.4    6.1    5.9
     50     0.2    1.8    5.1    8.2    9.0    7.8   10.2
     70     0.3    1.8    3.5    5.2    7.0   11.9   15.4
     90     0.3    1.8    2.8    3.5    3.9    4.2    4.7
ear facing the source, 100 and 16000 Hz: [0. 6.] dB
point farthest from it, 1000 Hz: [0.9] dB
30 in front against 150 behind, largest difference: 8.9e-15 dB

a short list through two made-up filters
  left  [ 2.   1.   1.  -0.5 -0.5]
  right [ 0.    0.    1.    0.5   0.5  -0.25 -0.25]

round-head filters at 45 degrees, 48000 samples per second, 256 numbers each
  onset (10% of peak) right minus left: 437 microseconds
file: (9855, 2) at 48000, peak 0.150, left minus right 11.4 dB`}</Output>
<Prose>The onset delay in this output, 437 µs, is not Woodworth’s 381 µs for 45°. “Onset” had to be defined, here as the first moment above 10% of the peak, and another share gives another number. When two sources report different delays for the same head, first ask how each measured it. (The lab above uses a third rule, the best match of the whole signals.)</Prose>
<H3>{"Whose ears?"}</H3>
<Prose>Real filters are measured. A person sits still in a quiet room with tiny microphones in the ears while loudspeakers play test sounds from many directions. The filters then contain that person’s head, shoulders and outer ears. What happens when you listen through someone else’s?</Prose>
<Prose>One study from 2026 compared this directly. Twenty people took part and 19 were analysed. They heard three short bursts of noise, 0.3 seconds in all, over headphones in a virtual reality headset, from 33 directions, and pointed to where the sound seemed to be.</Prose>
<Table caption="Middle value over 19 listeners, in per cent of answers." headings={['Filters', 'Front-back confusions', 'Large errors round the cone']} rows={[['the listener’s own', '8.1%', '15.4%'], ['another person’s, chosen at random', '9.1%', '22.6%'], ['a dummy head’s', '17.2%', '≈ 38%']]} />
<Prose>A front-back confusion is here an answer within 45° of the mirrored direction. A large error round the cone is one of more than 90° along it, counted only among answers that were right to within 30° between left and right. The numbers are from Pirard and Poole; we read the one marked ≈ off their figure 3B.</Prose>
<Prose>Another person’s filters gave about as many front-back confusions as the listener’s own, but more large errors round the cone. The dummy head was worse on both. The study found no significant difference in left-right accuracy, which fits section 4: left and right rest on delay and level, height and front-back on the outer ear. The paper does not say whether the picture followed the listener’s head movements, and one study with noise bursts does not give rates for speech, music or other filter sets.</Prose>
<H3>{"Headphones or loudspeakers"}</H3>
<PlaybackFigure />
<Prose>A pair of ear signals must reach the right ears. Headphones do that. Over two loudspeakers each ear hears both signals, and the cues are mixed up. This unwanted path is called <strong>crosstalk</strong>.</Prose>
<Prose>Headphones have a problem of their own: they turn with you. If nothing corrects for it, the whole scene turns along, and the help from head movement is lost. Such a scene is <strong>head-locked</strong>. A <strong>world-locked</strong> scene measures the head’s turn and picks new filters all the time. In a small study with ten listeners, experts in spatial sound, being free to move the head removed almost all front-back confusions.</Prose>
<H3>{"Deeper: loudspeakers that cancel each other"}</H3>
<Prose>If the four paths are known, each loudspeaker can also send a signal that cancels the other one’s crosstalk. The four paths form a 2 × 2 table for every pitch, and the cancelling filters are its inverse. It works only near the place for which the paths were measured, and where the table is nearly singular it asks for very large signals.</Prose>
<H3>{"Deeper: ask your own browser"}</H3>
<Prose>Browsers contain measured head filters: the Web Audio standard has a panner with a setting called <Id>{"HRTF"}</Id>, based on responses measured on people. The standard does not fix which set. Mozilla’s records say that Chrome’s set was made from the Listen project of the French institute IRCAM and that Firefox adopted it. This lesson ships none of that data. The button sends one click silently through your browser’s own filters and measures the result.</Prose>
<BrowserFilters />

<H2>{"6. The first reflection and the tail"}</H2>
<Prose>So far the sound came straight from the source. In a room it also comes from the walls, the ceiling and the floor. Take a hard floor. Source and listener are 1.5 m above it and 4 m apart. A trick makes the reflected path easy: <strong>mirror the source at the floor</strong>. The path down and up again is exactly as long as the straight line from the mirror image.</Prose>
<MirrorFigure />
<Prose>The mirror image lies 3 m below the source, so the reflected path is <M>{"\\sqrt{4^2+3^2}=5"}</M> m. The direct sound needs 4/343 s = 11.66 ms and the reflected one 5/343 s = 14.58 ms. It comes 2.92 ms later. In the open, pressure falls in proportion to distance, so the longer path alone makes it <M>{"20\\log_{10}(5/4)=1.94"}</M> dB weaker. A floor that swallows part of the sound takes away more.</Prose>
<Prose><strong>When does the first reflection arrive, and how strong is it?</strong> Both sounds here are the same in both ears, so any loudspeaker will do.</Prose>
<RoomLab />
<Prose>Raising both, or bringing them closer together, makes the reflection later and weaker. Sitting far apart near the floor, the two arrivals almost coincide.</Prose>
<Prose>Every wall has its mirror image, and the images are mirrored again in the other walls. This is the <strong>image method</strong>. For a box with perfectly hard walls it is exact; for real walls, which swallow some pitches more than others, it is an approximation. Adding up the images of one room gives this:</Prose>
<TailFigure />
<ul><li>The <strong>direct sound</strong> comes first and carries the direction.</li>
<li><strong>Early reflections</strong> are few and separate. Each has its own delay, level and direction, and they tell something about the room.</li>
<li>The <strong>late reverberation</strong> is so dense that single arrivals no longer matter. Only its level and the speed of its decay do.</li></ul>
<Prose>With so many copies from so many directions, why do we not hear a source on every wall? Hearing follows the first arrival when copies come soon after it. This is the <strong>precedence effect</strong>.</Prose>
<Prose>A room also helps to judge distance. In the open, doubling the distance halves the pressure: <M>{"20\\log_{10}2=6.0"}</M> dB less. But a quiet sound may be far away or simply quiet. In a room the late reverberation has nearly the same level everywhere, while the direct sound falls with distance. So the <strong>share of direct sound</strong> tells near from far without knowing how loud the source is. To place a sound at a distance, a program lowers the direct part and leaves the reverberation almost alone. Very close to the head there is one more sign: the level difference between the ears becomes large even at low pitches.</Prose>

<H2>{"7. Store the sound field and turn it"}</H2>
<Prose>Filters for the ears fix one listener looking one way. A recording for five loudspeakers fixes five places. Can we store the sound itself, and decide later who listens and how?</Prose>
<Prose><strong>Ambisonics</strong> does this. It describes the sound arriving at one point by a few channels. Each channel is a microphone with a different pattern of directions:</Prose>
<ChannelsFigure />
<Prose>A minus sign means that the sound is picked up upside down. For a sound <M>{"s"}</M> from azimuth <M>{"\\theta_{az}"}</M> and height angle <M>{"\\varphi_{el}"}</M> (the <strong>elevation</strong>, positive upwards) the four channels are</Prose>
<Equation>{"\\begin{aligned}A_W&=s\\\\A_Y&=s\\,\\sin\\theta_{az}\\cos\\varphi_{el}\\\\A_Z&=s\\,\\sin\\varphi_{el}\\\\A_X&=s\\,\\cos\\theta_{az}\\cos\\varphi_{el}\\end{aligned}"}</Equation>
<Prose>A sound with the value 1 from 30° left at ear height gives [1, 0.5, 0, 0.866]. Several sounds are simply added, channel by channel.</Prose>
<Prose><strong>Look at the order: W, Y, Z, X.</strong> It is called ACN. The scaling used here, in which no first-order channel exceeds W, is called SN3D. The ambiX file format uses this pair. Older files, often called FuMa or B-format, are ordered W, X, Y, Z and have W divided by <M>{"\\sqrt2"}</M>. Nothing in the samples tells you which one you have. A wrong guess moves the sounds to other places and raises no error.</Prose>
<Prose>Now the gain. When the head turns left by <M>{"h"}</M>, every source moves by <M>{"h"}</M> to the right as seen from the head. For the channels this is a rotation of Y and X. W and Z stay:</Prose>
<Equation>{"\\begin{aligned}A_Y'&=A_Y\\cos h-A_X\\sin h\\\\A_X'&=A_Y\\sin h+A_X\\cos h\\end{aligned}"}</Equation>
<Prose>Turn 30° towards our source. Y becomes 0.5 × 0.866 − 0.866 × 0.5 = 0, and X becomes 0.5 × 0.5 + 0.866 × 0.866 = 1. The result, [1, 0, 0, 1], is a source straight ahead, as it should be. Four multiplications per sample turn the whole scene, however many sounds are in it, and nothing is lost: turning back restores the channels.</Prose>
<Prose><strong>What changes and what stays when the head turns?</strong> Move the head and watch the source stay where it is in the room. The coloured shape is what a simple playback would make of the four channels: the further it reaches in a direction, the more sound comes from there. Its large part is the lobe, and the readout gives its width. On a first pass, leave the order at 1.</Prose>
<FieldLab />
<Program file="turn_the_field.py" />
<Output file="turn_the_field.py output">{`source at 30 degrees    W Y Z X = [1.000  0.500  0.000  0.866]
head turned 30 left               [1.000  0.000  0.000  1.000]

1000 random directions: turning equals encoding at the new angle, largest error 8.9e-16
there and back again, largest error 5.6e-17

four loudspeakers at 45, 135, -135, -45, source at 30: [0.733  0.121  -0.233  0.379]

order  channels in 3D  width of the main lobe at -3 dB, horizontal
    1               4          112 degrees
    2               9           65 degrees
    3              16           46 degrees`}</Output>
<Prose>To listen, the channels must be turned into signals for loudspeakers. This is called <strong>decoding</strong>. For headphones a common way is to decode to a ring of imagined loudspeakers and to send each one through the head filters of its direction.</Prose>
<H3>{"Deeper: what four channels blur"}</H3>
<Prose>The coloured shape in the lab is the work of a simple decoder. With four channels it is 112° wide, and it has a small lobe behind the source with the sign reversed. In the output, a source at 30° comes from all four loudspeakers, from one of them upside down. So a point becomes a broad patch.</Prose>
<Prose>More channels sharpen it. <strong>Order</strong> <M>{"N_{amb}"}</M> uses <M>{"(N_{amb}+1)^2"}</M> channels: 4, 9, 16 and so on. The price rises with the square, and at least as many loudspeakers are needed. At first order the field is rebuilt correctly only in a region smaller than a head, except at low pitches. The decoder here is the simplest one; practical decoders weight the orders to weaken the lobe behind.</Prose>

<H2>{"8. Deeper: channels, objects, scenes"}</H2>
<Prose>There are three ways to store a spatial recording, and they differ in what is decided early.</Prose>
<Table caption="Three ways to store the same scene." headings={['Question', 'Channels', 'Objects', 'Scene']} rows={[['What is stored', 'one signal for each loudspeaker', 'each sound alone, with its position over time', 'the field at one point, as ambisonics'], ['Fixed early', 'the loudspeaker places', 'which sounds are separate', 'the listening point and the order'], ['Easy later', 'playing on that layout', 'moving or muting one sound', 'turning everything'], ['Hard later', 'another layout, head turns', 'many sounds; recorded rooms', 'moving one sound; walking about']]} />
<Prose>Real formats mix them. IAMF, an open format of the Alliance for Open Media, stored channels and scenes in its first version; version 2.0.0, of 10 August 2026, adds objects. Its scenes use the ACN order and SN3D scaling of section 7. The Audio Definition Model, ITU-R BS.2076-3 of February 2025, describes all three kinds in studio files. Head filters are commonly exchanged in SOFA files; the game library Steam Audio, for one, can load them.</Prose>

<H2>{"9. A direction from a delay"}</H2>
<Prose>Now run section 2 backwards. Two microphones stand 0.1 m apart in open air, without a head. Face the scene from behind them and call the left one microphone 1. What delay do we find, and what direction does it mean?</Prose>
<Prose>To find the delay, slide one recording along the other. At every shift, or <strong>lag</strong> <M>{"\\ell"}</M>, multiply the values that meet and add up:</Prose>
<Equation>{"r_{12}[\\ell]=\\sum_n x_1[n]\\,x_2[n+\\ell]"}</Equation>
<Prose>Where the two recordings line up, large values meet large values of the same sign, and the sum is largest. This is the <strong>cross-correlation</strong>.</Prose>
<SlideFigure />
<Prose>At lags 0 to 4 the sums are −1, 0, 11, 0, −1. The peak is at lag 2: microphone 2 heard the sound two samples later, so the source is on the side of microphone 1.</Prose>
<LineFigure />
<Prose>For a distant source the extra path to microphone 2 is <M>{"d_{mic}\\sin\\theta_{arr}"}</M>, with <M>{"d_{mic}"}</M> the spacing and <M>{"\\theta_{arr}"}</M> the angle from straight ahead, again positive to the left. In time it is <M>{"\\ell/f_s"}</M>, so</Prose>
<Equation>{"\\sin\\theta_{arr}=\\frac{\\ell\\,c_{air}}{f_s\\,d_{mic}}=\\frac{2\\times343}{16{,}000\\times0.1}=0.429"}</Equation>
<Prose>and the source is 25.4° to the left. Three things follow.</Prose>
<ul><li><strong>Whole samples are coarse.</strong> At 16,000 samples per second, lag 3 already means 40.0°, and nothing lies between. Programs read the curve between the samples, or space the microphones wider.</li>
<li><strong>Some lags are impossible.</strong> The delay cannot exceed <M>{"d_{mic}/c_{air}"}</M>. Peaks outside that range come from something else and are ignored.</li>
<li><strong>A line cannot tell front from back.</strong> A source at 25.4° in front and its mirror image behind give the same delay. It is the cone of section 4 once more. A third microphone off the line settles it.</li></ul>
<H3>{"Deeper: a sharper peak, and what it costs"}</H3>
<Prose>Speech and many other sounds are strongest at low pitches. Such a sound changes slowly, so it still resembles itself after a small shift, and its correlation is a broad hill. An echo can easily push the top of the hill aside.</Prose>
<PeaksFigure />
<Prose>The delay of each pitch sits in its phase. <strong>PHAT</strong>, the phase transform, computes the correlation through the Fourier transform and divides every pitch by its strength, so that only the phase remains and all pitches get the same vote. The result is the sharp spike. The method is often called GCC-PHAT, for generalised cross-correlation.</Prose>
<Prose>Equal votes are not always fair. Pitches that hold nothing but microphone noise vote too. So we compared both methods on the same generated sounds: a flat one with all pitches equally strong, and a low-heavy one that falls away above 500 Hz. They were played in the open, with one floor reflection, and in a computed room of 6 × 4 × 3 m whose surfaces return 0.8 of the pressure. Each microphone got its own noise, either 30 dB below the sound or 6 dB above it. The sounds, places, noise levels and seeds were fixed before the first run. One step was added after it, and the program shows the results without and with it.</Prose>
<Program file="compare_correlations.py" />
<Output file="compare_correlations.py output">{`200 directions between -60 and 60 degrees; microphones 0.2 m apart; 2048 samples at 16000 per second
                                    tapered                               cut hard
                             mic    middle error,      within 10          middle error,      within 10
sound      place           noise    plain    PHAT    plain  PHAT          plain    PHAT    plain  PHAT
flat       open air         -30     0.23    0.24      200   200           0.23    0.23      200   200
flat       open air          +6     0.50    0.55      200   200           0.36    0.42      200   200
flat       one reflection   -30     0.32    0.24      200   200           0.34    0.24      200   200
flat       one reflection    +6     0.56    0.72      200   200           0.45    0.46      200   200
flat       room             -30     1.48    0.92      160   171           1.18    0.84      165   172
flat       room              +6    16.29   24.61       84    71           8.35   14.61      103    93
low-heavy  open air         -30     0.23    0.26      200   200           0.25    0.29      200   200
low-heavy  open air          +6     7.77    9.88      121   100           6.72    8.47      136   112
low-heavy  one reflection   -30     1.88    0.35      200   200           2.13    0.37      200   200
low-heavy  one reflection    +6     7.90   11.49      121    87           7.03    9.26      134   104
low-heavy  room             -30    11.63    3.06       85   148          13.70   16.90       82    79
low-heavy  room              +6    29.19   32.85       45    36          25.61   30.16       45    41`}</Output>
<Prose>Read the left half of the table first.</Prose>
<ul><li><strong>With little microphone noise, PHAT had as many answers within 10°, or more.</strong> For the low-heavy sound with one reflection, the middle error falls from 1.9° to 0.4°. In the room, 148 of 200 answers come within 10°, against 85 for the plain correlation.</li>
<li><strong>With strong microphone noise, the plain correlation did better on the low-heavy sound:</strong> 121 answers within 10° against 100 in the open, and 121 against 87 with one reflection. At high pitches this sound is weak, so PHAT gives most votes to noise there. In the room, strong noise spoils both methods.</li>
<li><strong>In the open with the flat sound</strong> both are right to about half a degree.</li></ul>
<Prose><strong>The way a recording is cut can decide the result.</strong> Our first run cut the 2,048 samples straight out of a longer sound, which is the right half of the table. Such a piece starts and ends with a jump, and jumps contain high pitches that the low-heavy sound hardly has. PHAT gave them full votes: in the room with little noise only 79 of its answers came within 10°, and we would have blamed the room. So we added a <strong>taper</strong>, which fades both ends, and got 148 from the same sounds. It has a price. It weakens part of the recording, and with strong noise every middle error grew. For the flat sound in the room it went from 8.4° to 16.3° with the plain correlation.</Prose>
<Prose>These are two generated sounds, one pair of microphones and one computed room. The kinds of case were chosen after a smaller trial had suggested where each method might fail. So take the reasons from here rather than the numbers: fade the ends, and use PHAT where the sound stands above the noise at most pitches. Then test both on recordings from your own device.</Prose>

<H2>{"10. Add microphones in step"}</H2>
<Prose>Once a direction is known, or guessed, several microphones can listen towards it. Delay each signal by the amount that belongs to the direction, so that a sound from there falls into step, and take the mean. This is <strong>delay and sum</strong>, the simplest <strong>beamformer</strong>.</Prose>
<InStepFigure />
<Prose>Sound from the wanted direction keeps its full strength. Sound from elsewhere arrives out of step and partly cancels. It gets weaker; it does not disappear, and nothing here takes two voices apart.</Prose>
<Program file="microphone_line.py" />
<Output file="microphone_line.py output">{`lag   [0 1 2 3 4]
r_12  [-1  0 11  0 -1]
lag 2, 0.1 m apart, 16000 samples per second: 25.4 degrees
lag 3, 0.1 m apart, 16000 samples per second: 40.0 degrees

four microphones 5 cm apart, listening straight ahead
  1000 Hz: beam 103 degrees wide at -3 dB
  2000 Hz: beam 46 degrees wide at -3 dB
  3000 Hz: beam 30 degrees wide at -3 dB
0.1 m apart, 4000 Hz, listening at 30: also at [-20.9]
0.04 m apart, 4000 Hz, listening at 30: also at []

noise left after adding M microphones in step, in dB (the wanted sound from ahead stays at 0)
5 cm apart, 16000 samples per second; low-heavy noise falls away above 500 Hz
  M   separate noise at each   flat noise from 40 degrees   low-heavy noise from 40 degrees
  2             -3.0                       -4.0                           -0.1
  4             -6.0                       -7.5                           -0.3
  8             -9.0                      -10.6                           -1.0`}</Output>
<Prose>Read the second and the last block.</Prose>
<ul><li><strong>The beam narrows with pitch.</strong> Four microphones 5 cm apart form a line 15 cm long. At 1,000 Hz a wave is 34 cm long, and the four are almost in step for every direction. The beam is 103° wide. At 3,000 Hz it is 30°. A longer line also narrows it. (Width here means the range in which the strength stays above 0.71, which is −3 dB.)</li>
<li><strong>Noise that is separate in each microphone</strong>, such as the hiss of its electronics, falls by <M>{"10\\log_{10}M_{mic}"}</M> dB for <M>{"M_{mic}"}</M> microphones: 3, 6 and 9 dB for 2, 4 and 8.</li>
<li><strong>Noise from another direction</strong> reaches all microphones, so that rule does not hold. The flat noise is cut by a little more, the low-heavy one by 1 dB at most, because its long waves are still in step.</li></ul>
<Prose>It is tempting to spread the microphones further and further. That narrows the beam, but something else appears. Listen at 30° with microphones 0.1 m apart at 4,000 Hz, where a wave is 0.0858 m long. The microphones are also in step for any direction in which neighbours differ by exactly one whole wave:</Prose>
<Equation>{"\\begin{aligned}\\sin\\theta&=\\sin30^\\circ-\\frac{0.0858}{0.1}=-0.358\\\\\\theta&=-20.9^\\circ\\end{aligned}"}</Equation>
<Prose>In front of the line, it listens at full strength 20.9° to the right as well. We call this a <strong>false direction</strong>; papers say grating lobe or spatial aliasing. (Every direction in front also has its mirror image behind the line, as in section 9. That happens at any spacing.) It is the folding of sample rates again, now in space: the microphones sample the wave too rarely. <strong>No false direction can appear in front, wherever you listen, if the spacing is less than half the shortest wavelength</strong>, here 4.28 cm.</Prose>
<Prose><strong>Where else does this line of microphones listen?</strong> Raise the pitch, then change the spacing.</Prose>
<LineLab />
<Prose>With 5 cm no false direction in front reaches full strength up to 3,000 Hz. With 20 cm there is a second direction already at 2,000 Hz, but the wanted beam is much narrower. That is why real arrays often combine close and wide pairs and use each for its own range of pitch.</Prose>

<H2>{"11. Test it and use it"}</H2>
<H3>{"Count the right errors"}</H3>
<Prose>A sound was placed at 30° and a listener points to 140°. The error is 110°. But the mirror image of 30° is 150°, and the answer is only 10° from that: left and right were judged well, front and back were swapped. A mean over such answers hides both facts. So report two results: <strong>the error in degrees</strong>, and <strong>the rate of front-back confusions</strong>, with the rule that decides what counts as one.</Prose>
<Prose>Programs that locate sounds need such rules as well. The DCASE 2025 challenge on stereo recordings folded all directions to between −90° and 90°, since two channels cannot tell front from back. In its main score a detection counted only within 20° of the truth.</Prose>
<Prose>For a listening test with people, hold everything else equal:</Prose>
<ul><li>Match the levels first. Louder is easily taken for better.</li><li>Shuffle the order, and do not say which version is playing.</li><li>Include the plain version, and a direction whose answer you know.</li><li>Use the sounds of the real use. Results from noise bursts need not hold for speech.</li><li>Report how many people took part, whose filters they heard, and whether the scene followed their heads.</li></ul>
<Prose>Direction and quality are separate questions. A standard method for grading quality is ITU-R BS.1534-3, known as MUSHRA.</Prose>
<H3>{"Late updates"}</H3>
<Prose>A world-locked scene is always a little behind the head. Turn at 100° per second with a chain that needs 60 ms, both numbers chosen as an example, and every sound is 100 × 0.06 = 6° from its place until you stop. Measure the whole chain, from the movement to the sound, not only the time to compute the filters. Moving sources need care for another reason: jumping from one filter to the next makes a click, so programs blend them.</Prose>
<H3>{"Where it is used"}</H3>
<ul><li><strong>Calls.</strong> Each voice gets its own direction, which can make it easier to follow one of them. This works on headphones, and the layout should stay fixed during a call.</li>
<li><strong>Games and virtual reality.</strong> Sounds are objects with positions, filtered for the turn of the head. Steam Audio is one open library for it. Some products fit the filters to the user: Apple’s, for example, builds a profile from a camera view of the face and both ears.</li>
<li><strong>Hearing aids.</strong> Beams can weaken noise from other directions. But if both ears are given one and the same beam output, the delay and level differences between them are gone, and with them the direction. A design has to say how much of each it keeps.</li>
<li><strong>Robots and smart speakers.</strong> A microphone array finds where a voice comes from and listens there. A direction is not an identity: it does not say who speaks.</li></ul>
<H3>{"Who can be singled out"}</H3>
<Prose>An array can point at one person in a room and weaken the others, and with a stored multi-microphone recording it can do so <em>later</em>, for any direction. People who see one small device may expect that it hears only what is near it. So</Prose>
<ul><li>tell everyone in range, not only the owner, that several microphones record and that directions can be picked out afterwards;</li><li>store the one signal you need, not all microphones, unless there is a reason and consent for more;</li><li>treat a log of directions as data about people: it shows where they sat, and when they spoke or moved;</li><li>treat scans of ears and heads, and filters measured on a person, as personal data. Apple states that its images are processed on the device and not stored; ask every product the same question.</li></ul>
<Prose>Muting should cut the microphones, not just the beam.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"12. Practice"}</H2>
<Prose>No task needs listening. Use 343 metres per second.</Prose>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. A robot’s head — warm-up"}</H3>
<Prose>A robot has a round head of radius 10 cm with a microphone at each side. A source stands 40° to the left. How long is the delay by Woodworth’s formula? Up to what pitch is this delay of a steady tone unambiguous?</Prose>
<details><summary>Hint</summary><Prose>40° is 0.698 radians. At the limit, half a cycle lasts exactly as long as the delay.</Prose></details>
<details><summary>Solution</summary><Prose>0.1 × (0.698 + 0.643)/343 = 0.000391 s, or 391 µs. Half a cycle of 391 µs means a cycle of 782 µs, which is about 1,280 Hz.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Two filters by hand — core"}</H3>
<Prose>The sound is [1, −1, 2]. The filters are <M>{"g_L=[0,1]"}</M> and <M>{"g_R=[0.5,0,0.5]"}</M>. Compute both ear signals. Which ear hears the sound first? Is a delay and a level enough to describe the right filter?</Prose>
<details><summary>Hint</summary><Prose>Write one shifted, scaled copy of the sound for each number in the filter, then add.</Prose></details>
<details><summary>Solution</summary><Prose>Left: [0, 1, −1, 2]. Right: [0.5, −0.5, 1, 0, 0] + [0, 0, 0.5, −0.5, 1] = [0.5, −0.5, 1.5, −0.5, 1]. The right ear is first, by one sample. No: the right filter holds two copies, two samples apart, like a reflection. It strengthens some pitches and weakens others, so it also colours the sound.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. A lamp-post and a dog — core"}</H3>
<Prose>A siren hangs 2 m above the street. A dog’s ears are 1 m above it, 4 m away along the ground. The street returns half of the pressure. How much later than the direct sound does the reflection arrive, and how many decibels weaker is it?</Prose>
<details><summary>Hint</summary><Prose>The heights differ, so the direct path is not 4 m. For the mirror image the heights add. The level has two parts.</Prose></details>
<details><summary>Solution</summary><Prose>Direct: <M>{"\\sqrt{4^2+1^2}=4.123"}</M> m. Mirrored: <M>{"\\sqrt{4^2+3^2}=5"}</M> m. The difference of 0.877 m takes 2.56 ms. The pressure ratio is 0.5 × 4.123/5 = 0.412, which is 7.70 dB weaker: 1.68 dB from the distance and 6.02 dB from the street.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Two sounds, one turn — core"}</H3>
<Prose>One sound has the value 1 and comes from 90°, another has the value 0.5 and comes from 180°, both at ear height. Write the four channels in the order W, Y, Z, X. The head then turns 90° to the left. What are the channels now? Check the result by placing the two sounds afresh.</Prose>
<details><summary>Hint</summary><Prose>Add the channels of the two sounds first. One rotation is enough for both.</Prose></details>
<details><summary>Solution</summary><Prose>[1, 1, 0, 0] + [0.5, 0, 0, −0.5] = [1.5, 1, 0, −0.5]. With cos 90° = 0 and sin 90° = 1, Y becomes 0.5 and X becomes 1: [1.5, 0.5, 0, 1]. Afresh: the first sound is now straight ahead, [1, 0, 0, 1], the second at 90°, [0.5, 0.5, 0, 0]. The sum agrees.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. The door sensor — core"}</H3>
<Prose>Two microphones 15 cm apart record at 16,000 samples per second. The correlation peaks at lag 4. Where is the source? Later the same pair listens towards 30° for a 2,500 Hz alarm. In which other direction <em>in front of the pair</em> does it listen equally well? How close would the microphones have to be so that this can never happen in front, wherever the pair listens?</Prose>
<details><summary>Hint</summary><Prose>Use the formula of section 9, then subtract one wavelength divided by the spacing from the sine.</Prose></details>
<details><summary>Solution</summary><Prose>sin θ = 4 × 343/(16,000 × 0.15) = 0.572, so 34.9° towards microphone 1, or at the mirrored place behind the pair. At 2,500 Hz the wavelength is 0.1372 m. 0.5 − 0.1372/0.15 = −0.415, which is 24.5° to the right. Behind the pair, the mirror images of both directions are heard equally well: 150° on the left and 155.5° on the right. No spacing removes those. In front, the spacing would have to be less than half a wavelength, 6.86 cm.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Everything has moved — diagnosis"}</H3>
<Prose>A player receives ambisonic files in the order W, Y, Z, X and reads them as W, X, Y, Z. The scaling is right. Where does it place a sound that should come from straight ahead, from the left, and from above? Design a test file that finds this mistake, and say why a sound recorded all round the microphone would not.</Prose>
<details><summary>Hint</summary><Prose>Write down the four numbers for each sound. Then rename the columns.</Prose></details>
<details><summary>Solution</summary><Prose>Ahead is [1, 0, 0, 1]; the player takes the last number for Z and places the sound above. Left is [1, 1, 0, 0]; the player takes the second for X and places it ahead. Above is [1, 0, 1, 0], read as Y, so it appears on the left. A good test plays single sounds from known places one after the other, at least two of these three, and names the expected place of each. Other sets work if every axis can be told from the others, for example six directions, or one sound that moves slowly in a circle and then upwards. A sound from all sides has no direction that could be wrong. A test for the scaling is separate: compare the level of W with that of the other channels.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Score a small test — core"}</H3>
<Prose>Sounds were placed at 20°, 40° and −60°. A listener answered 25°, 150° and −110°. Give the mean error in degrees. Then count front-back confusions, with the rule “within 45° of the mirrored direction and nearer to it than to the true one”, and give the mean error after mirroring those answers back. What would you report? In a second test the scene follows the head 50 ms late while the listener turns at 180° per second. How far off is it?</Prose>
<details><summary>Hint</summary><Prose>The mirror image of an angle on the left is 180° minus it. On the right it is −180° minus it.</Prose></details>
<details><summary>Solution</summary><Prose>Errors: 5°, 110° and 50°, mean 55°. The mirrored directions are 160°, 140° and −120°. The second and third answers are 10° from them: two confusions in three answers. Mirrored back they are 30° and −70°, so the errors are 5°, 10° and 10°, mean 8.3°. Report both the rate and the error after mirroring, with the rule and the number of answers; three answers from one person say nothing general. The late scene is 180 × 0.05 = 9° off during the turn.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. Choose, and defend it — main task"}</H3>
<Prose>Plan the sound for two products: a game played with headphones that know how the head turns, and a spoken podcast that people hear on phones, in cars and with one earbud. For each, choose channels, objects or a scene, or a mix; say what happens for a listener who hears with one ear; name one test with numbers and one privacy question. Then write a function that takes an azimuth and a mono sound and returns two ear signals, and show with measurements that left is left.</Prose>
<details><summary>Hint</summary><Prose>Ask what each product must still be able to change at playback. For the function, <Id>{"head_filters"}</Id> does most of the work.</Prose></details>
<details><summary>Solution</summary><Prose>Several answers are good. The game: objects for things that move by themselves, a scene for the background, because it turns cheaply. Important sounds need a sign on the screen as well, since direction alone excludes some players. Test the error and the front-back confusions with the head free, and measure the delay of the whole chain. Ask whether head movements or ear scans leave the device. The podcast: one channel, or plain stereo that loses nothing when its two channels are added. Nothing turns, and in a car or with one earbud spatial cues are lost anyway. Test it by adding the channels and comparing the levels. Ask whether the guests agreed to separate tracks being kept. A plan with objects for the podcast can be defended if listeners are to set the voices’ loudness themselves.</Prose>
<CodeBlock language="python" filename="place.py">{`import numpy as np
from round_head import head_filters


def place(sound, azimuth, rate):
    """Two ear signals, shape (samples, 2), left first. Azimuth in degrees, positive to the left."""
    x = np.asarray(sound, dtype=float)
    if x.ndim != 1 or len(x) == 0 or not np.isfinite(x).all() or not np.isfinite(azimuth):
        raise ValueError("need one channel of finite samples and a finite angle")
    return np.stack([np.convolve(x, g) for g in head_filters(azimuth, rate)], axis=1)


click = np.zeros(400)
click[100] = 1
for azimuth in (70, 0, -70):
    left, right = place(click, azimuth, 48000).T
    lag = np.argmax(right) - np.argmax(left)
    level = 10 * np.log10((left ** 2).sum() / (right ** 2).sum())
    print(f"{azimuth:4d}: right peak {lag:3d} samples after left, left stronger by {level:5.1f} dB")`}</CodeBlock>
<Output file="place.py output">{`  70: right peak  28 samples after left, left stronger by  13.5 dB
   0: right peak   0 samples after left, left stronger by   0.0 dB
 -70: right peak -28 samples after left, left stronger by -13.5 dB`}</Output></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/2512.07570">Jens Ahrens, Introduction to Ambisonics, Part 1</a> (2025), free. Starts without formulas and explains order, decoding and rotation. Read it after section 7.</li>
<li><a href="https://speechprocessingbook.aalto.fi/enhancement/tdoa">Bäckström and others, Introduction to Speech Processing: time delay and direction</a>, with code for GCC-PHAT, and the page on <a href="https://speechprocessingbook.aalto.fi/enhancement/multi-channel-speech-enhancement-and-beamforming">beamforming</a>. For sections 9 and 10.</li>
<li><a href="https://arxiv.org/abs/2111.01900">Drasko Masovic, Room Acoustics</a> (lecture notes, 2021), free. How to compute the reverberation time and the distance at which direct and late sound are equal. For section 6.</li>
<li><a href="https://zenodo.org/records/12092466">SADIE II</a>, a set of measured head filters under the Apache 2.0 licence. Put a real pair in place of our round one and compare front and back.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Pages and papers were read on 23 December 2026.</Prose>
<ul><li><a href="https://escholarship.org/uc/item/8jk3n8tc">Duda, Avendano and Algazi (1999)</a>: Woodworth’s formula, its range, the cone of confusion, and how real delays vary along it.</li>
<li><a href="https://escholarship.org/uc/item/48m5k072">Duda and Martens (1997)</a>: the exact series for a hard ball, the bright spot, and the large level difference of near sources.</li>
<li><a href="https://doi.org/10.3389/fnins.2014.00034">Hartmann and Macaulay (2014)</a>: the low-pitch formula and the limit near 1,450 Hz.</li>
<li><a href="https://physicstoday.aip.org/news/diffraction-around-the-head-makes-hearers-mislocate-sound-sources">Physics Today (March 2010)</a> on the bright spot experiment of Macaulay, Hartmann and Rakerd, with five listeners. We read this report, not the paper itself.</li>
<li><a href="https://doi.org/10.1121/1.427914">Litovsky, Colburn, Yost and Guzman (1999)</a>: a review of the precedence effect. We read its abstract.</li>
<li><a href="https://arxiv.org/abs/2606.30114">Pirard and Poole (2026)</a>: five kinds of head filters compared, section 5.</li>
<li><a href="https://arxiv.org/abs/2510.09161">Martin and Picinali (2025)</a>, preprint: the ten listeners with the head fixed or free.</li>
<li><a href="https://jontalle.web.engr.illinois.edu/Public/Allen-pdf/AllenBerkley79.pdf">Allen and Berkley (1979)</a>: the image method.</li>
<li><a href="https://www.rfc-editor.org/rfc/rfc8486.html">RFC 8486</a> and <a href="https://iem-projects.github.io/ambix/apiref/format.html">the ambiX library’s format page</a>: ACN order and SN3D scaling.</li>
<li><a href="https://aomediacodec.github.io/iamf/">IAMF 2.0.0</a>; <a href="https://www.itu.int/rec/R-REC-BS.2076/en">ITU-R BS.2076-3</a>, the Audio Definition Model; <a href="https://www.itu.int/rec/R-REC-BS.1534/en">ITU-R BS.1534-3</a>, of which we read the title and date only.</li>
<li><a href="https://homes.esat.kuleuven.be/~dspuser/dasp/material/Slides_2023_2024/Chapter-3%20Fixed%20Beamforming-pp40.pdf">Marc Moonen, Fixed Beamforming</a> (KU Leuven slides, 2023–2024): delay and sum, its gain against separate noise, and the half-wavelength rule.</li>
<li><a href="https://arxiv.org/abs/2405.02991">Grinstein and others (2024)</a>: a review of methods that locate sounds by steering an array.</li>
<li><a href="https://dcase.community/challenge2025/task-stereo-sound-event-localization-and-detection-in-regular-video-content">DCASE 2025, task 3</a>: folded directions and the 20° rule.</li>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/API/PannerNode/panningModel">MDN on the browser’s panner</a> and <a href="https://bugzilla.mozilla.org/show_bug.cgi?id=865241">Mozilla’s record on its filters</a>.</li>
<li><a href="https://valvesoftware.github.io/steam-audio/doc/capi/hrtf.html">Steam Audio, head filters and SOFA files</a>; <a href="https://support.apple.com/102596">Apple on personal profiles</a> (page of 23 September 2026) and <a href="https://www.apple.com/legal/privacy/data/en/personalized-spatial-audio/">its privacy page</a>.</li>
<li>The programs: <a href={files + 'README.md'}>how to run them</a>; <a href={files + 'data-provenance.md'}>where the sounds and numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now compute the delay between two ears and say at which pitches it can be trusted; explain why level takes over, and why both leave a cone of directions open; place a sound with a pair of filters and say whose head they describe; find a first reflection with a mirror image; write, read and turn a first-order ambisonic field with its order and scaling named; turn a lag into a direction; say how narrow a line of microphones listens and where else; and test the result without mixing up front-back confusions and errors in degrees.</Prose>
<Prose>Related lessons: <a href={topic('audio-sampling-spectrograms-speech-data-pipelines')}>Audio Sampling, Spectrograms & Speech Data Pipelines</a> has the sampling behind every list here, and the folding that section 10 meets in space. <a href={topic('audio-classification-sound-event-detection')}>Audio Classification & Sound Event Detection</a> says what a sound is, where this lesson says where it is. <a href={topic('camera-geometry-calibration-stereo-vision')}>Camera Geometry, Calibration & Stereo Vision</a> finds depth from two views as we found direction from two ears. <a href={topic('source-separation-audio-denoising-demucs-band-split-rnn')}>Source Separation & Audio Denoising</a> pulls mixed sounds apart, which a beam does not.</Prose>
<Prose>A lesson on a neighbouring question: <a href={topic('speaker-diarization-verification')}>Speaker Diarization & Verification</a> asks who spoke when.</Prose>
</section>
</div> };
