import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { CopyFigure, ExamsFigure, FillFigure, HolesFigure, JudgeFigure, ScoreFigure, ShareFigure, WindowFigure } from '../../components/lesson-labs/ssl-video-reading-flow/SvidFigures.jsx';
import { ArmLab, CopyLab, HolesLab, LadderLab } from '../../components/lesson-labs/ssl-video-reading-flow/SvidLabs.jsx';
import { Table } from '../../components/lesson-labs/ssl-video-reading-flow/SvidShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/ssl-video/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const A = ({ to, children }) => <a href={`/learn/topic/${to}`}>{children}</a>;
const MAE = 'masked-autoencoders-mae-beit-data2vec', JEPA = 'joint-embedding-predictive-architectures-jepa',
  RULER = 'ssl-augmentations-invariance-representation-evaluation', SELF = 'self-distillation-byol-dino-dinov2',
  GENVIDEO = 'video-generation-architectures-training', FLOW = 'optical-flow-video-understanding',
  ACTION = 'pose-estimation-action-recognition', TOKENS = 'multimodal-tokenization-visual-audio-video',
  OVERVIEW = 'self-supervised-vision-an-overview-mae-dino-simclr-clip', MORE = 'v-jepa-extensions-cross-modal-jepa',
  AUDIO = 'ssl-for-audio-speech-wav2vec-2-0-hubert-audiomae', THEORY = 'theoretical-foundations-of-ssl-lejepa-information-theory',
  DECOR = 'barlow-twins-vicreg-redundancy-reduction-methods', CLASSIFY = 'image-classification',
  VIT = 'vision-transformers-vit-deit-swin-dinov2', MME = 'video-mme-for-video-understanding-evaluation';

export default { title: 'Self-Supervised Learning for Video (VideoMAE, V-JEPA 2)', readTime: '~45 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="svid-lesson lesson-flow neural-lesson neural-lesson-neutral">

<Prose>Every winter a toyshop puts a model railway in its window. A camera above the glass takes six pictures of each run. Esme has thousands of these little films and no labels, and she would like a machine that can tell the four timetables apart: the steady express, the local that halts, the goods engine that backs up once, and the one that starts slowly and quickens. So she covers three quarters of every film with small squares and asks a machine to paint them back in. It does well almost at once. Then she looks closely at what it painted. The specks of dust on the window glass are back in exactly the right places. It did not work out where the dust was. It copied them from the picture before. What should she hide instead?</Prose>

<WindowFigure />

<LessonIntro prerequisites={<>patches, holes, mask tokens and the masked share, as in <A to={MAE}>Masked Autoencoders (MAE, BEiT, data2vec)</A>; context and target blocks, the slow copy and the forecaster, as in <A to={JEPA}>Joint Embedding Predictive Architectures (JEPA)</A>; and reading a frozen encoder with a few labels, as in <A to={RULER}>SSL Augmentations, Invariance &amp; Representation Evaluation</A>. The shapes of a clip and its space-time patches are worked out in <A to={GENVIDEO}>Video Generation Architectures &amp; Training</A>.</>}>A film is mostly the same picture again and again. Hide parts of it and the picture before already holds the answer. Find out what exactly it gives away, how much must be hidden before that stops, and whether stopping it makes a model learn how things move.</LessonIntro>

<Prose>Two things in advance, so that nothing here is oversold. <strong>Half of this lesson is measured on our own little films and half is read from papers.</strong> What the picture before gives away, how a tube takes it away, and what each filler can then fill: measured here, six trained networks a setting. Whether asking for a <em>description</em> of the hidden part instead of its pixels is better: that rests on V-JEPA’s and V-JEPA 2’s published tables, because we did not train that arm. Our own comparison of mask shapes is the pixel-target form of their question, not the feature-target one.</Prose>

<Prose>And a plain rival wins the question Esme asked. On the timetables a hand-made measure of movement — subtract from each pixel the value it has most of the time, then find the brightest little block in each picture — names the timetable of <strong>0.966</strong> of the films. The best thing we trained with 800 labels or none reaches 0.5003, which is <strong>0.4657 behind it</strong>, and no arm came near. There is one place where a trained encoder holds its own: naming <em>which engine</em> is in the film. There the filler that was allowed to copy is not settled against the best rule in one of our two readings (0.6535 against 0.636) and a little ahead of it in the other (0.6987); section 4 says what the two readings are. The fillers that were not allowed to copy stay below that rule in both. Keep these numbers in mind from here on.</Prose>

<Prose opening="route">For a first pass read sections 1 to 5, 7 and 8, with practices 1 to 4. Section 8 answers the question of the opening in one plain sentence. Section 6 is marked “Deeper”: it holds two published tables that disagree with each other, and nothing on the short route depends on it.</Prose>

<H2>{"1. What the picture before gives away"}</H2>

<Prose>Start with the dust. The painted backdrop of the window — sky, ground, two hills, three dark windows — never moves. Nor do the specks on the glass. The only thing that changes between one picture and the next is the engine, and the engine covers about a twenty-fourth of the frame. Over three hundred films, <strong>0.0169</strong> of the pixels really change from one picture to the next. In the film drawn above, which is one of the runs that back up, it is 0.0292.</Prose>

<Prose>So write a picture as four parts: the backdrop, the dust, whatever the engine adds, and the camera’s grain. Take the difference between two neighbouring pictures at the same place and the first two parts cancel exactly:</Prose>

<Equation>{String.raw`x_t - x_{t-1} \;=\; \underbrace{(e_t - e_{t-1})}_{\text{the engine moved}} \;+\; \underbrace{(g_t - g_{t-1})}_{\text{fresh grain}}`}</Equation>

<Prose>That is the whole of it. Copying the same place from the picture before is wrong only where the engine moved, and by twice the grain. Everywhere else it is right.</Prose>

<Prose>To put a number on it we use the measure of <A to={MAE}>Masked Autoencoders (MAE, BEiT, data2vec)</A>: the <em>share filled</em> is one minus the squared miss of a rule divided by the squared miss of a single grey tone, counted on the hidden places only. A share of 0 means no better than painting everything the average grey; 1 means perfect.</Prose>

<CopyFigure />

<Prose>Where a hidden place is still visible one picture earlier, copying it fills <strong>0.871</strong> of the hole at three quarters hidden — and 0.873, 0.878, 0.878 and 0.877 at a quarter, a half, nine tenths and nineteen twentieths. <strong>It does not fall with the share</strong>, because what it copies does not depend on how much is hidden. Reach further back, to the nearest visible picture rather than the one just before, and it is a little worse (0.838 at three quarters), because an older picture has the engine in a more distant place.</Prose>

<Prose>Now the rule that works on photographs: average the visible places beside the hole in the same picture. On our films it fills <strong>−0.433</strong> at three quarters hidden. That is not a misprint. It is <em>worse than a single grey tone</em>, and the reason is the dust: a speck cannot be guessed from the speck next to it. In still photographs the same rule earns a great deal — that lesson measures it on nine real pictures — and here it earns less than nothing. Which rule wins depends on the pictures, and in film the winner is time.</Prose>

<CopyLab />

<Prose>One more number from the same arithmetic. Nothing that sees one film can fill a hole beyond <strong>0.975</strong>, because the grain is fresh in every picture and nobody can know it. That is the ceiling every arm in this lesson is measured against.</Prose>

<FlowCheck>Copying the picture before fills about 0.87 of a hole whatever the masked share, while averaging the places beside it fills less than nothing. Which part of the picture makes the first rule good and the second one useless?</FlowCheck>

<H2>{"2. Where the copy is, and why hiding more is a weak cure"}</H2>

<Prose>Copying only works where the same place is visible in some other picture. So the question becomes: after we hide, how often is it?</Prose>

<Prose>Hide each place of each picture on its own, with a share <M>{String.raw`r`}</M>, and a hidden place has its own place visible <em>somewhere else in time</em> unless it is hidden in all the other <M>{String.raw`F-1`}</M> pictures:</Prose>

<Equation>{String.raw`\Pr(\text{a copy at some other time}) \;=\; 1 - r^{\,F-1}`}</Equation>

<Prose>With six pictures and three quarters hidden that is 0.763, and we count 0.776 — a little more, because our sampler hides an exact number of places rather than tossing a coin for each. At nine tenths hidden it is 0.410, and at nineteen twentieths 0.226. Take a real clip of sixteen frames in cubes of two, which gives eight time steps, and nine tenths hidden still leaves 0.522.</Prose>

<ShareFigure />

<Prose>Read that curve carefully, because it is easy to draw the wrong lesson from it. Hiding more <em>does</em> make a copy rarer, but slowly: to leave only one hole in ten with a copy you would have to hide 0.985 of the places at eight time steps. <strong>So the share alone is a weak cure.</strong> The published recipes do hide 90 to 95 per cent of a clip, but they give the redundancy of film as their reason, and the authors of one of them call that a hypothesis their observations support; the best share was found by trying. The arithmetic here says only that you cannot get rid of the copy by hiding more, not that hiding more is what the papers are for.</Prose>

<Prose>The chance of a copy <em>one picture earlier</em> is smaller and simpler: the first picture has none, so it is <M>{String.raw`\frac{F-1}{F}(1-r)`}</M>, which is 0.208 at three quarters hidden and 0.042 at nineteen twentieths. A model that may look both forwards and backwards has about four times as many chances as one that may only look back.</Prose>

<HolesLab />

<H2>{"3. Hide a tube"}</H2>

<Prose>There is a cheaper way. Draw the mask once over the places and give <em>every</em> picture the same mask. VideoMAE calls this <strong>tube masking</strong>, and its paper writes it as one Bernoulli draw per place, shared along the whole time axis: “different frames sharing the same masking map”, so that “temporal neighbors of masked cubes are always masked”.</Prose>

<HolesFigure />

<Prose>Now the arithmetic is finished in one line. If a place is hidden it is hidden in all six pictures, so the chance that the same place is visible at some other time is <strong>0 at every share</strong>, by construction. Our programme measures exactly that: the copying rules fill 0.000 under a tube, at a quarter hidden and at nineteen twentieths alike. The paper’s own phrase for what this prevents is <em>information leakage</em>; this is that phrase turned into a count.</Prose>

<Prose>Two things are given up with it. The first is that the copying rule is not merely blocked, it is useless, so a tube-masked filler must find the engine somewhere else in the picture and work out where it has got to. The second is a hard ceiling. The dust under a tube appears in <em>no</em> picture of that film, so no rule that sees one film can ever recover it. In our world one grey tone misses 0.0354, of which the dust is 0.282 and the grain 0.025. So:</Prose>

<Table caption="What a rule that sees one film can reach, by the way the hole was cut" headings={['Way of hiding', 'Best share any rule can fill', 'What is unwinnable']} rows={[
  ['place by place', '0.975', 'the grain, fresh in every picture'],
  ['a tube', '0.692', 'the grain, and the dust under the tube'],
]} />

<Prose>That is why the two arms’ training losses are never compared in this lesson: they are not losses on the same question. <A to={JEPA}>Joint Embedding Predictive Architectures (JEPA)</A> makes the same warning about losses on different targets.</Prose>

<Prose>VideoMAE’s own setting is 90 per cent in tubes, with cubes of two frames by sixteen by sixteen pixels, and its table 1(b) compares the shapes. On Something-Something v2 and Kinetics-400, with a ViT-B pretrained for 800 epochs and then fine-tuned end to end: tube at 90 per cent gives 69.6 and 80.0, tube at 75 per cent 68.0 and 79.8, the same share drawn place by place 68.3 and 79.5, and whole frames (at a share of 87.5, which the table’s caption explains as hiding 14 of the 16 frames) 61.5 and 76.5. The paper adds that “even 95% can achieve good performance for both datasets” and gives no accuracy for it, so no number for 95 per cent appears here either.</Prose>

<FlowCheck>A tube and a place-by-place mask can hide exactly the same number of places. Name the one quantity that is different for the two, and say which number in the table above it changes.</FlowCheck>

<H2>{"4. Two exams, and the rules that need no training"}</H2>

<Prose>Before training anything, settle how it will be judged. Esme has two questions, and they are not the same question.</Prose>

<ExamsFigure />

<Prose>The first is <strong>which engine</strong>: four little engines, each with four lit parts in a different arrangement, so brightness alone does not name them. One picture is enough for this, if you can find the engine. The second is <strong>which timetable</strong>, and it is built so that one picture cannot answer it: the start is drawn from six columns independently of the timetable, and all four timetables move the engine five pixels in all, so the first and last pictures put it in the same place. A rule that sees only those two scores exactly chance, 0.25 — and that is a property of the test we built, not a finding about anything.</Prose>

<LadderLab />

<Prose>The judge is the shared ruler of <A to={RULER}>SSL Augmentations, Invariance &amp; Representation Evaluation</A>, copied unchanged: ridge regression to one column per class on scaled features. Every encoder is pooled by one rule — the mean over the places of each picture, the pictures written one after another — and read twice: plain, and with the film’s own average over its pictures taken off. Both readings are applied to every arm alike, and section 5 prints both. The penalty is chosen on twenty <em>separate</em> window displays, not by leaving one labelled row out, because twenty films share a display and that shortcut would let a display be learnt on both sides. Films of one display are never on both sides of a split: 800 labelled films from 40 displays, 400 validation films from 20 more, 2,000 test films from 100 others.</Prose>

<Prose>Beside every score stands the share of films given the <em>most used</em> answer. A reader that answers “steady” to everything scores a quarter and has measured nothing, and the share says so at a glance. Here are the rules that need no training at all, on the world where the finals are scored:</Prose>

<Table caption="Rules that need no training. World 311; chance 0.25; in brackets the share of films given the most used answer" headings={['Rule', 'What it is told', 'Which engine', 'Which timetable']} rows={[
  ['the whole film, raw pixels', 'nothing', '0.606 (0.32)', '0.399 (0.36)'],
  ['one picture, raw', 'nothing', '0.591 (0.33)', '0.262 (0.32)'],
  ['the two end pictures, raw', 'nothing', '0.627 (0.34)', '0.261 (0.52)'],
  ['the first two pictures, raw', 'nothing', '0.597 (0.34)', '0.286 (0.29)'],
  ['raw, minus the film’s own average', 'that nothing in the backdrop moves', '0.636 (0.30)', '0.476 (0.30)'],
  ['found engine: its place and its steps', 'that the moving thing is about 4 × 2 pixels and brighter than its surroundings', '0.471 (0.32)', '0.704 (0.29)'],
  ['found engine, with its cut-out as well', 'the same, and that its look is worth keeping', '0.622 (0.26)', '0.966 (0.27)'],
]} />

<Prose>Two of these are strong. Taking the film’s own average away from every pixel — which is a way of saying “show me only what moved” — names the engine of 0.636 of the films. Finding the engine and keeping both its path and its cut-out names the timetable of <strong>0.966</strong>. Nothing we trained with 800 labels or none comes near the second. On the engine the filler that could copy is not settled against the first rule in one reading and 0.0627 ahead of it in the other, and the tube fillers are below it in both; section 5 has the figures. The hand rules are told something about the world, and the table says what; Esme could see all of it through the glass.</Prose>

<H2>{"5. Only the holes change"}</H2>

<Prose>Now the one-change experiment. Three fillers, differing in nothing but the way the holes are cut: place by place, as a tube, and as a tube made of joined blocks rather than scattered places. Same films, same first weights, same number of steps, same batches, same share of three quarters. Each is a small encoder of two blocks and width 48 over 72 places, with a decoder of one block and width 32, trained to fill the hidden places in pixels. Six seeds each, 2,500 steps, 1,000 painted backdrops to learn from. A fourth arm, hiding whole pictures, was planned and was cut when the processor time ran out, so this page measures nothing of its own about that way of hiding.</Prose>

<H3>{"The first network failed, and was changed"}</H3>

<Prose>This has to be said before any of its numbers. Our first filler used one flat table of 72 positions, raw inputs, a constant learning rate and 100 backdrops. It filled <em>less</em> of a hole than the plain copying rule — 0.30 against the rule’s 0.38 — so nothing could be concluded from it, and its reading of both exams gave the same answer to 96 to 100 per cent of the films. Four things were then changed <strong>together</strong>: a table of places plus a table of pictures instead of one flat table; inputs centred and scaled by one frozen look at the training films; a rate that warms up and then falls to zero; and ten times as many backdrops. Because they changed together, <strong>none of them is named here as the cause</strong>. The repaired network is the one every number below comes from.</Prose>

<Prose>The learning rate was then searched over .001, .002, .004, .008 for both main arms, two tuning seeds each and 2,000 steps a network (the finals have 2,500), by each arm’s own filling error on validation films with its own kind of hole — a score that needs no labels, so the exam was never tuned on. The best for the place-by-place arm came out at the <em>end</em> of that list, so the list was widened to .016 for both arms and the search run again. The minima are now inside the list: .008 for place by place (.2732, .2634, .3166, .2344, .2526) and .004 for the tube (.7337, .7257, .7240, .7344, .7391). The .3166 at .004 for the place-by-place arm is out of line with its neighbours: that is <strong>one bad run, not a trend</strong> (.3945 on one tuning seed against .2387 on the other), and the minimum is interior after widening. <strong>The blocks-through-time arm takes the tube’s rate and was not searched separately</strong> — it is a tube too — which matters, because the comparison in section 7 rests on that arm.</Prose>

<Prose>The search printed both exams beside every filling error. They were not used to choose anything, but they decide how far the final tables below may be read, so here they are:</Prose>

<Table caption="The two exams along the list of rates. Tuning world 302, two seeds, 2,000 steps, the film’s own average removed. In brackets the largest share of films given the most used answer" headings={['Learning rate', 'Place by place: engine', 'Place by place: timetable', 'Tube: engine', 'Tube: timetable']} rows={[
  ['.001', '0.5700 (0.33)', '0.3440 (0.30)', '0.5740 (0.34)', '0.2820 (0.98)'],
  ['.002', '0.6310 (0.33)', '0.3435 (0.32)', '0.7035 (0.34)', '0.3085 (0.38)'],
  ['.004', '0.5585 (0.34)', '0.3575 (0.31)', '0.6340 (0.40)', '0.2970 (0.91)'],
  ['.008', '0.6560 (0.31)', '0.4785 (0.28)', '0.4050 (0.45)', '0.2910 (1.00)'],
  ['.016', '0.5515 (0.30)', '0.5150 (0.30)', '0.3135 (0.39)', '0.2860 (1.00)'],
]} />

<Prose>Look at the tube arm’s engine column: 0.5740, 0.7035, 0.6340, 0.4050, 0.3135. At .002 it read the engine <em>better</em> than the copying arm did at any rate, and better than the best rule on that world (0.656). At .016 it is close to chance. <strong>Its reading of the engine swings with the learning rate</strong>, and the rate we froze for it, .004, was chosen for another reason. Its timetable column does not swing: 0.2820 to 0.3085 at every rate, and in four of the five cells the reader gave one answer to more than nine films in ten, which is no reading at all. Two seeds on a tuning world are a hint and not a result. They are printed because they limit what the final tables can say.</Prose>

<H3>{"What each filler can fill"}</H3>

<Prose>Every filler is then asked to fill <em>both</em> kinds of hole, so that training is not confused with how hard the holes are.</Prose>

<FillFigure />

<Table caption="What is left of a grey tone’s miss — lower is better. Six seeds a cell, 2,500 steps, three quarters hidden" headings={['Trained with', 'On place-by-place holes', 'On tube holes', 'On blocks through time']} rows={[
  ['place by place', '0.2215', '0.7319', '0.7423'],
  ['a tube', '0.6961', '0.7023', '0.7113'],
  ['blocks through time', '0.7022', '0.7077', '0.7153'],
  ['the plain copying rule', '0.6177', '1.0000', '1.0000'],
  ['nothing can go below', '0.025', '0.308', '0.308'],
]} />

<Prose>On place-by-place holes the arm trained on them is ahead of the tube arm by <strong>0.4746</strong>, with a 95% t interval over the six seeds of 0.4666 to 0.4826 — the interval of the paired differences, one difference per seed, as the module uses throughout; a bare 0.47 would say nothing about how steady it is. On tube holes the tube arm is ahead by 0.0296 (0.0170 to 0.0421), which is settled and small, and both arms sit far above the 0.308 that nothing can pass. The two tube arms are <em>behind</em> the plain copying rule on place-by-place holes, by 0.078 and 0.085; they were never trained for them.</Prose>

<H3>{"Does it copy? Swap the neighbours and see"}</H3>

<Prose>A filler that fills well might be copying or might be reasoning. To tell them apart, keep the middle picture and its holes exactly as they are and replace the other five pictures with another film’s. If the filler was copying, its answer is now nonsense.</Prose>

<Prose>The control has to swap in something genuinely different. Our first attempt swapped in the next film of the list, and films are listed display by display, so 95 per cent of the partners carried the <em>same</em> backdrop and the same dust — a copying rule sails through that. Mended, the partner comes from another display, and the plain copying rule is printed under the very same swap as the positive control:</Prose>

<Table caption="The mended swap. The filler’s columns are relative miss, lower is better; the rule’s column is share filled" headings={['The other five pictures come from', 'Partners sharing the display', 'The plain copying rule fills', 'Trained place by place', 'Trained on a tube']} rows={[
  ['the film itself', '1.000', '0.506', '0.217', '0.696'],
  ['another film of the same display', '0.950', '0.417', '0.346', '0.717'],
  ['a film of another display', '0.000', '−0.306', '1.280', '0.769'],
]} />

<Prose>The place-by-place filler’s miss rises from 0.217 to <strong>1.280</strong> — worse than painting everything grey — and the rise is above 0.3 in <strong>6 of 6</strong> seeds (a 95% Wilson interval of 0.61 to 1.00 for the count), a mean rise of 1.0632 (1.0556 to 1.0709). The plain copying rule breaks alongside it, from filling 0.506 to filling −0.306. <strong>So the repaired filler does copy, and strongly.</strong> That is the opening story, shown by a network. The tube arms barely notice the swap, because they were never allowed to copy.</Prose>

<Prose>The copying rule fills 0.506 in that table and 0.382 in the lab below, and both are right. The swap is scored on the holes of the middle picture only, which nearly always has an earlier picture to copy from. The lab’s figure is over the holes of all six pictures, and the first picture has nothing before it.</Prose>

<ArmLab />

<H3>{"And the two exams"}</H3>

<Prose>Here is where the lesson refused to go the way it was planned.</Prose>

<ScoreFigure />

<Table caption="Share of 2,000 test films named rightly, six seeds a row for the four encoders, in both readings. Chance 0.25" headings={['Encoder or rule', 'Engine, average removed', 'Engine, plain', 'Timetable, average removed', 'Timetable, plain']} rows={[
  ['trained place by place', '0.6535', '0.6987', '0.5003', '0.4657'],
  ['trained on a tube', '0.4948', '0.5388', '0.2680', '0.2615'],
  ['trained blocks through time', '0.4547', '0.4932', '0.2655', '0.2520'],
  ['the untrained encoder', '0.4593', '0.4365', '0.2807', '0.2717'],
  ['the raw pixels of the whole film (a rule, no training)', '0.636', '0.606', '0.476', '0.399'],
  ['found engine, with its cut-out (a rule: one figure a question)', '—', '0.622', '—', '0.966'],
  ['supervised on the same 800 labels (it answers itself: one figure, three seeds)', '—', '—', '—', '0.3727'],
]} />

<Prose>The arm that was <em>allowed</em> to copy reads the timetable at 0.5003, and both tube arms sit at chance. With the average removed, tube minus place by place is <strong>−0.2323</strong> (−0.3121 to −0.1526) and blocks minus place by place −0.2348 (−0.3107 to −0.1589); blocks minus tube is −0.0025 (−0.0296 to +0.0246) and is not settled. The plain reading agrees: −0.2042 (−0.2742 to −0.1341) and −0.2137 (−0.2772 to −0.1501). We wrote this comparison down beforehand as a <em>two-sided</em> one, so a settled interval either way is a result — and it came out against the direction we expected.</Prose>

<Prose>Before reading anything into that, here is the control that decides what it can mean. Every arm against <em>its own untrained start</em>, paired by seed:</Prose>

<Table caption="Each arm minus its own untrained encoder, paired by seed, with 95% t intervals over the six seeds, in both readings" headings={['Arm', 'Engine, average removed', 'Engine, plain', 'Timetable, average removed', 'Timetable, plain']} rows={[
  ['place by place', '+0.1942 (+0.1563 to +0.2321), above', '+0.2622 (+0.2324 to +0.2919), above', '+0.2197 (+0.1448 to +0.2945), above', '+0.1940 (+0.1433 to +0.2447), above'],
  ['a tube', '+0.0355 (+0.0074 to +0.0636), above', '+0.1023 (+0.0590 to +0.1456), above', '−0.0127 (−0.0452 to +0.0199), not settled', '−0.0102 (−0.0393 to +0.0190), not settled'],
  ['blocks through time', '−0.0047 (−0.0558 to +0.0464), not settled', '+0.0567 (+0.0200 to +0.0933), above', '−0.0152 (−0.0294 to −0.0010), below', '−0.0197 (−0.0364 to −0.0030), below'],
]} />

<Prose><strong>So this may not be read as “a tube costs you movement”, and it may not be read as “the tube arms learned nothing” either.</strong> Take the two questions one at a time.</Prose>

<Prose>On the <em>timetable</em>, neither tube arm beat its own untrained start in either reading, and the blocks arm is below it in both. On the tuning world the tube arm sat at chance at every learning rate tried. That half is steady.</Prose>

<Prose>On the <em>engine</em> it is not so simple. The scattered-tube arm rose a little above its untrained start: by 0.0355 with the average removed and by 0.1023 plain, in six seeds of six both times. The blocks arm rose by 0.0567 in the plain reading only. With the average removed both stay 0.14 and 0.18 below the best rule and 0.16 and 0.20 below the arm that could copy. And the table of rates above shows the tube arm’s engine score running from 0.70 down to 0.31 as the learning rate grows, so the size of its rise belongs to the rate we happened to freeze.</Prose>

<Prose>The honest sentence is this. In our small world the tube arms learned to fill tubes (0.70 against the rule’s 1.00) and <strong>bought nothing for the timetable</strong>. For the engine they bought a little, far less than copying did, and how much depends on a setting chosen for another reason. That is a statement about one small network, one pooling rule and 2,500 steps. It is not a statement about film, and no cause for it is named here.</Prose>

<Prose>Now the arm that could copy, against the rules. On the engine it is <strong>not settled</strong> against the best rule when the average is removed (+0.0175, −0.0084 to +0.0434) and <strong>ahead</strong> of it in the plain reading (+0.0627, +0.0435 to +0.0818; its lowest seed scores 0.675 against the rule’s 0.636). On the timetable it is <strong>0.4657 behind</strong> the hand rule (−0.5425 to −0.3888), and the two tube arms are 0.70 behind. And on the timetable it beats the same encoder trained straight on the same 800 labels: 0.5003 over six seeds, 0.392 to 0.608, against <strong>0.3727</strong> over three seeds, 0.3615 to 0.3885 — two spreads, not a paired interval, because the two sets of seeds differ in number. That rival’s own learning rate was searched too, and this is the <em>second</em> time in this lesson that widening a list changed what could be claimed: its best value first came out at the top of a two-value list (.002, .004), so the list was widened to .002, .004, .008, .016, and the minimum is now interior at .004 (0.3088, 0.3727, 0.3613, 0.3057). If a reader takes one habit from this page, let it be that one.</Prose>

<Prose>And the pair that says what the exam is worth: the same encoder and pooling, trained on the labels of 4,000 films, reaches <strong>0.970</strong> on the timetable after 1,500 steps, against 0.540 after only 750. Both of those are on the tuning world. So the exam is answerable by this architecture, and it is hard at the probe’s label budget. The 0.970 never stands alone: it is the capability check, with many labels, and the same thing on 800 labels gets 0.370 on that tuning world and 0.3727 on the final one.</Prose>

<H2>{"6. Deeper: when two papers rank the masks differently"}</H2>

<Prose>Nothing on the short route depends on this section. It exists because the obvious next question — “so which mask is better on real film?” — has no settled answer, and it is worth seeing why.</Prose>

<Table caption="Mask shapes as two papers measure them. Every row is fine-tuned end to end; their own names are kept" headings={['Paper and table', 'Test', 'Masks and shares', 'Top-1', 'Setting']} rows={[
  ['VideoMAE, table 1(b)', 'SSv2', 'tube 90 / place by place 90 / whole frames 87.5', '69.6 / 68.3 / 61.5', 'ViT-B, 800 epochs'],
  ['VideoMAE, table 1(b)', 'K400', 'tube 90 / place by place 90 / whole frames 87.5', '80.0 / 79.5 / 76.5', 'ViT-B, 800 epochs'],
  ['MAE-ST, table 12(a)', 'SSv2', 'agnostic 90 / space-only 90 / time-only 75', '63.4 / 59.5 / 61.9', 'ViT-L, 200 epochs'],
  ['MAE-ST, table 2(a)', 'K400', 'agnostic 90 / space-only 90 / block 75 / time-only 75', '84.4 / 83.5 / 83.2 / 79.1', 'ViT-L, 800 epochs'],
]} />

<Prose>The names have to be lined up first. MAE-ST’s <em>space-only</em> mask is VideoMAE’s <em>tube</em>: the same places in every frame. Its <em>time-only</em> mask is VideoMAE’s <em>frame</em> mask, and <em>agnostic</em> is drawing each place of each frame on its own. With that done, look at the two Something-Something rows. One paper puts the tube first, ahead of place-by-place by 1.3 points. The other puts the tube <strong>last</strong>, 3.9 points behind place-by-place — and there whole frames (61.9) beat the tube (59.5), which is the opposite of the order in the other paper.</Prose>

<Prose>They differ in more than one thing at once: ViT-B against ViT-L, 800 epochs against 200, and different fine-tuning recipes. <strong>No published run we have read isolates the cause</strong>, so none is named. What a clip test demands of a model — whether its labels can be named from one frame at all — is measured in <A to={ACTION}>Pose Estimation &amp; Action Recognition</A> and <A to={FLOW}>Optical Flow &amp; Video Understanding</A>, and it is a natural suspect; it is not an explanation we can stand behind, and those lessons are linked here rather than quoted as one.</Prose>

<Prose>MAE-ST reports per-patch normalised pixels as worth 0.6 points over plain ones on Kinetics (84.4 against 83.8), which is the film counterpart of the evening-out that <A to={MAE}>Masked Autoencoders (MAE, BEiT, data2vec)</A> measures on still pictures. We did not test it here.</Prose>

<H2>{"7. Ask for a description instead of pixels"}</H2>

<Prose>There is a second cure, and it changes the question rather than the mask. Instead of asking for the pixels of the hidden part, ask for the <em>features</em> a slow copy of the network computes there. <A to={JEPA}>Joint Embedding Predictive Architectures (JEPA)</A> builds that machinery on still pictures — context and target blocks, a target network that follows slowly and is not corrected, a forecaster told which place it is answering for — and none of it is derived again here. V-JEPA is that design with a time axis.</Prose>

<Prose>Its masks are worth looking at closely, because their names are easy to get wrong. V-JEPA samples several spatially joined blocks and <strong>repeats each of them over the whole of time</strong>. So its winning mask is a tube as well — a tube made of large joined blocks. What loses in its table is the tube of <em>scattered single places</em>. On Kinetics-400 with a frozen encoder and an attention reader, a ViT-L/16 pretrained on K710 and SSv2: blocks through time 72.9, scattered tubes 51.5, and two causal variants at 61.3 and 71.9. That table does not state its training length. So the thing that is reversed between VideoMAE and V-JEPA is not “tube against no tube” but “joined blocks against scattered places”, under a different question.</Prose>

<Prose>We ran the pixel-target form of that comparison, and it settled nothing. Blocks through time minus scattered tubes: +0.0054 (−0.0008 to +0.0117) on tube holes, −0.0402 (−0.0896 to +0.0092) on the engine exam and −0.0025 (−0.0296 to +0.0246) on the timetable, with the average removed; in the plain reading −0.0457 (−0.0930 to +0.0017) and −0.0095 (−0.0307 to +0.0117). <strong>Every interval holds zero, so not one of these is settled.</strong> That is not the same as finding no difference: with a pixel target, in our world, six seeds could not tell the two shapes apart in either direction, and V-JEPA’s reversal therefore rests on their table 4 alone.</Prose>

<Prose>Remember what is being compared, though. Both of these arms are 0.70 behind the hand-made rule on the timetable (0.966), and 0.14 and 0.18 behind the best rule on the engine. The comparison is between two arms that both lose to a rule that needs no training.</Prose>

<Prose>What their controlled comparison of the two <em>targets</em> says: with a ViT-L/16 trained on VideoMix2M for 90,000 iterations, pixels give 68.6 on Kinetics, 66.0 on Something-Something and 73.3 on ImageNet with a frozen encoder, and features give 73.7, 66.2 and 74.8; fine-tuned on Kinetics, 85.4 against 85.6. Their reason for expecting it — that pixel prediction “must dedicate significant model capacity and compute to capture all the low-level detail” — is motivation with a citation in their related work, not a measurement of theirs, and they say so.</Prose>

<Prose>V-JEPA 2 is the same objective made larger along four axes, and its own paper names them: 2 million videos to 22 million samples; ViT-L at 300 million weights to ViT-g at about a billion; 90,000 training iterations to 252,000, on a warm-up, constant and cool-down schedule; and a resolution that climbs during the cool-down from 16 frames at 256 pixels to 64 frames at 384. Absolute sine positions are replaced by a three-axis rotary scheme. With the encoder frozen and a four-layer attention reader on top, the makers report 77.3 on Something-Something v2 and 90.2 on Diving-48, and 39.7 recall-at-5 for anticipating the next action on Epic-Kitchens-100. The 77.3 is the ViT-g at 384 pixels with 64 frames, two clips and three crops; an appendix ablation of the same size, after the cool-down at 384 pixels, gives 76.5, and that table does not state how many clips it was scored on. Turning that encoder into a world model that plans with actions is a separate business, and it belongs to <A to={MORE}>V-JEPA Extensions &amp; Cross-Modal JEPA</A>.</Prose>

<Prose>So the arithmetic of sections 2 and 3 is ours and it holds: a tube removes the copy exactly, at every share, by construction. The <em>benefit</em> of removing it is not ours and is contested: VideoMAE and MAE-ST disagree about mask shapes on the same data set, our own run could not tell two tube shapes apart (not settled), and the case for feature targets rests on V-JEPA’s tables. The first must not lend its certainty to the second.</Prose>

<H2>{"8. How a frozen film model is judged, and what to do with your own films"}</H2>

<Prose>Every number in section 7 is a score read off a frozen encoder, and on film the reading has levers that move it further than most method differences do.</Prose>

<JudgeFigure />

<Prose>Take V-JEPA on Kinetics-400. A straight linear reader over averaged features gives 56.7; a small attention reader — one learnable query that cross-attends the frozen tokens, then a two-layer network and a linear classifier — gives 73.7 <em>on the same single clip</em>. On Something-Something the pair is 50.1 and 66.2. Then the number of clips: with the attention reader, one clip gives 73.7 and eight clips 80.9, and for VideoMAE 69.4 and 77.8. V-JEPA 2’s own ablation reports going from 16 to 64 frames as worth 9.7 points on average, which its figure caption writes as “up to”. These are different levers and must never be added together: the reader, the pooling, the clips and the frames each move the score on their own.</Prose>

<Prose>Our own page obeys the same rule in miniature. One pooling for every arm, both readings printed, the share of the most used answer beside every score, and the penalty chosen on separate displays. And the sharpest reminder of why: a high score on a clip test is not evidence that a model reads movement — <A to={ACTION}>Pose Estimation &amp; Action Recognition</A> shows published cases where shuffling the frames barely hurts.</Prose>

<H3>{"The plain answer to Esme’s question"}</H3>

<Prose><strong>What you hide decides what can be copied, and that part is exact; what the model ends up knowing is a separate question that the mask alone does not settle.</strong> Esme should hide tubes if she wants to stop the copying — it works perfectly, at any share, and the arithmetic is on this page. But she should not expect that to hand her the timetables. In our films it did not: the tube arms stopped copying and bought nothing for the timetable — at chance, not above their own untrained start — while the arm that copied read both questions best. For naming the engine a tube bought a little, 0.04 to 0.10 above its untrained start, and stayed well below the copying arm and below a plain rule. And a hand-made measure of movement still beats everything we trained with 800 labels or none, 0.966 against 0.5003. On the engine our best arm is not settled against the best rule in one reading and is 0.0627 ahead in the other.</Prose>

<Table caption="Where each claim on this page comes from" headings={['Claim', 'Where it comes from', 'How far it reaches']} rows={[
  ['a copy one picture earlier fills about 0.87, at every share', 'measured here, 300 films', 'our films; the reason is given in section 1 and is general'],
  ['the chance of a copy at some other time is one minus the share to the power F − 1', 'arithmetic', 'any mask drawn place by place with independent coins'],
  ['a tube leaves no copy at any share', 'arithmetic, and measured here as 0.000', 'exact, by construction'],
  ['a tube cannot be filled beyond 0.692', 'computed from our generator', 'our films only'],
  ['the mask you train with decides what you can fill', 'six seeds, +0.4746 (0.4666 to 0.4826)', 'our films, 2,500 steps, one small network'],
  ['a place-by-place filler copies', 'the mended swap, 6 of 6 seeds', 'our films; the control is a real one'],
  ['the tube arms bought nothing for the timetable', 'not above their untrained start in either reading (blocks below it in both); at chance at every rate on the tuning world', 'our films; no cause named'],
  ['for the engine the scattered tube bought a little', '+0.0355 (+0.0074 to +0.0636) with the average removed, +0.1023 plain; still 0.14 below the best rule', 'our films, at one learning rate; the score swings with the rate'],
  ['the copying arm against the best engine rule', 'not settled with the average removed (+0.0175), ahead plain (+0.0627)', 'our films; depends on the reading'],
  ['the shape of a tube, with a pixel target: not settled', 'every interval holds 0; six seeds could not tell the shapes apart', 'our films; V-JEPA’s reversal is a feature-target result'],
  ['features beat pixels as a target', 'V-JEPA table 1', 'ViT-L/16, VideoMix2M, 90,000 iterations, frozen'],
  ['tube against place by place on real film', 'VideoMAE 1(b) and MAE-ST 12(a) disagree', 'unsettled; no cause isolated'],
  ['a hand rule names 0.966 of the timetables', 'measured here; our best with 800 labels or none is 0.5003', 'our films, and it is told how they were built'],
]} />

<H3>{"A plan for your own films"}</H3>

<Prose>In this order, and the first three cost no training at all.</Prose>

<ol>
<li>Measure what the picture before gives away, on your own clips, with the share filled. If it is high, a mask drawn place by place is mostly a copying exercise.</li>
<li>Count how many of your holes keep a copy somewhere in time. Use 1 − r<sup>F−1</sup> as the arithmetic and your sampler as the check: an exact count and a coin toss do not agree exactly.</li>
<li>Decide what the later task needs: write down plainly what your labels ask for that a single picture cannot supply. If you cannot write that sentence, nothing in your masking will be about movement.</li>
<li>Then, and only then, train two fillers that differ in nothing but the holes, and ask each to fill both kinds. Keep the arms’ searches equal, and widen any list whose best value lands at an end.</li>
<li>Swap the neighbouring pictures for pictures of a genuinely different source, and print a plain copying rule under the same swap. If your control cannot break the copying rule, it cannot say anything about your network.</li>
<li>Read the frozen encoder with the reader, the pooling and the number of clips all written down, print the share of the most used answer, and put the untrained encoder and your best hand-made rule in the same table.</li>
</ol>

<H2>{"Run it yourself"}</H2>

<Prose>The world, the ways of hiding and the leak need nothing but NumPy and run in seconds. <code>films.py</code> draws the displays and the films; every move of the engine is written down, which is why the leak can be computed rather than guessed.</Prose>

<Program file="films.py" />

<Prose><code>holes.py</code> draws the four ways of hiding with an exact count of hidden places, and tells apart the three ways a hole can have a copy. The labs above run the same rules in the page, and <code>check_claims.py</code> compares the two on the same inputs.</Prose>

<Program file="holes.py" />

<Prose><code>leak.py</code> prints the table of section 1 and section 2. Its second column is the share asked for and its third the share really hidden, which differ wherever only whole places or whole pictures can be hidden.</Prose>

<Output file="leak.stdout.txt">{`world 301, 300 films, 6 pictures of 16x12, 12 places of 4x4, dust 0.1, grain 0.03
pixels that really change between two pictures: 0.0169 (the engine's move alone); the engine covers 0.0417 of a picture

way of hiding        asked  hidden | share of holes with the same place visible:  1 earlier  any earlier  any time   coins | fills:  1 earlier  nearest earlier  sideways  no grain
place by place        0.25   0.250 |                                             0.630        0.779     0.999   0.999 |              0.873            0.859    -0.180     0.975
place by place        0.50   0.500 |                                             0.430        0.694     0.980   0.969 |              0.878            0.861    -0.356     0.975
place by place        0.75   0.750 |                                             0.209        0.456     0.776   0.763 |              0.871            0.838    -0.433     0.975
place by place        0.90   0.903 |                                             0.082        0.213     0.407   0.410 |              0.878            0.837    -0.261     0.975
place by place        0.95   0.944 |                                             0.047        0.133     0.256   0.226 |              0.877            0.841    -0.163     0.975

tube                  0.25   0.250 |                                             0.000        0.000     0.000       - |                  -                -    -0.117     0.975
tube                  0.50   0.500 |                                             0.000        0.000     0.000       - |                  -                -    -0.354     0.975
tube                  0.75   0.750 |                                             0.000        0.000     0.000       - |                  -                -    -0.521     0.975
tube                  0.90   0.917 |                                             0.000        0.000     0.000       - |                  -                -    -0.291     0.975
tube                  0.95   0.917 |                                             0.000        0.000     0.000       - |                  -                -    -0.297     0.975

whole pictures        0.25   0.333 |                                             0.662        0.775     1.000       - |              0.874            0.869     0.000     0.975
whole pictures        0.50   0.500 |                                             0.518        0.769     1.000       - |              0.875            0.860     0.000     0.975
whole pictures        0.75   0.667 |                                             0.319        0.653     1.000       - |              0.877            0.850     0.000     0.975
whole pictures        0.90   0.833 |                                             0.174        0.520     1.000       - |              0.877            0.834     0.000     0.975
whole pictures        0.95   0.833 |                                             0.173        0.505     1.000       - |              0.871            0.830     0.000     0.975

blocks through time   0.25   0.250 |                                             0.000        0.000     0.000       - |                  -                -    -0.196     0.974
blocks through time   0.50   0.500 |                                             0.000        0.000     0.000       - |                  -                -    -0.484     0.975
blocks through time   0.75   0.750 |                                             0.000        0.000     0.000       - |                  -                -    -0.482     0.975
blocks through time   0.90   0.917 |                                             0.000        0.000     0.000       - |                  -                -    -0.325     0.975
blocks through time   0.95   0.917 |                                             0.000        0.000     0.000       - |                  -                -    -0.313     0.975

A tube hides a place in every picture, so the same place is visible at no other time: 0 at every share, by construction.
asked, hidden: a tube hides whole places and a hidden picture hides 12 places at once, so the share really hidden is the nearest whole number of them. Whole pictures: at most five of the six, so 0.90 and 0.95 both hide five.
coins: 1 - share^(F-1), the chance of a copy at some other time when every place of every picture is hidden by its own coin. It belongs to place by place only.
-: no hole of that row has such a copy, or the formula does not apply, so there is nothing to score. Sideways 0.000 under whole pictures: a hidden picture has no visible place beside any hole, so that rule paints one grey tone.
processor 0.9s`}</Output>

<Prose>The filler itself, the lanes that train many of them side by side, and the gate that had to be passed before any final seed was opened:</Prose>

<Program file="filler.py" />

<Prose>Training 24 networks in one job is only honest if a lane takes the same step as the plain one-network code. <code>test_lanes.py</code> trains both for five steps from the same seed, the same films and the same holes and compares every weight: the largest difference is <strong>1.75 × 10<sup>−6</sup></strong>, which is the rounding of single-precision arithmetic. That check is what makes the lanes a saving rather than a shortcut.</Prose>

<Program file="lanes.py" />

<H2>{"Practice"}</H2>

<Prose>Six tasks. The first four belong to the short route.</Prose>

<details><summary>1. A revolving door at a library</summary>
<Prose>A camera takes ten pictures a second of a revolving door; one quarter of the door carries a poster. Holes are drawn place by place, 90 per cent hidden, over ten time steps. (a) What share of the holes still has a copy somewhere in time? (b) The door turns a tenth of a turn between pictures, so the poster is in a new place each time. Where does copying the picture before fill almost everything, and where does it fail?</Prose>
<details><summary>Hint</summary><Prose>For (a) the arithmetic of section 2 applies with F = 10. For (b), ask which pixels the difference between two pictures is not zero at.</Prose></details>
<details><summary>Answer</summary><Prose>(a) 1 − 0.9<sup>9</sup> = 0.613 — still three holes in five, at 90 per cent hidden. (b) Everywhere the door frame and the walls are, copying fills nearly all of it; it fails on the poster’s leading and trailing edges, and those edges are the only part that says how fast the door turns.</Prose></details>
</details>

<details><summary>2. A river gauge</summary>
<Prose>A camera watches a painted gauge on a bridge pier. The water level moves at most one pixel between pictures, and ripples change in every picture. A tube is hidden over the gauge. Say for each of these what a filler can still get and what it cannot: the painted numbers under the tube, the water level under the tube, the ripples under the tube.</Prose>
<details><summary>Hint</summary><Prose>Sort each one by whether it is constant in time, slow in time, or fresh in every picture — and then by whether this film shows it anywhere at all.</Prose></details>
<details><summary>Answer</summary><Prose>The numbers: not from this film, because a tube hides them in every picture — but a model that has seen other piers can guess them, and that guess <em>is</em> learning about gauges. The level: yes, from the level to the left and right of the tube in the same picture. The ripples: never, by construction, and they are what limits every arm’s loss. A tube turns one copying task into two different ones, one learnable across films and one impossible.</Prose></details>
</details>

<details><summary>3. Two mask plans for one clip</summary>
<Prose>A clip gives 12 time steps × 100 places. Plan A hides 80 per cent place by place. Plan B hides 50 per cent of the places as tubes. (a) How many places does each leave visible? (b) What share of plan A’s holes has a copy <em>one picture earlier</em>, and why is that so much smaller than the share with a copy somewhere in time? (c) Which encoder is cheaper to run, and roughly by how much?</Prose>
<details><summary>Hint</summary><Prose>For (c) remember that the encoder of a masked autoencoder sees only the visible places, so its cost grows with their number and with the square of their number.</Prose></details>
<details><summary>Answer</summary><Prose>(a) 12 × 100 = 1,200 places; A leaves 240, B leaves 600. (b) (11/12) × (1 − 0.8) = 0.183 against 1 − 0.8<sup>11</sup> = 0.914. The first asks for one particular picture to show the place; the second is content with any of eleven. So a model that may look both ways has about five times as many chances as one that may only look back one picture. (c) A, by two and a half times on the term that grows with the number of visible places and about six times on the term that grows with its square.</Prose></details>
</details>

<details><summary>4. A wind vane on a church tower</summary>
<Prose>A reader reports that a frozen film model names the wind direction 93 per cent of the time, against 25 per cent for chance, and concludes that it has learnt to read movement. Name the <strong>one</strong> control that would settle it, and say what result would mean “no”.</Prose>
<details><summary>Hint</summary><Prose>Everything about the judge has to be held still; only one thing about the input may change.</Prose></details>
<details><summary>Answer</summary><Prose>Score the same frozen encoder on <em>single pictures</em> of the same films, with the same reader, the same pooling and the same number of labels. If one picture scores about as well, the movement was never needed and the 93 per cent says nothing about it. (The “one picture, raw” row of section 4 is exactly that control for our own exams: 0.262 on the timetable against 0.591 on the engine.)</Prose></details>
</details>

<details><summary>5. The bakery conveyor</summary>
<Prose>Buns move along a belt; the belt’s weave is fixed. Films of the belt are to be used for one of two later tasks: (a) count the buns in a clip; (b) say whether the belt runs fast or slow, where each film has one speed from start to end. Before training anything, say for each task how many pictures a rule needs to answer it, and what that tells you about the exam.</Prose>
<details><summary>Hint</summary><Prose>Do for the belt what section 4 did for the railway: ask what the fewest pictures are that can settle the answer, and what a rule that sees only those would score.</Prose></details>
<details><summary>Answer</summary><Prose>(a) One picture is enough to count buns, so nothing about this task asks for movement; whichever mask wins it, the win says nothing about reading movement. (b) One picture cannot give a speed, but two neighbouring pictures can, because the speed never changes. So a rule that compares the first two pictures already reaches the top, and the exam cannot tell a model that follows a bun through the whole film from one that looks at two neighbours. The railway’s timetables were built to need four pictures for exactly this reason. To ask for more than two here you would have to let the speed change inside a film. This answer is reasoning; no belt film was made or scored for it.</Prose></details>
</details>

<details><summary>6. Programme</summary>
<Prose><code>holes.py</code> has a function <code>visible_copy</code> that says, for every hidden place, whether the same place is visible one picture earlier and whether it is visible at any other time. Before running anything, write down the two shares it should return for a film of 4 pictures with 65 per cent hidden place by place by independent coins. Then say what each becomes (a) if the same share is hidden as tubes, and (b) if the film grows to 40 pictures and is hidden place by place again.</Prose>
<details><summary>Hint</summary><Prose>The first picture has nothing before it. And a place escapes the second count only if it is hidden in every one of the other pictures.</Prose></details>
<details><summary>Answer</summary><Prose>One picture earlier: (3/4) × (1 − 0.65) = 0.2625. At any other time: 1 − 0.65<sup>3</sup> = 0.725. (a) Under tubes both are 0, whatever the share and the length. (b) With 40 pictures the first becomes (39/40) × 0.35 = 0.341 and can never pass 1 − r, while the second is above 0.9999999. A longer film hardly helps a model that may only look one picture back, and it gives a model that may look anywhere a copy of nearly every hole. The arithmetic was checked; the programme’s films have six pictures, so it was not run at 4 or 40.</Prose></details>
</details>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul>
<li><a href="https://arxiv.org/abs/2203.12602">VideoMAE</a> (Tong, Song, Wang and Wang, 2022). Read section 3.2 and 3.3 for tube masking in the authors’ own words, then table 1(b) with the conditions of section 3 of this page beside it.</li>
<li><a href="https://arxiv.org/abs/2205.09113">Masked Autoencoders As Spatiotemporal Learners</a> (Feichtenhofer, Fan, Li and He, 2022). Its table 2(a) and table 12(a) are the pair that disagrees with VideoMAE; read both before believing either ranking.</li>
<li><a href="https://arxiv.org/abs/2404.08471">Revisiting Feature Prediction for Learning Visual Representations from Video</a> (Bardes and others, 2024), the V-JEPA paper. Section 3.2 for the masks, table 1 for pixels against features, table 3 for what the reader is worth.</li>
<li><a href="https://arxiv.org/abs/2506.09985">V-JEPA 2</a> (Assran and others, 2025). Section 2 for the four things that were scaled; section 5 and 6 for what a frozen encoder with an attention reader is reported to do.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul>
<li>Tube masking as a Bernoulli draw shared along time, the 90 per cent share, the cube of 2 × 16 × 16, and table 1(b): VideoMAE, arXiv 2203.12602v3, sections 3.2, 3.3 and 4.2, table 8. The asterisk on the 87.5 share is explained in that table’s caption: 14 of the 16 frames are hidden.</li>
<li>Masking strategy on Kinetics (table 2(a)) and on Something-Something (table 12(a), ViT-L, 200 epochs, “directly pre-train and fine-tune on SSv2”), and per-patch normalised pixels at 84.4 against 83.8: MAE-ST, arXiv 2205.09113v2.</li>
<li>Multi-block masks repeated over the whole temporal extent, the 90 per cent of each frame, table 1 (pixels against features, ViT-L/16, VideoMix2M, 90,000 iterations), table 3 (56.7 against 73.7 on one clip), table 4 (72.9, 51.5, 61.3, 71.9; no training length stated) and table 14 (one clip against eight): V-JEPA, arXiv 2404.08471v1.</li>
<li>VideoMix22M, ViT-g, 252,000 iterations, the progressive resolution, three-axis rotary positions, the four-layer attention probe, 77.3 on SSv2, 90.2 on Diving-48 and 39.7 recall-at-5 on Epic-Kitchens-100: V-JEPA 2, arXiv 2506.09985v1, sections 2, 5 and 6, tables 4, 5 and 9.</li>
<li>Every number of ours is printed by the programmes in <code>/learn-code/ssl-video/</code> from the saved runs in its <code>runs/</code> folder; <code>data-provenance.md</code> lists every setting that was tried.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>You can now measure what the picture before gives away, work out how often a hole keeps a copy, say what a tube removes exactly and what it makes unknowable, keep a look question and a movement question apart with their floors, and read a frozen film model’s score with its reader, pooling and clip count named. You have also seen a planned result refuse to appear: in our films a tube stopped the copying, bought nothing for the timetable and only a little for naming the engine, and a hand-made rule named 0.966 of the timetables against our best 0.5003.</Prose>
<Prose>Lessons that continue from here: <A to={MORE}>V-JEPA Extensions &amp; Cross-Modal JEPA</A> takes this objective to actions, planning and other signals; <A to={AUDIO}>SSL for Audio &amp; Speech (wav2vec 2.0, HuBERT, AudioMAE)</A> hides stretches of time in sound; <A to={THEORY}>Theoretical Foundations of SSL (LeJEPA, Information Theory)</A> asks which of these objectives can be proved to work; <A to={DECOR}>Barlow Twins &amp; VICReg (Redundancy Reduction Methods)</A> and <A to={SELF}>Self-Distillation (BYOL, DINO, DINOv2)</A> guard against collapse in other ways. For the film side: <A to={FLOW}>Optical Flow &amp; Video Understanding</A> measures movement instead of hiding it, <A to={ACTION}>Pose Estimation &amp; Action Recognition</A> names what people do, <A to={TOKENS}>Multimodal Tokenization (Visual, Audio, Video)</A> counts the tokens a clip costs, <A to={GENVIDEO}>Video Generation Architectures &amp; Training</A> makes film rather than reading it, and <A to={MME}>Video-MME for Video Understanding Evaluation</A> asks what a film benchmark is really testing. <A to={OVERVIEW}>Self-Supervised Vision: An Overview (MAE, DINO, SimCLR, CLIP)</A> places all of these beside one another, <A to={VIT}>Vision Transformers: ViT, DeiT, Swin &amp; DINOv2</A> holds the backbone, and <A to={CLASSIFY}>Image Classification</A> is where to look for a shortcut when a score seems too good.</Prose>
</section>

</div> };
