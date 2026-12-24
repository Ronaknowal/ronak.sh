import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { AverageFigure, CollapseFigure, DemandsFigure, NearestFigure, ReversalFigure } from '../../components/lesson-labs/self-supervised-vision-reading-flow/SsvFigures.jsx';
import { SurviveLab } from '../../components/lesson-labs/self-supervised-vision-reading-flow/SsvLab.jsx';
import { Table } from '../../components/lesson-labs/self-supervised-vision-reading-flow/SsvShared.jsx';
import { AGREE_OUTPUT, FEW_ROWS, MANY_ROWS } from '../ssv-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/ssv/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;
const A = ({ to, hash, children }) => <a href={topic(to, hash)}>{children}</a>;
const VIT = 'vision-transformers-vit-deit-swin-dinov2', TRANSFER = 'transfer-learning-fine-tuning-strategies';

export const sections = [["1-one-question-four-answers", "1. One question, four answers"], ["2-agree-across-two-views", "2. Agree across two views"], ["3-the-fruit-that-lost-its-colour", "3. The fruit that lost its colour"], ["4-three-other-demands", "4. Three other demands"], ["5-choose-for-a-real-task", "5. Choose for a real task"], ["6-compare-fairly", "6. Compare fairly"], ["7-whose-pictures", "7. Whose pictures?"], ["8-practice", "8. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Self-Supervised Vision: An Overview (MAE, DINO, SimCLR, CLIP)', readTime: '~35 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="ssvo-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites={<>finding the right partner among candidates, as in <A to="loss-functions-ce-mse-focal-contrastive-triplet">Loss Functions (CE, MSE, Focal, Contrastive, Triplet)</A>; frozen features, a linear layer on top and fine-tuning, as in <A to={TRANSFER}>Transfer Learning & Fine-Tuning Strategies</A>; and patches and picture encoders, as in <A to={VIT}>Vision Transformers (ViT, DeiT, Swin, DiNOv2)</A>.</>}>See what a picture model has to get right when nobody gives it labels, what it is therefore free to ignore, and how to choose and test one for your own task.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1, 2, 3, 5 and 6 and use the lab in section 2. Section 4 takes the other three families one at a time, and section 7 is about the people in the pictures. This page is a map. Every family gets a full lesson elsewhere, and nothing here depends on the ones that are still planned.</Prose>
<Prose>Two small networks were trained on the same 4,000 pictures of fruit. Neither was told what the pictures show. Afterwards each was given a fruit and asked for the five most similar pictures. One answers with fruit of the same colour. The other mixes in yellow, unripe fruit when you show it a purple, ripe one. No label told it that colour does not matter. So what did?</Prose>
<NearestFigure />
<p className="ssvo-caption-note">“3 of 5” means that three of the five answers are as ripe as the fruit that was asked for. The white dot is added to the drawing and marks ripe fruit; no network sees it. “Plain” and “colour turned” are the two networks. “Raw pixels” uses no network at all: it compares the pictures number by number. In the programs ripe fruit is red and unripe fruit is green. Many readers cannot tell those two apart, so this page moves every colour by a quarter of the colour circle.</p>
<Prose>Two fruits prove little. Over 2,000 test pictures, a vote of the ten most similar ones gets ripeness right every time with the plain network, and 55% of the time with the other. Guessing would give 50%. Raw pixels are right every time too: this task is easy, and nothing here needs a network. The point is what one of the two networks stopped showing. The two networks have the same size and the same training time. One line of the training program differs, and section 3 comes back to it.</Prose>
<Prose>Which network do you see here? The colour-turned training was run seven times, from seven starting points called <strong>seeds</strong>. On this test the seven were right in 98, 52, 56, 55, 55, 55 and 53% of cases, for seeds 0 to 6. The drawing shows seed 4, the one in the middle. Seed 0 is far from the rest, and section 3 shows why you should not build on it.</Prose>

<H2>{"1. One question, four answers"}</H2>
<Prose>A network that learns from labels is told what matters: this is a pear, that is an apple. Most pictures have no label, so <strong>self-supervised learning</strong> takes its task from the pictures themselves. What the network produces along the way, a list of numbers for each picture, is its <strong>features</strong>. Later you reuse those numbers for the task you care about, usually with far fewer labels.</Prose>
<Prose>Many methods exist, and their names tell you little. One question sorts them. <strong>What must the model get right without labels, and what may it therefore ignore?</strong> Here are four answers, all for the same fruit. The amber side is the target.</Prose>
<DemandsFigure />
<Prose>In the first row, two changed copies of a picture have to get matching features. In the second, most of the picture is hidden and the network fills in the pixels. In the third, a second network, the teacher, gives an answer, and the student has to give the same one for another copy. In the fourth, the target is a sentence that came with the picture.</Prose>
<Table caption="The same four demands, with one well-known method each" headings={['Demand', 'Example', 'Must get right', 'Free to ignore']} rows={[
  ['Two views agree', 'SimCLR (2020)', 'what survives the changes, and tells this picture from others', 'whatever the changes scramble'],
  ['Hidden parts', 'MAE (2021)', 'pixels that can be worked out from the rest', 'what cannot be predicted, and what covers few pixels'],
  ['A teacher', 'DINO (2021)', 'the answer of a slowly moving copy of itself', 'whatever the changes scramble, as in the first row'],
  ['A caption', 'CLIP (2021)', 'what people write beside pictures', 'what nobody bothers to write'],
]} />
<Prose>The last row stretches the word “self”. People wrote the captions, so CLIP is supervised by language. It belongs on this map because it needs no list of classes either, and because you will be choosing between it and the other three.</Prose>
<Prose>Real models mix the rows. DINOv2, for example, matches a teacher both for whole pictures and for hidden patches. The question still works: go through its demands one by one.</Prose>

<H2>{"2. Agree across two views"}</H2>
<Prose>Take a picture and change it twice at random: shift it, darken it, perhaps mirror it. Each changed copy is a <strong>view</strong>, and the changes you allow are the <strong>change list</strong> (papers call them augmentations). The network must give both views of one picture similar features. To do that it has to describe what the two views still share.</Prose>
<Prose>How much is that? Give each fruit three yes-or-no properties: <em>ripe</em> (purple or yellow), <em>kind</em> (long or round) and <em>side</em> (the leaf points right or left). Write yes as +1 and no as −1. Suppose each view, with chance <span className="ssvo-whole"><M>{"q"}</M>,</span> forgets the true ripeness and draws a fresh one by coin toss. Both views keep the truth with chance <span className="ssvo-whole"><M>{"(1-q)^2"}</M>;</span> otherwise they match only by luck. So the correlation between the two views is</Prose>
<Equation>{"(1-q)^2"}</Equation>
<Prose>A mirror works differently. It does not forget the side, it flips it. If each view is mirrored with chance <span className="ssvo-whole"><M>{"f"}</M>,</span> the average of its sign is <M>{"1-2f"}</M> times the truth, and two views have correlation</Prose>
<Equation>{"(1-2f)^2"}</Equation>
<Prose>At <M>{"f=0.5"}</M> that is 0: seeing one view tells you nothing about the leaf in the other. At <M>{"f=1"}</M> it is 1 again, because both views are always mirrored and always agree.</Prose>
<Prose>Now give the features room for only a few numbers. <strong>Which properties does training still reward?</strong> Start with ripeness redrawn half the time and room for two. Then raise the mirror chance and see when side loses its place.</Prose>
<SurviveLab />
<Prose>No control here changes the kind of fruit, so kind always comes first or ties for first. That is the whole reason it survives: not because shape is important, but because nothing on the list touches it. When several properties tie, training has no preference, and what a real network does then depends on its starting weights and on which property is easier to read from pixels.</Prose>
<Prose>The lab ranks single properties, or weighted sums of them. That is a real restriction. A network can also form products such as “ripe and long, or neither”, and with a rare mirror such a product can take a place that the lab would give to side. Read the lab as a guide to what is rewarded, not as a forecast of a trained network.</Prose>
<FlowCheck prompt="Your views are mirrored with chance 0.5, and the task is to tell a left shoe from a right one. Will a longer training help?"><Prose>Not through this demand. Two views share nothing about the side, so no amount of training on them rewards it. Some of it may remain in the features by accident. To be able to count on it, take the mirror off the list.</Prose></FlowCheck>
<H3>{"Two ways to cheat"}</H3>
<Prose><strong>The same answer for everything.</strong> If agreement is all you ask for, a network that gives every picture the same features agrees perfectly, at a cost of 0. SimCLR blocks this by asking more: find the partner among all other views in the batch. With 128 pictures there are two views of each, so 255 candidates, and a network that answers the same for all of them pays <span className="ssvo-whole"><M>{"\\ln 255=5.54"}</M>.</span> <A to="loss-functions-ce-mse-focal-contrastive-triplet" hash="#infonce-finding-the-correct-candidate-is-classification">Loss Functions</A> works through that loss.</Prose>
<Prose><strong>An easy clue.</strong> Two crops of one photograph usually have the same colours. SimCLR’s authors found that a histogram of the colours is enough to tell pictures apart, so a network can find the partner without looking at any shape. Their remedy was to change the colours strongly. Without that, their accuracy on ImageNet with a linear layer drops by 22 points in the comparison made by the authors of BYOL, a teacher method, which itself loses 9.</Prose>
<Prose>So changing colours is good advice for photographs of a thousand kinds of things. Is it good advice for fruit?</Prose>

<H2>{"3. The fruit that lost its colour"}</H2>
<Prose>The networks from the opening are small enough to train on a laptop in about a minute. Each sees 4,000 drawn fruits without labels, and has to find the partner of every view among 255 candidates. There are three change lists:</Prose>
<ul>
<li><strong>plain</strong>: a small shift, a little brighter or darker, a little noise;</li>
<li><strong>mirrored</strong>: the same, and every view is mirrored half the time;</li>
<li><strong>colour turned</strong>: the same as plain, and the colours of every view are turned by a random angle around the colour circle.</li>
</ul>
<Prose>What do we know before any run? The mirror image of a drawn fruit is an equally likely fruit with the leaf on the other side. With a mirror half the time, both have the same set of possible views, so <em>the loss gives no reward for telling the sides apart</em>. The colours were chosen so that the same holds for ripeness: unripe is exactly a third of the circle away from ripe, and a random turn makes the two alike. In the lab this is a redraw chance of 1. This much is true by construction. What a trained network then does is a different question, and only a measurement answers it.</Prose>
<Prose>So take the features, put a linear layer on top, and train that layer with 16 labelled pictures: 8 with the property, 8 without. Each entry is the share of 2,000 other pictures that it gets right, averaged over ten draws of the 16. “Mean colour” is a weak baseline: only the average red, green and blue of each picture. Several numbers in a cell are separate trainings, one per seed.</Prose>
<Table caption="Linear layer with 16 labels. Guessing gives 0.50" headings={['Features', 'Ripe', 'Kind', 'Side']} rows={FEW_ROWS} />
<Prose>Read down the columns.</Prose>
<ul>
<li><strong>Side.</strong> With the mirror on the list, every training ends at guessing with 16 labels. It did not have to be so: the same network <em>untrained</em> scores 0.64 to 0.85.</li>
<li><strong>Ripe.</strong> Turning the colours made ripeness much harder to read. Six of seven trainings are at 0.50 to 0.52. Seed 0 is at 0.88, and that number is not safe, as you will see below the list.</li>
<li><strong>Kind.</strong> The same colour-turned trainings are the best at telling long from round, 0.86 to 0.96, against 0.66 for raw pixels. A likely reason is the easy clue from section 2: with colour useless for finding the partner, shape has to do the work.</li>
</ul>
<Prose>One training, two tasks, opposite verdicts. No change list is good or bad until you say what the features are for.</Prose>
<H3>{"One seed can turn on rounding"}</H3>
<Prose>Why is seed 0 so different? It is no better a network. All trainings in the table used two processor threads. Run seed 0 again with the same program, the same list and the same seed, but with one thread or four, and its 0.88 becomes 0.64 or 0.65. With another number of threads the same additions happen in another order. The last digits differ, and over 1,000 steps the difference grows. The nearest-neighbour score falls in the same way, from 0.98 to 0.79 or 0.80.</Prose>
<Prose>Is seed 0 alone in this? The other six colour trainings, repeated with one thread, stay at 0.50 to 0.52. A mirrored training that was repeated did not change in any score. But a plain one, seed 1, rose from 0.53 to 0.66 on kind. So one seed is one draw, and even that draw can depend on the machine. <strong>The result is the spread over the seeds, never the best of them</strong>, and a conclusion should hold without any single one. These two do. With 16 labels, side is at guessing after every mirrored training, and ripeness is at guessing, or within 0.02 of it, after six of the seven colour trainings, also when they are repeated with one thread. All reruns are in <a href={files + 'recheck.py.stdout.txt'}>the output of the recheck</a>.</Prose>
<H3>{"Is the ripeness gone?"}</H3>
<Prose>Sixteen labels are few. Give the linear layer 1,000, and it can pick up weak traces.</Prose>
<Table caption="Linear layer with 1,000 labels. Guessing gives 0.50" headings={['Features', 'Ripe', 'Kind', 'Side']} rows={MANY_ROWS} />
<Prose>Now every colour-turned network shows some ripeness. Even the lowest, 0.56, is more than five standard errors above guessing. So “the colour was removed” would be false. Training stopped <em>rewarding</em> it, and what was left differed from run to run. The mirrored networks leave less of the side, 0.51 to 0.54, though the two highest are still three standard errors above guessing. The lab describes an ideal in which nothing unrewarded remains. These short trainings of a network with 32 features do not get there. If a property matters to you, or if you must be sure that it is absent, measure it, with more than one test and more than one seed.</Prose>
<Prose>Nor should you conclude that training without labels has paid off here. With 1,000 labels, raw pixels are right almost every time. With 16, the plain training beats raw pixels on kind in three seeds of four, but raw pixels are a weak opponent there. Take the same 4,000 pictures, make them grey, and keep 16 numbers for each by principal components, with no network at all: that reaches 0.81, with its settings chosen on other pictures. Only one of the four plain trainings in the table beats it. All seven colour-turned ones do. The experiment was built to show what a change list does. That such training is worth its cost has to come from studies on real photographs, such as those in sections 5 and 6.</Prose>
<Prose>One more detail. The networks were trained on a <strong>head</strong>, an extra layer whose output has to agree, and the table reads the features <em>before</em> it. For ripeness with 1,000 labels, that is clearly better than reading after the head in four of our seven colour trainings, and the same within 0.01 in the other three. SimCLR’s authors saw a much larger gap on photographs. They added quarter turns of the picture to the change list, so nothing rewarded knowing which way a picture had been turned. Before the head, a small classifier could still tell in 67.6% of cases; after it, in 25.6%, where guessing gives 25%. So use the features before the head, unless validation says otherwise.</Prose>
<Prose>Our turn of the colours is stronger than what people use on photographs. SimCLR’s default moves the hue by at most a fifth of the circle either way, in 80% of the views, and makes 20% of the views grey. A weaker change takes away less of the reward. It does not make the question go away.</Prose>
<FlowCheck prompt="You want one network for two tasks: ripeness and kind. Which change list would you try first, and what would you check?"><Prose>For example a mild change of colour that never carries the ripe colour into the unripe one, together with shifts and light. Then test both properties with few labels, over several seeds, next to raw pixels. You could also keep two sets of features, one trained with colour changes and one without; Xiao and colleagues do something like this in the paper listed under Further learning.</Prose></FlowCheck>
<Prose>This is the training program. The gradient is written out by hand, so nothing is hidden.</Prose>
<Program file="agree.py" />
<Output file="agree.py.stdout.txt">{AGREE_OUTPUT}</Output>
<Prose>The program sets two threads before it loads NumPy; with another number, or on another processor, expect slightly different losses and, for some seeds, different scores. Look at the first step. The untrained network treats most pictures much alike, and its loss is close to the 5.54 of a constant answer. Note also what the last column does <em>not</em> say. The colour training has the higher loss, because its demand is harder, and the better features for kind. A loss compares runs only when the demand is the same.</Prose>
<Prose><a href={files + 'fruit.py'}><code>fruit.py</code></a> draws the pictures and checks that no simple number gives a property away, and <a href={files + 'compare.py'}><code>compare.py</code></a> runs the three tests with scikit-learn. Its <a href={files + 'compare.py.stdout.txt'}>full output</a> has every seed, the nearest-neighbour test and intervals for the differences. <a href={files + 'recheck.py'}><code>recheck.py</code></a> holds the reruns and the simple baseline, both made after the main test. The <a href={files + 'test-plan.md'}>test plan</a> was fixed before the test pictures were drawn. A fourth training, which hid three quarters of the picture, was tried with three seeds while planning, on other pictures. Its error, roughly 0.021, was hardly below the roughly 0.0235 of always answering with the average picture, and its nearest neighbours told kind and side worse than those of the untrained network. It had not learned its own task at this size. It is left out, and it is no evidence against that family, which comes next.</Prose>

<H2>{"4. Three other demands"}</H2>
<H3>{"Predict what is hidden"}</H3>
<Prose>Cover most of a picture and ask for the missing pixels. The target is fixed by the picture, so there is no need for a second view. What does the network learn from a part it cannot work out? Suppose the leaf is hidden, and nothing else in the picture says which way it points. The error is the squared difference between guess and truth, averaged.</Prose>
<AverageFigure />
<Prose>Call left 0 and right 1. Always guessing left is right half the time and off by 1 the other half: error 0.5. Guessing the average, 0.5, is off by 0.5 every time: error 0.25. So the best answer to a coin toss is a faint leaf on both sides, a picture that never occurs. Squared error on pixels rewards the predictable part and blurs the rest. It also counts pixels, so a large plain background weighs more than a small leaf.</Prose>
<Prose>There is a cheap way through here as well: copy the neighbouring pixels. If only a few small blocks are hidden, that works. MAE therefore hides 75% of the blocks, so that neighbours are mostly missing. <A to="convnext-modern-cnn-designs" hash="#5-learn-from-missing-pixels-without-giving-away-the-answer">ConvNeXt & Modern CNN Designs</A> shows what may and may not be visible to the network.</Prose>
<Prose>Is a change list needed at all? For MAE, hardly, <em>if you tune everything</em>. In its paper, random crops gave 84.9% on ImageNet after full tuning, and no changes at all gave 84.0%: a loss of 0.9 points. But with a linear layer on frozen features the same step went from 73.5% to 65.7%, a loss of 7.8. Colour changes on top of the crops helped neither test (84.3% and 71.9%). So this family does without colour changes. It does not do without crops if you want to use the features as they are.</Prose>
<H3>{"Match a teacher"}</H3>
<Prose>Pixels are a hard target for things that do not matter, such as the exact texture of a leaf. The third family replaces them with the output of another network. In DINO that teacher is a slowly moving average of the student itself, and it sorts every picture into groups that nobody has named. The teacher may see the whole picture while the student sees a small crop. <A to={VIT} hash="#6-dino-and-dinov2-learn-features-before-assigning-task-labels">Vision Transformers</A> traces one such step with numbers.</Prose>
<Prose>But who checks the teacher? Look at three fruits and two groups. The bars are the teacher’s answers; the cost is what a student pays, by cross-entropy, for matching them exactly.</Prose>
<CollapseFigure />
<Prose>The useful teacher separates the long fruit from the round ones, and a perfect student pays 0.325. The certain teacher puts every picture into group 1, and its student pays nothing. <em>The lowest loss belongs to the useless model.</em> This is the <strong>certain collapse</strong>. In the <strong>even collapse</strong> every picture gets the same flat answer, and again nothing is learned.</Prose>
<Prose>DINO works against both. <strong>Centring</strong> subtracts the teacher’s average scores. If all pictures have the same scores, nothing is left after the subtraction, and the certain answer turns into an even one. A student that still answers with scores (4, 0) now pays 2.02. <strong>Sharpening</strong> pushes the teacher’s answers away from even ones. Each step alone pushes the model towards the other collapse. According to the paper the two together are enough when the teacher moves slowly, and in the same setup without that slow average training failed. A falling loss tells you none of this, so watch the spread of the features too.</Prose>
<H3>{"Match a caption"}</H3>
<Prose>In the fourth family a second network reads the text that came with a picture, and the picture must find its own text among all texts in the batch. What the caption says is rewarded. What it leaves out is not. Suppose two fruits in one batch, one ripe and one unripe, both come with the words “a plum”. The two texts are identical, so the best either picture can do is to split its answer evenly between them. Each then pays at least <span className="ssvo-whole"><M>{"\\ln 2=0.693"}</M>,</span> however well the network sees colour. Nothing in this batch rewards noticing it.</Prose>
<Prose>Captions bring their own easy clue: words printed <em>in</em> the picture. A network that reads “plum” on a sticker can match the text without looking at the fruit. <A to="clip-language-supervised-visual-learning">CLIP & Language-Supervised Visual Learning</A> covers this and the use of captions as classifiers.</Prose>
<H3>{"The cheats side by side"}</H3>
<Table caption="What a useless answer costs in each family, and what stands in its way" headings={['Demand', 'Useless answer', 'What it costs', 'What blocks it']} rows={[
  ['Two views agree', 'the same features for every picture', '0 if only agreement counts; ln(number of candidates) if the partner must be found', 'other pictures as candidates. Some methods instead demand that features vary, or use a slow teacher'],
  ['Hidden parts', 'the average pixel, or a copy of the neighbours', 'the spread of the pixels; less for a copy. Never 0', 'fixed pixels as the target, and most of the picture hidden'],
  ['A teacher', 'the same certain answer for every picture', '0', 'centring and sharpening together, with a slowly moving teacher'],
  ['A caption', 'the same features for every picture', 'ln(number of captions in the batch)', 'the other captions. Identical captions still cannot be told apart'],
]} />
<Prose>This program prints every number of sections 2 and 4.</Prose>
<Program file="by_hand.py" />
<Output file="by_hand.py.stdout.txt">{`1. What two views still share
   redrawn with chance    0: (1 - q)^2  = 1.0000   simulated +1.0000
   redrawn with chance 0.25: (1 - q)^2  = 0.5625   simulated +0.5639
   redrawn with chance  0.5: (1 - q)^2  = 0.2500   simulated +0.2503
   redrawn with chance    1: (1 - q)^2  = 0.0000   simulated -0.0012
   mirrored with chance 0.1: (1 - 2f)^2 = 0.6400   simulated +0.6402
   mirrored with chance 0.5: (1 - 2f)^2 = 0.0000   simulated +0.0009
   mirrored with chance 0.9: (1 - 2f)^2 = 0.6400   simulated +0.6396
   mirrored with chance   1: (1 - 2f)^2 = 1.0000   simulated +1.0000

2. The same answer for every picture
   squared difference of two equal answers: 0
   find the partner among 255 candidates that all look alike: ln 255 = 5.54

3. A hidden leaf: 0 is left, 1 is right, equally likely
   guess   0: mean squared error 0.50
   guess 0.5: mean squared error 0.25
   guess   1: mean squared error 0.50

4. Matching a teacher that sorts pictures into two groups
   useful:  teacher (0.9, 0.1), student the same:       cost 0.325
   certain: teacher (1, 0) for every picture, matched:  cost 0.000
   centred: teacher becomes (0.5, 0.5), and a student with scores (4, 0) answers (0.982, 0.018): cost 2.02
   even:    teacher (0.5, 0.5), student the same:       cost 0.693

5. Two pictures with the same caption in one batch
   the best a picture can do is to share its answer between both captions: ln 2 = 0.693`}</Output>

<H2>{"5. Choose for a real task"}</H2>
<Prose>You will rarely train such a model yourself. You will pick one. Start with the task, and ask the question from section 1 backwards: which demand has a reason to keep what I need?</Prose>
<Table caption="A first choice, and what should change your mind" headings={['The task needs', 'Start with', 'Because', 'What would change this advice']} rows={[
  ['Everyday classes, some labels', 'a supervised model, or any strong general model', 'its classes already resemble yours', 'classes that differ in something its labels never mention'],
  ['Finding similar pictures, few labels', 'a teacher model or a view model', 'neighbours in its features can be useful without training', 'a change list that scrambles what “similar” means to you'],
  ['Parts, outlines, matching points', 'a teacher model that was also trained on hidden patches', 'single patches had to say something about their own place', 'parts smaller than a patch'],
  ['Search or classes in words', 'a caption model', 'it is the only one of the four with a text side', 'details that captions leave out, or a language it hardly saw'],
  ['An unusual camera, many own pictures, few labels', 'an existing model first; then continue its training on your pictures, for example by hiding parts', 'hiding parts needs no colour changes, which may not suit your camera', 'a frozen model that is already good enough. With few labels you will hardly tune, and frozen MAE features lost much without crops'],
  ['Any of these, with many labels', 'any of them, fully tuned', 'tuning can bring back what is hard to read', 'time, memory, or rare classes that tuning forgets'],
]} />
<Prose>Do not skip the plain option. <em>Battle of the Backbones</em>, a large comparison from 2023, reports in its abstract that convolutional networks trained <em>with</em> labels on large collections still did best on most tasks. It adds that self-supervised models were highly competitive when architecture and data were similar. That is an argument for testing both. It is not an argument for either.</Prose>
<Prose>A sensible order of work: (1) a weak baseline such as raw pixels or mean colour; (2) an existing model, frozen, with a linear layer; (3) the same model, tuned; (4) only then training without labels on your own pictures. Stop as soon as the result is good enough. <A to={TRANSFER} hash="#2-choose-what-the-target-task-may-change">Transfer Learning</A> covers steps 2 and 3.</Prose>
<Table caption="Some models you can start from. Licences as stated by their makers, read on 23 and 24 December 2026" headings={['Model', 'Demand', 'Licence of the released files', 'Note']} rows={[
  ['SimCLR v1, v2', 'views', 'Apache 2.0', 'the repository was archived in July 2024'],
  ['MAE', 'hidden parts', 'CC BY-NC 4.0 for the project: no commercial use', 'archived in August 2025; no separate line about the weights'],
  ['DINOv2', 'teacher and hidden patches', 'Apache 2.0', 'two medical and cell models in the same repository differ: the weights of XRay-DINO and Cell-DINO are for noncommercial research, and the code of Cell-DINO is CC BY-NC'],
  ['DINOv3', 'teacher and hidden patches', 'its own “DINOv3 License”, in two texts', 'see below the table'],
  ['CLIP ViT-B/32', 'caption', 'the repository has an MIT licence and does not say whether it covers the weights', 'the model card calls any deployed use out of scope'],
  ['SigLIP 2', 'caption, with added demands', 'Apache 2.0', ''],
  ['Perception Encoder', 'caption', 'Apache 2.0', 'its authors report useful features in middle layers'],
  ['EUPE (2026)', 'trained to match several other encoders', 'FAIR Noncommercial Research License', 'the README shortens the name to “FAIR Research License”; the licence file has the full one'],
].map(row => row.map(cell => cell || '—'))} />
<Prose>DINOv3 shows why you read the text yourself. <a href="https://ai.meta.com/resources/models-and-libraries/dinov3-license/">Meta’s licence page</a> is dated 14 August 2025 and asks you to display “Built with DINOv3” when you pass the model on. The <a href="https://github.com/facebookresearch/dinov3/blob/main/LICENSE.md">licence file in the repository</a> is dated 19 August 2025. It does not contain that line. Both ask you to acknowledge the use in publications. Read and keep the one that comes with the weights you download. None of this is legal advice, and a licence for weights says nothing about the rights in the training pictures.</Prose>

<H2>{"6. Compare fairly"}</H2>
<Prose>You have three candidates and one task. Which is best? That depends on what you let each model do before you score it.</Prose>
<Table caption="Five tests of the same features" headings={['Test', 'What may be trained', 'A high score means', 'Watch out for']} rows={[
  ['Nearest neighbours', 'nothing', 'similar pictures already lie together', 'how the features are scaled'],
  ['Linear layer on frozen features', 'one weighted sum per class', 'the property can be read off directly', 'the strength of the penalty, and scaling again'],
  ['Few labels', 'the same, with a handful of labels', 'the property stands out from everything else', 'luck in which pictures are labelled: repeat the draw'],
  ['Full tuning', 'everything', 'the model is a good starting point', 'different effort for different models'],
  ['Dense tasks', 'a small layer for every patch', 'single patches describe their own place', 'the size of the patches'],
]} />
<Prose>These are different questions, so they can have different winners. Both pairs below were published by one group each, with the same models in both tests. A line that falls means that a model lost its lead. Height shows only the order within a test.</Prose>
<ReversalFigure />
<Prose>In the first pair, from the MAE paper, both models are ViT-L. With a linear layer the view model MoCo v3 leads. Once everything is tuned, MAE leads. Its features held the information, but not in a form that one weighted sum could read. In the second pair, from the DINO paper, both are ViT-S, and the order changes between a linear layer and nearest neighbours.</Prose>
<Prose>Do not conclude that rankings are random. A study of 26 self-supervised models found that their order by nearest neighbours and by a linear layer is almost the same on ImageNet, with a rank correlation of 0.99, when features are normalised. Reversals happen between models that are close.</Prose>
<Prose>“When features are normalised” matters. The same study lists MAE (ViT-B) at 26.6% with nearest neighbours on raw features. After shifting and scaling each feature to mean 0 and spread 1, the same model scores 47.7%. A comparison that normalises one model and not the other measures the normalisation. In section 3, nearest neighbours used features scaled to length 1, and both linear tests used features shifted and scaled by the labelled rows, for every model alike.</Prose>
<H3>{"Rules for your own comparison"}</H3>
<ul>
<li><strong>Same effort for each model.</strong> Same labels, same number of settings tried, each at the picture size it was made for.</li>
<li><strong>Choose on validation pictures.</strong> The layer, the head, the scaling and the penalty are all settings. In the DINOv3 report, results for classification and dense tasks rise smoothly towards the last layer, while depth, tracking and matching in 3D are best somewhat earlier. The authors still call the last layer a good default, because the gain is small.</li>
<li><strong>Weak baselines in the same table.</strong> Raw pixels, and the same network untrained. Section 3 shows how much they can take away from a result.</li>
<li><strong>Look for your test pictures in the training collection.</strong> A model trained on billions of web pictures may have seen a public benchmark. The authors of DINOv2 removed near-copies of the test and validation pictures of the benchmarks they used. Many collections cannot be searched at all. Then prefer pictures taken after the model was released, and say so. <A to="data-curation-deduplication-minhash-bloom-filters">Data Curation & Deduplication</A> shows how to find near-copies.</li>
<li><strong>Same pictures for all, and an interval on the difference.</strong> Report every training seed if you trained anything.</li>
</ul>
<FlowCheck prompt="Model A wins with a linear layer, model B when fully tuned. You have 60 labels and no graphics card. Which result matters to you?"><Prose>The linear layer comes closer, and a test with few labels closer still. Full tuning is a result about a budget that you do not have. Run the test that resembles your use.</Prose></FlowCheck>

<H2>{"7. Whose pictures?"}</H2>
<Prose>“No labels” sounds like “no human decisions”. But someone chose the sources, the filters, the change list and the captions. And someone is in the pictures.</Prose>
<Prose><strong>Consent.</strong> A public picture is not the same as a picture whose owner agreed to its use. The DINOv3 report says that its 1,689 million pictures were selected from about 17 billion taken from public posts on Instagram, after the platform’s own content moderation. The part of the report that describes the data does not say whether the people were asked. The DINOv2 report says that faces were blurred. For your own collection, write down the source, the permission and how a person can have a picture removed. <A to="pretraining-corpus-provenance-rights-dataset-governance">Pretraining Corpus Provenance, Rights & Dataset Governance</A> goes further.</Prose>
<Prose><strong>Bias without labels.</strong> A 2021 study by Steed and Caliskan tested models trained without labels on ImageNet and found that they had picked up racial, gender and intersectional biases, matching eight that are documented in people. No label had put them there. The way people are portrayed on the web was enough.</Prose>
<Prose><strong>Uneven quality.</strong> The DINOv3 report also gives a score by household income for pictures from around the world: 69.6 for low incomes and 90.9 for high ones, out of 100. An unlabelled collection has no groups that you could count, so the gap becomes visible only if you test your task for each group. A frozen model hands its gaps on to everything built on top of it.</Prose>
<Prose><strong>Do you need people at all?</strong> The PASS collection (2021) contains no pictures of people. Its authors report that models trained on it transferred about as well as models trained on ImageNet, even to finding human poses. If your task is about fruit or concrete, leave people out.</Prose>
<Prose>Before you ship, you should be able to finish these sentences. The task needs these properties: … The model’s demand gives it a reason to keep them because … We measured them with … , next to these weak baselines: … Our test pictures are not in its training collection, or we do not know. Its licence allows our use. It works worst for …</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"8. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. A list for road signs — core"}</H3>
<Prose>A view model is to be trained on pictures of road signs. Each view is mirrored with chance 0.12, turned by half a circle with chance 0.32, and has its colours replaced by random ones with chance 0.37. Treat four properties as yes-or-no with equal shares: an arrow points left or right; an arrow points up or down; the rim is red or blue; the sign is round or square. Compute the correlation between two views for each. Which one would you worry about first, and what would you change?</Prose>
<details><summary>Hint</summary><Prose>What does a half turn do to an arrow that points left? If two independent flips can happen, multiply their factors before squaring.</Prose></details>
<details><summary>Solution</summary><Prose>A half turn flips left and right as well as up and down, while a mirror flips only left and right. Left or right: (1 − 0.24)(1 − 0.64) = 0.76 × 0.36 = 0.2736, squared 0.075. Up or down: 0.36² = 0.130. Rim: (1 − 0.37)² = 0.63² = 0.397. Round or square: 1. The arrows come first. On a road, a sign that points left and one that points right give different orders, and signs do not hang upside down, so take out both the half turn and the mirror. Both arrow correlations then become 1. The rim depends on the country: where red means “forbidden” and blue “required”, use mild changes of colour instead of random ones. These numbers say what is rewarded. Whether the trained features show the arrow has to be measured.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Repair a borrowed list — core"}</H3>
<Prose>A team wants features for chest X-rays. They copied a change list made for holiday photographs: mirror half the time, crops down to 8% of the picture, strong changes of colour. X-ray films often carry a small letter that marks the patient’s left or right. The team’s only task is to sort films in an archive by the way they were taken and to find films that were stored the wrong way round. Rewrite the list, give a reason for each change, and say what you would measure to show that the repair worked.</Prose>
<details><summary>Hint</summary><Prose>For each change ask: could a person still do the task from one view? Then ask what kind of clue the letter is.</Prose></details>
<details><summary>Solution</summary><Prose>Take out the mirror: a film stored the wrong way round looks like a mirrored film, so this change scrambles the very thing that is asked for. Use larger crops, for example at least half of the picture, because the task concerns the whole film. Replace changes of colour, which mean nothing for grey pictures, by small changes of brightness and contrast like those between machines. Small shifts and turns of a few degrees are fine. The letter is an honest clue if it is correct, but the model may read only the letter. To test the repair, compare four things on films of patients who are in no training set: features from the old list, from the new list, from an untrained network, and raw pixels, with the same linear layer and the same labels. Then cover the letter and score again. If the score falls to guessing, the features show the letter and not the body. Another valid answer keeps the borrowed model and tunes it, if there are enough labels; it needs the same comparison. None of this says anything about finding a disease.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Choose and defend — main task"}</H3>
<Prose>Pick a starting model for each, name its demand, one risk, and the first experiment you would run. (a) A museum wants to search 300,000 scans of dried plants by typing phrases in two languages. (b) A city wants to outline cracks in photographs of concrete; it has 90 outlined pictures, and the result will be used by a paid contractor. (c) A nature group turned 200 labelled bird calls into pictures (time across, pitch upwards) and wants to sort six species on a laptop.</Prose>
<details><summary>Hint</summary><Prose>For each: what must the features keep, which demand asks for it, and which row of the licence table rules something out?</Prose></details>
<details><summary>Solution</summary><Prose>Several answers are good. Judge yours by these points. (a) Only a caption model has a text side. The licence table matters here: CLIP’s own card calls any deployed use out of scope, and a museum search is a deployed use. SigLIP 2 or Perception Encoder, both Apache 2.0, are ways round that; look in their cards for the second language. Risk: few captions name plant parts, and the second language may be weak. First experiment: 50 phrases per language with known right scans, against a search in the museum’s existing catalogue text. A teacher model for “more like this” is a good addition, not a replacement. (b) Cracks are thin, so patches matter: a teacher model with hidden patches, frozen, with a small layer for every patch, against a segmentation network trained with labels. Risk: a crack narrower than a patch. The use is commercial, so MAE’s CC BY-NC and the noncommercial research licences are out. (c) Up and down is pitch here, and left to right is time, so any model whose change list flips or stretches pictures is under suspicion, and colour may be only a way of printing loudness. Start with a frozen model and a linear layer, next to simple measurements such as the mean pitch, and split by recording place. A model trained on sound may beat all four families; naming that is a full answer.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Find the unfair steps — main task"}</H3>
<Prose>A report compares three models for sorting tiles from a factory line and recommends model B:</Prose>
<CodeBlock kind="output" language="text" filename="tiles-report.txt">{`model A: 0.71
  frozen, last layer, nearest neighbours, features as they come
model B: 0.83
  frozen, layer 9 of 12 (the best of 12 on the test tiles),
  linear layer, each feature shifted and scaled
model C: 0.50
  ours, trained without labels on 40,000 tiles for 50 passes,
  loss 5.1 -> 0.02, spread of each feature over tiles 0.0004,
  last layer, linear layer
Two kinds of tile, equally common. 400 test tiles, all from one day.`}</CodeBlock>
<Prose>List what is unfair between A and B. Then explain what happened to C. Why did nobody notice while it was training, and is C evidence against learning without labels?</Prose>
<details><summary>Hint</summary><Prose>Count how many things differ between the first two rows. For C, read the loss and the spread together, then the score.</Prose></details>
<details><summary>Solution</summary><Prose>Three things differ between A and B besides the model: the test (nearest neighbours or a linear layer), the scaling, and the choice of layer. The layer was also chosen on the test tiles, so 0.83 is the best of twelve looks. Give both models the same tests, the same scaling and the same choice of layers on validation tiles, then score once on fresh ones, from more than one day. There is no weak baseline and no interval either. For C, the features hardly differ from tile to tile and the score equals guessing. The model has collapsed: it gives the same answer for everything. Its loss can still approach 0 if the demand is only to agree, or if a teacher collapses with it, and a falling loss looks like progress. Logging the spread of the features would have shown it early. C shows that this run failed. It says nothing about the method until the collapse is prevented and the run repeated.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://visionbook.mit.edu/representation_learning.html">Torralba, Isola and Freeman, Foundations of Computer Vision: Representation Learning</a>, free online. It has an experiment with drawn shapes like ours, trained twice. With crops as the only change the features sort by colour. With random shifts of hue, brightness and saturation as well, they sort by shape.</li>
<li><a href="https://arxiv.org/abs/2304.12210">Balestriero and colleagues, A Cookbook of Self-Supervised Learning</a> (2023). Families, training recipes and evaluation in one place.</li>
<li><a href="https://arxiv.org/abs/2008.05659">Xiao and colleagues, What Should Not Be Contrastive in Contrastive Learning</a>. How to keep a property and still learn from changes to it.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/2002.05709">Chen and colleagues (2020), SimCLR</a>: views, the colour clue (section 3.1), what the head loses when quarter turns are on the list (Table 3), and the strength of the colour changes (appendix A).</li>
<li><a href="https://arxiv.org/abs/2006.07733">Grill and colleagues (2020), BYOL</a>: accuracy lost without changes of colour, section 2.</li>
<li><a href="https://arxiv.org/abs/2111.06377">He and colleagues (2021), MAE</a>: hiding 75%, changes (Table 1), linear layer and full tuning (Table 3), sections 4 and 6.</li>
<li><a href="https://arxiv.org/abs/2104.14294">Caron and colleagues (2021), DINO</a>: centring, sharpening and the slow teacher, section 4; linear layer and nearest neighbours (Table 2), section 6.</li>
<li><a href="https://arxiv.org/abs/2304.07193">Oquab and colleagues (2023), DINOv2</a>, and <a href="https://arxiv.org/abs/2508.10104">DINOv3 (August 2025)</a>: collections, layers and accuracy by income, sections 6 and 7.</li>
<li><a href="https://arxiv.org/abs/2103.00020">Radford and colleagues (2021), CLIP</a>: matching captions.</li>
<li><a href="https://arxiv.org/abs/2407.12210">Marks and colleagues (2024)</a>: 26 self-supervised models in several tests, and the effect of normalisation, section 6.</li>
<li><a href="https://arxiv.org/abs/2310.19909">Goldblum and colleagues (2023), Battle of the Backbones</a>: supervised models beside self-supervised ones, section 5.</li>
<li><a href="https://arxiv.org/abs/2010.15052">Steed and Caliskan (2021)</a> and <a href="https://arxiv.org/abs/2109.13228">Asano and colleagues (2021), PASS</a>: bias without labels, and pictures without people, section 7.</li>
<li>Licences: <a href="https://github.com/google-research/simclr">SimCLR</a>, <a href="https://github.com/facebookresearch/mae">MAE</a>, <a href="https://github.com/facebookresearch/dinov2">DINOv2</a>, <a href="https://github.com/facebookresearch/dinov3">DINOv3</a>, <a href="https://github.com/openai/CLIP">CLIP</a> and its <a href="https://huggingface.co/openai/clip-vit-base-patch32">model card</a>, <a href="https://huggingface.co/google/siglip2-base-patch16-224">SigLIP 2</a>, <a href="https://github.com/facebookresearch/perception_models">Perception Encoder</a>, <a href="https://github.com/facebookresearch/EUPE">EUPE</a>.</li>
<li>The fruit pictures are drawn by <code>fruit.py</code>. <a href={files + 'data-provenance.md'}>About the data</a>, and the <a href={files + 'test-plan.md'}>plan for the test pictures</a>. How to run everything: <a href={files + 'README.md'}>the guide to the programs</a>. Every single answer: <a href={files + 'answers.npz'}>answers.npz</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now take any model that was trained without labels and ask what it had to get right; read a change list and say which properties it stops rewarding; recognise a collapse behind a low loss; choose a starting model by task, data and licence; and compare candidates with the same effort, next to weak baselines.</Prose>
<Prose>Related lessons: <A to="clip-language-supervised-visual-learning">CLIP</A> for captions in full, <A to={VIT}>Vision Transformers</A> for the arithmetic of a teacher, <A to={TRANSFER}>Transfer Learning</A> for tuning, <A to="image-classification">Image Classification</A> for splits and shortcuts, <A to="semantic-instance-panoptic-segmentation">Semantic, Instance & Panoptic Segmentation</A> for tasks that need every pixel, and <A to="representation-autoencoders-rae-for-diffusion-latents" hash="#2-encoders-that-learn-without-labels">Representation Autoencoders</A> for a use of such features in making pictures.</Prose>
<Prose>Planned lessons take up the other families in full: <A to="contrastive-learning-simclr-moco-infonce-loss">Contrastive Learning</A> (planned), <A to="masked-autoencoders-mae-beit-data2vec">Masked Autoencoders</A> (planned) and <A to="self-distillation-byol-dino-dinov2">Self-Distillation</A> (planned).</Prose>
</section>
</div> };
