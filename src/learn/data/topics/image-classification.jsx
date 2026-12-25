import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { AnswersFigure, ChangedFigure, ChangesFigure, CornersFigure, DoubtFigure, GalleryFigure, HalfTurnFigure, HandleFigure, LadderFigure, OpeningFigure, SeesFigure, ShapesFigure, SplitFigure, StampFigure } from '../../components/lesson-labs/image-classification-reading-flow/IcFigures.jsx';
import { CropLab, SplitLab, SwapLab } from '../../components/lesson-labs/image-classification-reading-flow/IcLabs.jsx';
import { Table } from '../../components/lesson-labs/image-classification-reading-flow/IcShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/image-classification/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-what-a-label-claims", "1. What a label claims"], ["2-split-by-source-not-by-picture", "2. Split by source, not by picture"], ["3-start-with-models-that-see-little", "3. Start with models that see little"], ["4-a-small-network", "4. A small network"], ["5-augmentation-is-a-claim-about-labels", "5. Augmentation is a claim about labels"], ["6-features-learned-on-other-pictures", "6. Features learned on other pictures"], ["7-training-decisions-in-order-of-value", "7. Training decisions, in order of value"], ["8-look-at-the-wrong-pictures", "8. Look at the wrong pictures"], ["9-confidence-and-pictures-that-changed", "9. Confidence, and pictures that changed"], ["10-right-for-the-wrong-reason", "10. Right for the wrong reason"], ["11-when-the-answer-key-is-wrong", "11. When the answer key is wrong"], ["12-a-report-you-can-defend", "12. A report you can defend"], ["13-practice", "13. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Image Classification', readTime: '~75 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="imgc-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Pictures as arrays and the edge coordinates of Digital Images, Sampling, Color & Geometric Transforms; what a convolution layer does, as in Convolution, Pooling & Receptive Fields; training, validation and test sets, as in ML Problem Formulation, Baselines & Data Leakage; and softmax with cross-entropy, as in Linear & Logistic Regression.">Build a picture classifier step by step, and learn what must be true before its score says anything about the next picture.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 6, section 8 and the start of section 10, up to and including its lab. Use the labs in sections 2 and 5 as well. Section 7 is a table to come back to. The programs are short and can be run in the order they appear.</Prose>
<Prose>A small program looks at pictures of tableware and names what it sees: mug, tumbler, bowl, jug or bottle. Tested on pictures it was not trained on, it is right every single time. Tested a second time, with pictures from the same collection, it does no better than guessing. Nobody touched the program or the pictures. Only the choice of <em>which</em> pictures to hold back was different.</Prose>
<OpeningFigure />
<Prose>These pictures are generated: a program draws the objects and sets them on real photographs of brick, grass and gravel. That makes them simpler than a kitchen, but it gives us something no photo collection has. We know how every picture was made, so a suspected cause can be tested. Wherever a result could depend on how the pictures were made, the page says so, and real handwriting and published studies on real photographs stand beside it.</Prose>
<Prose>Look at the last picture of the mug. Is it a mug?</Prose>

<H2>{"1. What a label claims"}</H2>
<Prose>The <em>object</em> is a mug, because it has a handle. But the handle is behind the body, and nothing in this picture shows it. The label “mug” is true of the thing and cannot be read from the picture. A person who sees only this picture has to guess between mug and tumbler, and so does any model.</Prose>
<Prose>So a label is a claim, and you should know what kind. Does it describe the object, or what is visible? Is it about the whole picture or the largest thing in it? Whoever labels needs the answer in writing. <a href={topic('data-annotation-labeling', '#1-define-the-decision-before-choosing-a-labeling-tool')}>Data Annotation & Labeling</a> shows how to write it. Here the label names the object, visible handle or not, and that sets a ceiling: with every handle hidden, nobody could beat a coin toss between those two kinds.</Prose>
<Prose>The second decision is the shape of the answer. <strong>Image classification</strong> gives the whole picture one name out of <M>{"K"}</M> kinds, called <strong>classes</strong>. Here <M>{"K=5"}</M>. A model produces one score per class, <M>{"z_1,\\dots,z_K"}</M>, and softmax turns the scores into shares that add up to 1:</Prose>
<Equation>{"p_k=\\frac{e^{z_k}}{e^{z_1}+\\dots+e^{z_K}}"}</Equation>
<Prose>The answer <M>{"\\hat y"}</M> is the class with the largest share. This fits when exactly one name is true. In the picture below, two are.</Prose>
<AnswersFigure />
<Prose>The scores are the same on both sides: 2.0, −1.5, 1.6, −2.5 and −3.0, chosen by hand for this drawing. On one side mug and bowl have to split a total of 1, so 0.58 does not mean “probably a mug, probably no bowl”. On the other side every class gets its own yes-or-no question, <M>{"1/(1+e^{-z_k})"}</M>, and both can be likely. That is <strong>multi-label</strong> classification. It has its own losses and thresholds, which <a href={topic('multi-label-multi-output-learning', '#4-build-one-binary-head-for-each-output')}>Multi-Label & Multi-Output Learning</a> covers. Use it whenever two names can be true at once.</Prose>
<Prose>One more thing follows from the total of 1. Show the first kind of model an empty table, and the five shares still add up to 1. There is no way to say “none of these” unless you add such a class, with pictures for it, or measure how the model behaves on pictures that fit no class.</Prose>
<Prose>Real collections blur these lines too. When researchers labelled the validation pictures of ImageNet again, about 29% of them turned out to show several objects or to fit several names, although each had been given a single label.</Prose>
<FlowCheck prompt="A shop wants to tag photographs with “red”, “dress” and “on sale”. One name out of K, or yes or no for each?"><Prose>Yes or no for each. All three can be true of one photograph, and so can none.</Prose></FlowCheck>
<Prose>Now that we know what is claimed, we can test it on pictures the model has not seen. Which pictures are those?</Prose>

<H2>{"2. Split by source, not by picture"}</H2>
<Prose>The collection has 200 training objects, 40 of each kind, and eight pictures of each object. The usual advice is to shuffle and hold back a quarter. But the eight pictures of one mug were taken together: same mug, same surface, same light. Shuffle the pictures, and nearly every held-out picture has brothers in the training set.</Prose>
<SplitFigure />
<Prose>To see what this does, take a very simple model. For each held-out picture, find the training picture with the most similar colours and copy its name. (“Colours” means a histogram: the share of pixels in each of 216 colour boxes, with no record of where they are.) <strong>How does the way of splitting change the score?</strong> Compare the two pictures at the top, then hold out objects instead of pictures. The lab has 40 objects and holds out each quarter in turn, so every picture gets one answer.</Prose>
<SplitLab />
<Prose>Split by picture, the model finds the <em>same mug</em> again. It has learned to recognise 40 objects by their glaze and says nothing about mugs in general. Split by object, the closest match in colour is always some other thing, and about one name in six is right, 0.155 to 0.175. That is no better than guessing, which gives 0.20 on average; with only 40 objects, chance alone moves such a score by several hundredths. With one picture of each object there are no brothers left to find, and the two ways of splitting are the same.</Prose>
<Prose>The full collection shows the same with four models:</Prose>
<Program file="split.py" />
<Output file="split.py output">{`share of held-out pictures named correctly, three random splits; five kinds, so guessing gives 0.20
model                                      split by picture     split by object
colour histogram, nearest neighbour        1.00 1.00 1.00       0.20 0.17 0.26
colour histogram, logistic regression      0.75 0.77 0.76       0.33 0.18 0.20
16 x 16 pixels, nearest neighbour          0.97 0.97 0.95       0.38 0.34 0.41
16 x 16 pixels, logistic regression        0.58 0.59 0.56       0.35 0.45 0.39

how often the nearest training picture in colour shows the very same object (first split)
  split by picture  1.00
  split by object   0.00`}</Output>
<Prose>All four models look far better when the split is by picture, and their <em>order</em> changes. By picture the colour histogram is perfect and the coarse pixels come second. By object the histogram drops to guessing, and the pixels are the better of the two. So a bad split does not just add a few points to every score. It can make you pick the wrong model.</Prose>
<Prose>The size of this fall is built in. All pictures of one object share its glaze and the colour of its surface, so a match by colour is almost certain, and the glaze was drawn without looking at the kind. What carries over to other data is the mechanism, not the 0.8. <strong>Decide what a new picture will <em>not</em> share with the training pictures</strong>, and keep everything that shares it on one side. Call that the <strong>source</strong>:</Prose>
<Table caption="The source to split by depends on where the next picture will come from." headings={['The pictures', 'Keep together', 'Because the next picture will come from']} rows={[
  ['several photographs of each object', 'the object', 'another object'],
  ['frames of a video, or a burst', 'the video or the burst', 'another recording'],
  ['scans of patients', 'the patient, and for a wider claim the hospital', 'another patient, perhaps elsewhere'],
  ['a fixed camera in a forest', 'the camera’s place', 'another place'],
  ['pictures collected from the web', 'copies and near-copies of one picture', 'a page you have not collected'],
  ['crops or changed versions of one picture', 'the picture they came from', 'another picture'],
]} />
<Prose>Splitting by source needs one more column in your table of pictures, and it must be written down while collecting. Afterwards, search for near-copies across the line anyway. When Barz and Denzler did this for CIFAR-10 and CIFAR-100, two much-used sets of small photographs, 3.3% and 10% of the test pictures had a near-copy in the training set. With those replaced by other pictures, the average error rose by 0.41 and 2.73 points. The order of the models hardly changed, but the scores did.</Prose>
<H3>{"Real handwriting, by writer"}</H3>
<Prose>The pictures above were generated to make the point, so here is a real case. The UCI collection of handwritten digits has 3,823 digits from 30 people and 1,797 from 13 <em>other</em> people. The sensible claim is about people the model has not met. Hold out digits from the first file and you test on people it has.</Prose>
<Prose>Trained on 3,000 digits, logistic regression reads 96.4% to 96.8% of the other digits in the first file, and 94.6% to 94.9% of those by new writers. That is about two points lost, in all five draws. For the nearest neighbour, 97.7% to 99.1% becomes 97.7% to 98.1%, a smaller gap whose ranges touch. The direction is the same as with the mugs, and the size is nothing like it. The two files may differ in more than their writers. (The program is in section 5. The file does not say who wrote which digit, so a split by writer inside it is not possible.)</Prose>
<Prose>The set has three parts, and each has one job. The model learns from the <strong>training</strong> pictures. You make choices with the <strong>validation</strong> pictures. The <strong>test</strong> pictures are opened once, after all choices are made. Validation has to resemble the test, or it will prefer the wrong model. Here every set has its own objects <em>and</em> its own third of each surface photograph:</Prose>
<Program file="shelf.py" />
<Output file="shelf.py output">{`train-A     1600 pictures of 200 objects, 40 of each kind, 8 pictures of each;  shape (64, 64, 3)
train-B     1600 pictures of 200 objects, 40 of each kind, 8 pictures of each;  shape (64, 64, 3)
validation  800 pictures of 200 objects, 40 of each kind, 4 pictures of each;  shape (64, 64, 3)`}</Output>
<Prose>The test set, 60 objects of each kind with four pictures each, was drawn only when every choice in this lesson had been written down in a <a href={files + 'test-plan.md'}>dated plan</a>. Its results start in section 6. Until then, all numbers come from training and validation pictures. (Section 10 asks its own question, with its own pictures from other seeds.)</Prose>

<H2>{"3. Start with models that see little"}</H2>
<Prose>On a fair split, how good is simple? Before any network, three models that are blind in known ways:</Prose>
<ul><li><strong>Always the same name.</strong> With five equally common kinds it is right 0.20 of the time. If 90% of your pictures were mugs, it would score 0.90, and that is the number to beat. (<a href={topic('evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae', '#2-build-the-confusion-matrix-by-moving-individual-items')}>Evaluation Metrics</a> shows what to report then.)</li><li><strong>Colours without places.</strong> The histogram cannot see any outline.</li><li><strong>Coarse pixels.</strong> A linear model on 16 × 16 pixels sees roughly where things are, but gives each place a fixed weight. A mug a little further to the left is new to it.</li></ul>
<SeesFigure />
<Prose>The output in section 2 already holds their scores on objects not in training: 0.17 to 0.33 for the histogram and about 0.34 to 0.45 for the pixels. The histogram’s failure is built in, because glazes were drawn without regard to kind. With real ripe and unripe fruit it might be all you need. That is the use of a weak model. <strong>When a model that cannot see the object scores well, you have learned something about your pictures</strong>: colour, brightness or background gives the answer away. The reverse does not hold. A weak model can miss a giveaway that it cannot see, as section 10 will show.</Prose>
<Prose>One such check was needed here. This lesson claims that only the handle separates a mug from a tumbler. A first version of the drawing program broke that promise without anyone noticing: its tumblers were a little taller and narrower. A model given only the measurements of the body told the two apart about 85% of the time. Both kinds now get their bodies from the same ranges, and the same check finds nothing:</Prose>
<Program file="check_shelf.py" />
<Output file="check_shelf.py output">{`told apart by body and glaze, 4,000 other objects (guessing gives 0.500)
  logistic regression  0.489
  random forest        0.511

how far the handle sticks out, 160 validation pictures of mugs
  under 1 pixel   0.19
  1 to 3 pixels   0.16
  3 to 5 pixels   0.19
  over 5 pixels   0.46`}</Output>
<Prose>To use the outline, wherever it is, we need features that move with the object.</Prose>

<H2>{"4. A small network"}</H2>
<Prose>A convolution applies the same small filter at every place, so a handle is found on the left as well as on the right. (<a href={topic('convolution-pooling-receptive-fields')}>Convolution, Pooling & Receptive Fields</a> builds this up.) Our network has four blocks. Each one applies 3 × 3 filters, sets negative values to 0 and keeps the largest of every 2 × 2 values, so the grid halves while the number of features grows.</Prose>
<ShapesFigure />
<Prose>Training pushes up the share <M>{"p_y"}</M> of the true class <M>{"y"}</M>. The loss of one picture is the <strong>cross-entropy</strong> <M>{"-\\ln p_y"}</M>. Before training, all five shares are about 0.2, and the loss is <M>{"-\\ln 0.2=1.61"}</M>. For the scores in the drawing of section 1 and the label “mug”, it is <M>{"-\\ln 0.58=0.54"}</M>. If your first loss is far from <M>{"\\ln K"}</M>, look for a mistake before you train on.</Prose>
<Program file="network.py" />
<Output file="network.py output">{`picture                  (3, 64, 64)
after block 1            (16, 32, 32)
after block 2            (32, 16, 16)
after block 3            (64, 8, 8)
after block 4            (64, 4, 4)
scores                   (5,)
numbers to learn         65,813`}</Output>
<Prose>It trains for 30 passes over the 1,600 pictures, or 750 steps of 64 pictures. The number of steps, the learning rate and the seeds were fixed beforehand and are the same for every comparison on this page. The seed sets the starting weights and the order of the pictures. Two seeds give two different networks, so one run is not a result. All comparisons below use five.</Prose>
<Prose>Without any changes to its pictures, the network names 0.79 of the validation pictures correctly, from 0.78 to 0.80 over the five seeds. The best of the weak models stayed below one half on objects it had not seen. Can the same 1,600 pictures teach it more?</Prose>

<H2>{"5. Augmentation is a claim about labels"}</H2>
<Prose>Mirror a mug and it is still a mug. So one labelled picture yields a second one for free, and a random change at every step yields a new picture each time. This is <strong>data augmentation</strong>. It rests on a claim you make for your task: <strong>after this change the label is still true, it can still be read, and such pictures may turn up in use.</strong> For an agent that acts on what it sees, the claim is about values instead of labels; see <a href={topic('representation-learning-for-rl-curl-drq-data-augmentation', '#3-a-changed-picture-is-a-claim-about-values')}>Representation Learning for RL (CURL, DrQ, Data Augmentation)</a>.</Prose>
<ChangesFigure />
<Prose>Check them one by one. A mirrored mug is a mug. So is one in another colour, because no kind here is defined by its colour. An upside-down mug keeps its name, but nobody will photograph one like that. The severe crop is worse than unhelpful: it shows a tumbler and is labelled “mug”.</Prose>
<Prose><strong>When does a crop take the label away?</strong> The network in this lab was trained with the mild changes in the upper row. Shrink the crop and move it. Then try a picture with no handle to lose.</Prose>
<CropLab />
<Prose>Take the first mug, whose handle is on the left, and a crop of 44 pixels. At the far left the whole handle is inside, and the network says “mug” with 0.94. In the middle, 36% of the handle is left, and the answer turns to “tumbler”. Further right the handle is gone, and “tumbler” gets 0.98. The network has not failed here. The crop <em>does</em> show what a tumbler looks like, and a training step that calls it “mug” would teach something false. For the second mug it is the other way round: the crops on the right are the safe ones. No single side is safe for all mugs, so the crop has to be mild.</Prose>
<Prose>Crops much smaller than this say little about labels. In training this network saw crops of at least 70% of the area, a side of about 54 pixels. Below that it meets pictures unlike any it has learned from, and even the bowl gets wrong names. Judge a small crop by what <em>you</em> can still recognise in it.</Prose>
<Prose>The answer depends on the task and not on the change:</Prose>
<Table caption="The same change can keep, change or remove the label." headings={['Change', 'Usually keeps the label', 'Changes or removes it']} rows={[
  ['mirror', 'mugs, animals, most scenes', 'letters, road signs with arrows, left hand or right hand'],
  ['half turn', 'cells under a microscope, pictures from straight above', 'the digits 6 and 9'],
  ['mild crop', 'one large object in the middle', 'labels about a small detail or about how many there are'],
  ['severe crop', 'textures and materials', 'whatever is recognised by one part, such as a handle'],
  ['colour', 'outlines, handwriting', 'ripeness, traffic lights, stains, bird species'],
  ['blur or noise', 'large shapes', 'fine texture; a label that nobody can read any more'],
]} />
<Prose>That is the argument. Whether a change <em>helps</em> is a separate question, and only a measurement can answer it. Five recipes, five seeds each, compared on the validation pictures. The last column gives a <strong>95% interval</strong>: we draw the validation objects and the seeds again at random, 4,000 times, and keep the middle 95% of the gaps that come out. An interval that includes zero means that the gap could be chance.</Prose>
<Program file="augment.py" />
<Output file="augment.py output">{`training set A, 5 seeds, 800 validation pictures of 200 objects
policy                                   correct  lowest-highest seed  behind the best (95% interval)
no change                                0.794    0.782-0.800         0.093 (0.053 to 0.135)
mirror, mild crop                        0.822    0.797-0.834         0.065 (0.022 to 0.110)
mirror, mild crop, colour                0.887    0.876-0.904         best
mirror, upside down, mild crop, colour   0.872    0.844-0.897         0.015 (-0.014 to 0.044)
mirror, severe crop, colour              0.864    0.835-0.885         0.023 (-0.003 to 0.046)`}</Output>
<Prose>With colour changes the network reaches 0.887 on average. Without any changes it reaches 0.794, and the interval for the gap, 0.053 to 0.135, stays clear of zero. The mirror and the mild crop alone are also clearly behind. The severe crop and the upside-down recipe are <em>not</em> clearly worse than the best: both intervals include zero. So we take the recipe with the highest mean, which is also the simplest of the three, and do not claim that the other two are harmful. The argument says that upside-down pictures are of no use here and that a severe crop can remove the label. This measurement cannot settle by how much that hurts.</Prose>
<Prose>Why does colour help so much? Probably because our glazes say nothing about the kind, and the network has only 200 glazes to find that out from. That is built into these pictures. For fruit, the same recipe could destroy the best cue. (The five seeds of all five recipes took under eight minutes on an RTX 2060.)</Prose>
<H3>{"Real digits: a change that breaks the label"}</H3>
<HalfTurnFigure />
<Prose>Now the same question for real handwriting. The digits have no colour, so the changes are different ones: a move by one pixel, a mirror image, a half turn. The first column of the output, measured on the last quarter of the first file, is the one to choose by. It already says that none of them helps. The other writers then confirm the most telling part. With half turns, the network takes a 6 for a 9 or a 9 for a 6 between 4 and 14 times. Without them, never. A turned 6 with the label “6” is a wrong label, and we would have put it there ourselves.</Prose>
<Prose>Moving by a pixel did not help here either, although its claim about the label is sound. The digits in this file were already centred, so there was perhaps little left to gain; we did not test that.</Prose>
<Program file="digits.py" />
<Output file="digits.py output">{`3823 digits from 30 writers, 1797 from 13 others

trained on 3,000 digits of the first file, five random draws: lowest-highest share correct
  nearest neighbour    same writers 0.977-0.991   other writers 0.977-0.981
  logistic regression  same writers 0.964-0.968   other writers 0.946-0.949

small network on cuda, five seeds: mean (lowest-highest)
                   last quarter of file 1   other writers           6 and 9 confused, by seed
no change          0.989 (0.986-0.992)      0.984 (0.980-0.988)     [0, 0, 0, 0, 0]
moved by a pixel   0.982 (0.979-0.985)      0.981 (0.978-0.986)     [0, 0, 0, 0, 0]
mirror             0.978 (0.975-0.982)      0.974 (0.969-0.978)     [0, 0, 0, 0, 0]
half turn          0.981 (0.976-0.984)      0.970 (0.964-0.978)     [14, 9, 7, 7, 4]`}</Output>
<Prose>Some recipes blend two pictures, for example 70% of one and 30% of the other. No single name is true of the result, so the label is blended in the same proportion. <strong>Mixup</strong> does exactly this. And because choosing the strength of every change by hand is slow, RandAugment draws from a list of 14 changes with one shared strength. Its authors found that the best strength grew with the size of the training set.</Prose>

<H2>{"6. Features learned on other pictures"}</H2>
<Prose>Our network had to learn from 200 objects what an edge, a curve and a handle look like. Networks trained on millions of other pictures already have features for such things. Cut off the last layer of one, and it turns any picture into a list of numbers. Here we use the picture half of CLIP, a vision transformer that was trained on pictures with their captions. It gives 512 numbers per picture.</Prose>
<Prose>The cheapest way to use it is to leave it frozen, compute the 512 numbers once for every picture, and fit a linear classifier on them. This is a <strong>linear probe</strong>. The step up is <strong>fine-tuning</strong>: go on training some or all of the network’s own layers on your pictures, with a small learning rate. <a href={topic('transfer-learning-fine-tuning-strategies', '#2-choose-what-the-target-task-may-change')}>Transfer Learning & Fine-Tuning</a> explains both. What follows here is where they stand on the same pictures as everything before.</Prose>
<Prose>A pretrained network comes with its own way of preparing a picture, and that is part of the model. This one wants 224 × 224 pixels, smoothed by a cubic resize, and channels shifted and scaled by its own constants. Going from 64 to 224 enlarges the picture, so nothing is skipped. A photograph that has to <em>shrink</em> to 224 needs averaging first, as <a href={topic('digital-images-sampling-color-geometric-transforms', '#6-shrinking-can-invent-patterns')}>Digital Images</a> shows.</Prose>
<Program file="features.py" />
<Program file="probe.py" />
<Output file="probe.py output">{`features: every picture
C = 0.0001  validation 0.904
C = 0.001   validation 0.914   chosen
C = 0.01    validation 0.901
C = 0.1     validation 0.887
C = 1       validation 0.890`}</Output>
<Prose>The probe has one setting to choose: <Id>{"C"}</Id>, which limits how large its weights may grow. It is chosen on validation, and the rule for near-ties was fixed beforehand: take the simpler model. The same goes for fine-tuning the last two of the encoder’s twelve blocks.</Prose>
<Program file="finetune.py" />
<Output file="finetune.py output">{`training set A, 3 seeds: validation pictures correct, mean and lowest-highest seed
  probe                                      0.914  0.914-0.914
  probe, computed as a layer                 0.914  0.914-0.914
  new last layer, rate 1e-05                 0.890  0.866-0.902
  new last layer, rate 0.0001                0.874  0.858-0.887
  new last layer, rate 0.001                 0.921  0.915-0.932
  last layer from the probe, rate 1e-05      0.886  0.876-0.904
  last layer from the probe, rate 0.0001     0.902  0.891-0.911
  last layer from the probe, rate 0.001      0.913  0.889-0.938`}</Output>
<Prose>Fine-tuning has two choices of its own: whether the last layer starts from the probe or from random weights, and the learning rate of the two blocks. A random last layer with the rate 0.001 has the highest mean, 0.921, against 0.914 for the probe. The choice is not a clear one. It rests on three seeds and 200 objects, and the runner-up covers the same range. It is also the largest rate we tried, so a better one may lie beyond it. Pictures were not changed at random here, because the output of the first ten blocks was computed once and reused.</Prose>
<H3>{"The test set, opened once"}</H3>
<Prose>Every choice is now made: mirror, mild crop and colour changes for the small network; <Id>{"C=0.001"}</Id> for the probe; a random last layer and the rate 0.001 for fine-tuning. They went into the plan, then the test pictures were drawn and scored. Each interval comes from drawing the 300 test <em>objects</em> again at random, many times, because four pictures of one mug are not four independent mugs. To see how much depends on the particular 200 training objects, everything was repeated with a second training set, B, drawn with another seed.</Prose>
<LadderFigure />
<Program file="report.py" />
<Output file="report.py ladder output">{`1200 test pictures of 300 objects; mean over seeds, 95% interval over objects and seeds

training set A
  always the same kind                         0.200   (0.200 to 0.200)
  colour histogram, logistic regression        0.235   (0.193 to 0.280)
  colour histogram, nearest neighbour          0.224   (0.187 to 0.266)
  16 x 16 pixels, logistic regression          0.453   (0.417 to 0.488)
  16 x 16 pixels, nearest neighbour            0.402   (0.362 to 0.442)
  small network, no change                     0.743   (0.711 to 0.774)
  small network, mirror, mild crop, colour *   0.861   (0.837 to 0.883)
  pretrained features, probe                   0.889   (0.866 to 0.911)
  pretrained, last two blocks fine-tuned       0.905   (0.883 to 0.926)
  differences on the same pictures
  chosen changes (*) - no change               +0.118   (+0.082 to +0.153)
  probe - small network with chosen changes    +0.029   (+0.001 to +0.056)
  fine-tuned - probe                           +0.016   (-0.005 to +0.039)
  fine-tuned - probe, blur 1                   +0.072   (+0.043 to +0.102)
  fine-tuned - probe, noise 1                  +0.099   (+0.065 to +0.133)
  fine-tuned - probe, dark 1                   +0.067   (+0.045 to +0.092)

training set B
  always the same kind                         0.200   (0.200 to 0.200)
  colour histogram, logistic regression        0.200   (0.160 to 0.242)
  colour histogram, nearest neighbour          0.223   (0.180 to 0.268)
  16 x 16 pixels, logistic regression          0.432   (0.401 to 0.465)
  16 x 16 pixels, nearest neighbour            0.463   (0.419 to 0.505)
  small network, no change                     0.776   (0.747 to 0.804)
  small network, mirror, mild crop, colour *   0.865   (0.837 to 0.889)
  pretrained features, probe                   0.912   (0.893 to 0.930)
  pretrained, last two blocks fine-tuned       0.907   (0.884 to 0.928)
  differences on the same pictures
  chosen changes (*) - no change               +0.089   (+0.060 to +0.117)
  probe - small network with chosen changes    +0.048   (+0.020 to +0.077)
  fine-tuned - probe                           -0.005   (-0.030 to +0.017)
  fine-tuned - probe, blur 1                   +0.065   (+0.042 to +0.086)
  fine-tuned - probe, noise 1                  +0.060   (+0.021 to +0.097)
  fine-tuned - probe, dark 1                   +0.022   (+0.002 to +0.042)`}</Output>
<Prose>Read the result from the bottom of the ladder. Colours are at guessing, and coarse pixels get to between 0.40 and 0.46. (The drawing shows these two with logistic regression; the table also has the nearest neighbour.) The small network reaches 0.74 and 0.78 without changes to its pictures, and 0.86 on both sets with the recipe that validation had chosen. That gain, 0.12 on set A and 0.09 on set B, is clear in both. The probe is ahead of the small network by 0.03 and 0.05. Both intervals exclude zero, on set A only just. Two things are missing from these intervals. The probe has no seeds, so its interval covers the choice of test objects only, and we tried a single pretrained encoder. The weak models had fixed settings, while the others were chosen on validation; section 10 shows that choosing for them too changes nothing in the order. It also shows a rule that knows only the size of the outline and does as well as the small network without changes.</Prose>
<Prose>Fine-tuning and the probe are too close to call: 0.02 in favour of fine-tuning on set A, 0.005 against it on set B, and both intervals include zero. The plan said what to do in this case: name no winner, and prefer the simpler model, which is the probe. With one training set and no interval, we would have reported that fine-tuning wins. (Training all the models and scoring the test took about a quarter of an hour on an RTX 2060, with <a href={files + 'final_test.py'}>final_test.py</a>. A time limit cut off one network’s file on the way; that network was trained again before any score was known, and the test pictures were drawn once.)</Prose>
<H3>{"More objects, or more pictures of them?"}</H3>
<Output file="report.py objects output">{`probe on new objects, five draws of the training objects: mean (lowest-highest)
   2 objects of each kind, 8 pictures each   0.766 (0.743-0.797)
   5 objects of each kind, 8 pictures each   0.847 (0.832-0.859)
  10 objects of each kind, 8 pictures each   0.868 (0.847-0.881)
  20 objects of each kind, 8 pictures each   0.883 (0.873-0.892)
  40 objects of each kind, 8 pictures each   0.889
the same number of training pictures, 400
  10 objects of each kind, 8 pictures each   0.868 (0.847-0.881)
  40 objects of each kind, 2 pictures each   0.891 (0.886-0.897)`}</Output>
<Prose>With only 2 objects of each kind the probe already names 0.77 of the new objects correctly, and with 40 it reaches 0.89. Most of the gain comes early: going from 20 to 40 objects adds less than 0.01. Now compare the last two lines, which use 400 training pictures each. Ten objects of each kind, seen eight times, give 0.87. Forty objects, seen only twice, give 0.89, and the ranges of the five draws do not touch. That is as good as all eight pictures of the forty objects. The six extra pictures of a mug that you have already seen added nothing. <strong>When you can choose, photograph another object rather than the same one again.</strong></Prose>
<Prose>Is there one best pretrained network to start from? In the comparison published with DINOv3 in August 2025, at the same size of network, DINOv3 and SigLIP 2 were level on a cleaned-up version of ImageNet (89.3 each), and SigLIP 2 led on drawings and other renderings of the same classes (80.6 to 76.7). These are the DINOv3 authors’ own measurements, and newer networks will have appeared since. Try two or three with a probe on your own validation pictures. It costs minutes.</Prose>

<H2>{"7. Training decisions, in order of value"}</H2>
<Prose>With a sound split and a first score, what should you work on next? This order is a rule of thumb, with the reason beside each line.</Prose>
<Table caption="Where to spend effort first." headings={['Decision', 'What to do', 'Why, and what to watch']} rows={[
  ['pictures and split', 'add sources that are missing; split by source', 'everything below is judged with this split'],
  ['starting point', 'a pretrained network with a probe, then fine-tuning if validation gains', 'training from random weights needs far more pictures'],
  ['learning rate', 'try three values a factor of ten apart; small for pretrained layers, larger for a new last layer', 'too high destroys what the network brought along'],
  ['length of training', 'train until validation stops improving, and count steps rather than minutes', 'in PyTorch’s ResNet-50 recipe of 2021, training longer was the largest listed step, 1.8 points. Its authors warn that the same extra length would have gained less with the old recipe'],
  ['augmentation', 'only changes that keep the label; choose on validation', 'stronger changes usually need longer training'],
  ['resolution and crop', 'decide them for training and for use together', 'random crops enlarge objects in training, so at the same size the test objects look smaller'],
  ['label smoothing', 'give the true class a little less than 1 and share the rest', 'a small change; it alters confidence, so fit the temperature afterwards'],
]} />
<Prose>The steps add up. The same ResNet-50 that scored 76.1% on ImageNet with its first recipe reached 80.4% with a stronger one. So when a new design beats an old one, ask whether both were trained with the same recipe. For schedules, see <a href={topic('learning-rate-schedules-cosine-warmup-onecyclelr')}>Learning Rate Schedules</a>.</Prose>
<Prose>One number has carried us so far. What does it hide?</Prose>

<H2>{"8. Look at the wrong pictures"}</H2>
<Prose>First, split the score by class. The table that counts answers, with a row per true kind and a column per answer, is the <strong>confusion matrix</strong>. The share of a row that lies on the diagonal is that kind’s <strong>recall</strong>.</Prose>
<Output file="report.py errors output">{`probe, training set A, clean test pictures
  true \\ answered       mug  tumbler     bowl      jug   bottle   recall
  mug                   190       50        0        0        0   0.79
  tumbler                69      169        0        2        0   0.70
  bowl                    0        0      240        0        0   1.00
  jug                    10        1        0      228        1   0.95
  bottle                  0        0        0        0      240   1.00

small network with chosen changes, training set A, seed 0
  true \\ answered       mug  tumbler     bowl      jug   bottle   recall
  mug                   181       59        0        0        0   0.75
  tumbler               101      139        0        0        0   0.58
  bowl                    0        0      240        0        0   1.00
  jug                     8        7        0      225        0   0.94
  bottle                  0        0        0        0      240   1.00

share called 'mug', by how far the handle sticks out
                   pictures   probe A, B     small network, seeds 0-4 on A
  under 1 pixel          57   0.53  0.40     0.44  0.46  0.54  0.46  0.53
  1 to 3 pixels          31   0.61  0.42     0.58  0.52  0.77  0.52  0.58
  3 to 5 pixels          41   0.90  0.83     0.95  0.88  0.90  0.95  0.90
  over 5 pixels         111   0.94  0.92     0.89  0.88  0.94  0.90  0.92
  tumblers              240   0.29  0.12     0.42  0.44  0.41  0.38  0.39`}</Output>
<Prose>The average, 0.89, hides two very different halves. Bowls and bottles are all correct, and jugs nearly so, but these kinds also have their own ranges of height in our drawings, so size alone goes a long way (section 10 has the numbers). Of the 133 mistakes, 119 are a mug called “tumbler” or a tumbler called “mug”. Only 0.70 of the tumblers are named correctly. With training set B it is the mugs that come out worse, with 0.72. So the weak spot is not one class but this <em>pair</em>.</Prose>
<Prose>Second, open the pictures themselves. Sort them by confidence: the ones that are wrong <em>and</em> sure are the most useful, since they show a wrong rule at work, or a wrong label. <strong>Confidence</strong> is the largest of the five shares. Here the probe’s scores were first divided by 0.51, a number fitted on the validation pictures; section 9 explains why. With the plain softmax of section 1 the ten largest shares would run from 0.92 to 0.80 instead, and nine of the ten pictures would be the same.</Prose>
<GalleryFigure />
<Prose>These are the ten most confident mistakes of the probe, all that came out and none left out. Nine are mugs and tumblers mixed up, and one is a jug called “mug”. Four of the mugs show no handle at all. Nobody could name those from the picture, and yet the probe gives “tumbler” about 0.97 or more. In other pictures a careful eye finds a thin dark edge of a handle. (They show eight different objects, because two mugs appear twice.) The likely cause is a handle that cannot be seen, or hardly.</Prose>
<Prose>That is a guess at a cause. Third, test it. If the hidden handle is to blame, mugs should be named worse the less their handle sticks out. The drawing program knows by how many pixels it does.</Prose>
<HandleFigure />
<Prose>It fits. With more than 5 pixels showing, the probe says “mug” for 0.94 and 0.92 of the mugs. With less than 1 pixel it falls to 0.53 and 0.40. Tumblers are called “mug” too, 0.29 and 0.12 of the time. That comparison is needed: a model that says “mug” to everything would also name every mug correctly.</Prose>
<Prose>But one thing does not fit. If the handle cannot be seen, mugs and tumblers look alike, so they should be called “mug” <em>equally</em> often. They are not. Something is left in those pictures. Our mark “less than 1 pixel beyond the outline” was too coarse: a handle can also point <em>towards</em> the viewer, in front of the body. We found this only after the test, so we checked it on the validation pictures:</Prose>
<Program file="handles.py" />
<Output file="handles.py output">{`validation pictures, training set A: share called 'mug'
                                                 pictures   probe   small network, seeds 0-4
  handle sticks out by 1 pixel or more             129      0.93   0.84 0.82 0.91 0.88 0.85
  does not, but shows in front of the body          16      0.75   0.75 0.88 0.69 0.50 0.69
  does not, and at most 5 pixels show it            15      0.27   0.33 0.33 0.47 0.27 0.33
  tumblers                                         160      0.26   0.30 0.36 0.41 0.34 0.33`}</Output>
<Prose>When the handle shows in front of the body, the probe says “mug” to 0.75 of these pictures. When it is really out of sight, it does so for 0.27, and for tumblers it is 0.26. That would explain it. These are only 16 and 15 pictures, though, so the shares are uncertain. The lesson for your own marks is to look at some pictures in every group before you trust its name.</Prose>
<Prose>With real photographs nobody hands you the cause. You mark it yourself: go through 100 or so pictures, right ones and wrong ones, and note “handle visible”, “cut off by the edge”, “several objects”, “blurred”. Then compare the scores with and without each mark. If you only look at wrong pictures, you will find that many are blurred and never notice that just as many of the right ones are.</Prose>
<Prose>Per-class numbers have a relative that is easy to forget. A group that is not a class, such as one camera, one light or one skin tone, can do badly inside a good average. It shows only if you wrote the group down.</Prose>

<H2>{"9. Confidence, and pictures that changed"}</H2>
<Prose>The largest share <M>{"p_{\\hat y}"}</M> is often read as a probability of being right. For it to mean that, about 80 of 100 answers given with 0.8 must be correct. A network that fits its training pictures nearly perfectly tends to be too sure. The usual repair divides all scores by one number, the <strong>temperature</strong> <M>{"T"}</M>, before softmax. With <M>{"T>1"}</M> the shares move closer together, and the answer itself never changes. <a href={topic('calibration-conformal-prediction')}>Calibration & Conformal Prediction</a> explains how to measure and repair confidence.</Prose>
<Prose>We fit <M>{"T"}</M> on the validation pictures. They are clean and sharp. What happens to the confidence when the pictures are not?</Prose>
<ChangedFigure />
<Output file="report.py confidence output">{`share correct / mean confidence, after a temperature fitted on clean validation pictures

small network, training set A; temperature 1.36 1.25 1.32 1.36 1.36
  clean    0.85/0.89   0.85/0.88   0.87/0.89   0.86/0.88   0.87/0.88
  blur 1   0.77/0.77   0.77/0.77   0.80/0.75   0.78/0.74   0.80/0.73
  blur 2   0.47/0.54   0.56/0.57   0.51/0.55   0.50/0.51   0.51/0.48
  noise 1  0.24/0.92   0.63/0.78   0.21/0.98   0.22/0.96   0.33/0.84
  noise 2  0.20/1.00   0.29/0.84   0.20/1.00   0.20/1.00   0.20/0.98
  dark 1   0.60/0.62   0.67/0.54   0.69/0.63   0.64/0.55   0.72/0.58
  dark 2   0.40/0.47   0.42/0.39   0.27/0.48   0.29/0.47   0.47/0.38

probe, training set A; temperature 0.51
  clean    0.89/0.92
  blur 1   0.82/0.85
  blur 2   0.55/0.68
  noise 1  0.59/0.70
  noise 2  0.27/0.67
  dark 1   0.82/0.94
  dark 2   0.79/0.91

small network, training set B; temperature 1.70 1.62 1.36 1.64 1.60
  clean    0.87/0.87   0.84/0.86   0.88/0.90   0.87/0.88   0.86/0.88
  blur 1   0.82/0.74   0.80/0.78   0.80/0.78   0.79/0.76   0.80/0.75
  blur 2   0.63/0.49   0.63/0.60   0.52/0.55   0.57/0.52   0.56/0.50
  noise 1  0.43/0.78   0.68/0.68   0.47/0.80   0.71/0.73   0.52/0.73
  noise 2  0.21/0.92   0.41/0.56   0.21/0.96   0.27/0.77   0.32/0.70
  dark 1   0.62/0.62   0.69/0.64   0.72/0.68   0.67/0.64   0.71/0.68
  dark 2   0.21/0.62   0.39/0.49   0.37/0.52   0.24/0.56   0.39/0.54

probe, training set B; temperature 0.48
  clean    0.91/0.92
  blur 1   0.81/0.91
  blur 2   0.51/0.77
  noise 1  0.61/0.69
  noise 2  0.27/0.62
  dark 1   0.89/0.92
  dark 2   0.87/0.91`}</Output>
<Prose>The temperatures go both ways. The small networks were too sure and got <M>{"T"}</M> between 1.25 and 1.70. The probe, whose weights are held small, was not sure enough and got about 0.5; a <M>{"T"}</M> below 1 moves the shares further apart. After that, confidence on clean test pictures is within 0.04 of the share correct for every model.</Prose>
<Prose>On changed pictures this repair does not hold. Strong noise left our networks too sure: they name 0.20 to 0.41 of the pictures correctly, with a mean confidence of 0.56 to 1.00. Four of the five networks on set A call practically everything a jug, and are certain of it. Mild blur and a brightness of × 0.35 often left them not sure <em>enough</em>, by up to 0.08 and 0.14. Confidence can fail in either direction, and a temperature fitted on clean pictures cannot know which.</Prose>
<Prose>Look also at the spread. With the weaker noise, the five networks on set A get between 0.21 and 0.63, although they are within 0.02 of each other on clean pictures. Equal scores on the usual test do not mean equal behaviour elsewhere. And in the darkest pictures the probe still gets 0.79 and 0.87, where the small networks get 0.21 to 0.47. Its features were learned from a far greater variety of pictures, which is probably the reason.</Prose>
<Prose>In real use such changes come unasked: a new phone, a dirty lens, winter light. Pictures that differ from the training pictures in this systematic way are said to come from a <strong>shifted distribution</strong>. Before release, make the changes you expect and measure both the score and the confidence under each. After release, keep a stream of labelled pictures from real use, which is the subject of <a href={topic('model-monitoring-drift-detection')}>Model Monitoring & Drift Detection</a> (planned). Hendrycks and Dietterich built a standard set of 15 such changes in five strengths for ImageNet. They ask that it be used for testing only, never for training.</Prose>
<H3>{"Does fine-tuning cost robustness?"}</H3>
<Prose>On clean pictures, probe and fine-tuned network were level. On the mildly blurred, noisy and dark pictures the fine-tuned network was <em>better</em>, by 0.07, 0.10 and 0.07 on set A and by 0.06, 0.06 and 0.02 on set B. All six intervals stay above zero. So fine-tuning the last two blocks cost no robustness here.</Prose>
<Prose>Do not take that for a rule. Kumar and colleagues compared the two on ten public test sets with a real change, such as sketches instead of photographs. Their probe was better on eight of them, with 66.2% correct on average against 59.3% after fine-tuning the whole network. They name the condition: the pretrained features are good and the change is large. On their two test sets closest to the training pictures, CIFAR-10.1 and ImageNetV2, fine-tuning was better too. Our changes are mild edits of the same drawings, so our result fits theirs. That we trained only two blocks may also play a part, but we did not test it. What you should take away is to measure it with the changes that you expect. If blur and poor light are part of the job, say so in the plan, and let those pictures help decide between two models that are level on clean ones.</Prose>
<Prose>All these changes are visible. The next failure is not: the pictures look normal, the score is excellent, and the model is right for the wrong reason.</Prose>

<H2>{"10. Right for the wrong reason"}</H2>
<Prose>Suppose the mugs were photographed at one table and the tumblers at another. A network that has to tell them apart can learn the small handle, or it can learn the table. Nothing in the loss prefers the handle. A rule that works on the usual test pictures only because of how they were collected is called a <strong>shortcut</strong>.</Prose>
<CornersFigure />
<Prose>We build the case on purpose. In <em>tied</em> training, 38 of 40 mugs stand on brick and 38 of 40 tumblers on gravel. In <em>mixed</em> training it is half and half. Everything else is the same: objects, poses, light and noise. The usual test has the same tie. The <strong>swap test</strong> takes the same objects and moves each to the other surface.</Prose>
<Prose><strong>What does each network look at?</strong> Keep the object and change the surface. Then take the object away.</Prose>
<SwapLab />
<Prose>With tied training, the answer follows the surface in nearly every picture. An empty patch of brick is a “mug”. With mixed training, moving the object changes much less. This network has to use the object, and it is far from perfect, since a mug’s handle is often hard to see and it saw only 160 pictures of each kind.</Prose>
<Prose>One picture can mislead, so here are 360 test pictures for each case, with three seeds on each of two training sets:</Prose>
<Program file="shortcut.py" />
<Output file="shortcut.py output">{`mug or tumbler, share correct (mean of the two kinds); three seeds on training set A, then three on B
  trained on tied   usual surfaces                             0.97 0.97 0.98 0.93 0.96 0.95
  trained on tied   surfaces swapped                           0.06 0.05 0.06 0.04 0.03 0.05
  trained on tied   surface alone, 'correct' = its usual kind  0.97 0.96 0.99 0.98 0.98 0.99
  colour histogram, tied  (usual, swapped), sets A and B:    0.52 0.50   0.45 0.46
  trained on mixed  usual surfaces                             0.70 0.70 0.71 0.66 0.58 0.57
  trained on mixed  surfaces swapped                           0.70 0.68 0.69 0.66 0.70 0.68
  trained on mixed  surface alone, 'correct' = its usual kind  0.58 0.54 0.46 0.28 0.24 0.29
  colour histogram, mixed (usual, swapped), sets A and B:    0.51 0.50   0.43 0.50
five kinds, 95% of the training bottles stamped
  all kinds correct, plain test pictures            0.81 0.80 0.82 0.82 0.78 0.85
  all kinds correct, every test picture stamped     0.42 0.42 0.52 0.57 0.51 0.53
  other kinds called bottle, plain                  0.00 0.00 0.00 0.00 0.00 0.00
  other kinds called bottle, stamped                0.61 0.62 0.54 0.39 0.51 0.56`}</Output>
<Prose>Look only at the first line, and the tied network is excellent: 0.93 to 0.98 correct. The mixed one, with 0.57 to 0.71, looks like the worse model. Then swap the surfaces. The tied network falls to between 0.03 and 0.06. That is far <em>below</em> guessing, because it now follows the wrong cue faithfully. Shown the surface with nothing on it, it still gives the kind that usually stood there 0.96 to 0.99 of the time. The mixed network keeps 0.66 to 0.70. So the usual test ranked the two models the wrong way round.</Prose>
<Prose>The mixed network is not entirely free of the surface either. On set B it does better <em>after</em> the swap, and an empty surface gets its usual kind only 0.24 to 0.29 of the time, where 0.50 would mean no preference. Forty objects of each kind leave room for accidental links, even when nothing was tied on purpose.</Prose>
<Prose>The colour histogram stays near one half throughout. It is blind to this shortcut, because light and tint change the colour of brick and gravel from object to object, and only the pattern tells them apart. This is the warning from section 3: a weak model that finds nothing does not clear a data set.</Prose>
<Prose>How strongly the network fell for the surface depends on how we built the pictures, with a tie of 38 in 40 and a cue that covers most of the picture. What carries over is that the usual test showed no sign of it. (A graphics card, an RTX 2060, took about a minute for each seed.)</Prose>
<H3>{"A stamp in the corner"}</H3>
<StampFigure />
<Prose>A shortcut does not have to be a background. It can be a date in the corner, a ruler beside a mole or the logo of a photo agency. We put a small label on 38 of the 40 training bottles, and trained on all five kinds. On plain test pictures nothing seems wrong: 0.78 to 0.85 correct, and no other kind is ever called “bottle”. Put the same label on every test picture, and 0.39 to 0.62 of the mugs, tumblers, bowls and jugs become bottles. A few pale pixels outweigh the whole object. On real pictures, the first row of the table below is a case of just this kind.</Prose>
<H3>{"What was built in, and what was measured on real pictures"}</H3>
<Prose>Five results on this page are as large as we made them. This is what each one can and cannot teach:</Prose>
<Table caption="What the drawing program decides, and what carries over." headings={['Result', 'Built in', 'What it teaches']} rows={[
  ['histogram perfect when split by picture', 'all pictures of an object share its glaze and the colour of its surface', 'the split alone can move a score from perfect to guessing'],
  ['histogram near 0.20 on new objects', 'colours are drawn without regard to kind', 'nothing about real pictures in which colour does matter'],
  ['bowls and bottles always right, jugs nearly so', 'each of these kinds has its own range of height; two numbers, the height and width of the outline, name 0.79 and 0.76 of the test pictures', 'a good average can come from the easy kinds. Mug against tumbler is the hard part'],
  ['tied network far below guessing after the swap', 'surface and kind are tied for 38 of 40 training objects', 'a network can take the easy cue while the usual test looks excellent'],
  ['histogram misses the tie', 'the tint of the surfaces is random', 'a weak model can overlook a cue that it cannot see'],
]} />
<Prose>The numbers for the outline come from a check made after the test. The same program lets the weak models of section 3 choose their settings on the validation pictures:</Prose>
<Program file="simple_rules.py" />
<Output file="simple_rules.py output">{`share named correctly; the setting is the best of four on validation

                                           training set A              training set B
                                           setting  validation  test  setting  validation  test
outline height and width, random forest    10       0.80        0.79  3        0.80        0.76
colour histogram, logistic regression      0.01     0.27        0.23  0.001    0.22        0.16
colour histogram, nearest neighbours       30       0.23        0.23  30       0.23        0.24
16 x 16 pixels, logistic regression        0.001    0.47        0.46  0.01     0.37        0.43
16 x 16 pixels, nearest neighbours         1        0.47        0.40  1        0.42        0.46

outline size, training set A, recall on the test pictures
  mug 0.62  tumbler 0.50  bowl 1.00  jug 0.80  bottle 0.99`}</Output>
<Prose>Size alone does as well as the small network without changes to its pictures, 0.74 and 0.78. What the better models add is mostly in the kinds that share a size: from the outline, 0.62 of the mugs and 0.50 of the tumblers get their right name, from the probe 0.79 and 0.70 (training set A). The tuned histogram stays near guessing and the pixels stay below one half.</Prose>
<Prose>For the size of such effects in practice, look at studies of real pictures. The year is the year of the study:</Prose>
<Table caption="Published measurements on real photographs and scans." headings={['Pictures', 'What was compared', 'What was found']} rows={[
  ['Horses, PASCAL VOC 2007 (study of 2019)', 'where a classifier of the older Fisher-vector kind finds its evidence', 'about a fifth of the horse pictures carried a copyright tag, and the tag counted more than the horse. Pasted onto a car, it made the answer “horse”'],
  ['Chest X-rays (2018)', 'pneumonia networks inside and outside the hospitals they learned from', 'AUC 0.93 inside, 0.82 at another hospital. A network could tell which hospital a scan came from: in over 99.9% of cases for the two hospitals it was trained for, and in 95.6% for the third'],
  ['Animals at camera traps (2018)', 'known camera places and new ones', 'errors rose from 20.8% to 41.1%'],
  ['CIFAR-10 and CIFAR-100 (2019)', 'test sets with and without near-copies of training pictures', '3.3% and 10% had near-copies; errors rose by 0.41 and 2.73 points without them'],
  ['ImageNet, a second test set (2019)', 'the usual test pictures and new ones collected in the same way', '11 to 14 points lower; the order of the models was mostly kept'],
  ['ImageNet, nine broad classes (2020)', 'the same objects on other backgrounds', 'for 87.5% of the objects some background could be found that fools the network. The backgrounds were chosen to do harm, so this is a worst case'],
]} />
<Prose>What helps is in the data. Collect each kind in several places. Where that is impossible, move the objects or crop the background away, and keep one test in which the suspected cue points the wrong way. A map that shows which pixels influenced an answer can tell you <em>where to look</em>. It does not settle the matter; changing the pixels and running the model again does.</Prose>
<FlowCheck prompt="On set A the tied network scores about 0.97 on the usual test and 0.06 after the swap. The mixed one gets about 0.70 on both. In a shop, mugs and tumblers will stand on either surface, half and half. How often will each network be right there?"><Prose>The tied one about (0.97 + 0.06) / 2 = 0.52 of the time, close to a coin toss. The mixed one about 0.70. The usual test had it the other way round.</Prose></FlowCheck>
<Prose>So far, whenever the model and the label disagreed, we took the label’s side.</Prose>

<H2>{"11. When the answer key is wrong"}</H2>
<Prose>Northcutt and colleagues searched ten much-used test sets, six of them with pictures, and estimated that at least 3.3% of the labels were wrong on average, and at least 6% in the ImageNet validation set. An error of 6% in the key matters when two models differ by one point. On ImageNet, correcting the key could make ResNet-18 come out ahead of the larger ResNet-50 once enough of the mislabelled pictures were in the test.</Prose>
<Prose>Reading a whole test set again is slow, so look first where an error is likely. A <strong>label audit</strong> has three steps:</Prose>
<ol><li>Give every picture a share <M>{"p_{\\text{label}}"}</M> for its <em>stated</em> label, from a model that has not trained on it or on any picture of the same source.</li><li>Sort, lowest first.</li><li>Let a person look, ideally without telling them the label or the model’s answer.</li></ol>
<Prose>To see how well the sorting works, we make 80 of the 1,600 training labels wrong, in two ways.</Prose>
<Program file="labels.py" />
<Output file="labels.py output">{`80 of 1,600 labels made wrong, five times: how many are among the first 80 and the first 320 to look at?
  any kind, at random                          first 80: [69, 70, 74, 73, 72]   first 320: [79, 78, 80, 80, 78]   of 80
  mugs with little handle, called tumbler      first 80: [6, 10, 8, 7, 6]   first 320: [41, 42, 43, 45, 43]   of 80`}</Output>
<Prose>Labels that are wrong at random are easy to find. Of the 80, between 69 and 74 are among the first 80 pictures in the list, and nearly all are among the first 320, a fifth of the set. Such errors stand out because nothing about a bowl looks like a bottle.</Prose>
<Prose>Labels that are wrong for an understandable reason are another matter. If someone calls mugs “tumbler” when the handle sticks out by less than 3 pixels, only 6 to 10 of the 80 come up in the first 80. Picking 80 pictures blindly would find about 4. A fifth of the set now holds a little over half of them. The model finds these labels believable for the same reason the labeller did. So a short list of suspects is a good start and no proof that the rest is clean.</Prose>
<Prose>And on real data? These are the eight least believed labels in the second file of handwritten digits, a public test set that many people have used:</Prose>
<DoubtFigure />
<Prose>A model that had not trained on them gave these labels almost no belief. We looked at the 24 lowest, on this coarse 8 × 8 grid, and could not confirm a single wrong label. They look like odd ways of writing the digit that the label names. A low rank is a reason to look, and nothing more. One person judged them, so take this as an example of the procedure and not as an error rate for the set.</Prose>
<Prose>Two rules keep an audit honest. Check a random sample of the <em>believed</em> labels as well, or you will not know what you missed. And correct every error you confirm, not only those that count against your favourite model. Then score all models again with the corrected key.</Prose>

<H2>{"12. A report you can defend"}</H2>
<Prose>A model names pictures correctly 90 times in 100. Here is what someone else needs in order to believe that this says something about the next picture:</Prose>
<Table caption="One page for a picture classifier." headings={['Line', 'What it says', 'For the shelf pictures']} rows={[
  ['claim', 'which label, about which pictures', 'the kind of object, on generated pictures like these; nothing about kitchens'],
  ['sources', 'how many, and how they were split', '200 objects to train on, 200 for choices, 300 for the test; no object or patch of surface shared'],
  ['baselines', 'the best model that sees little', '16 × 16 pixels: 0.40 to 0.46; colours: 0.20 to 0.24; the size of the outline, measured afterwards: 0.76 to 0.79'],
  ['result', 'mean, seeds, interval over sources', 'probe: 0.89 (0.87 to 0.91) with training set A, 0.91 (0.89 to 0.93) with B; intervals over the 300 test objects'],
  ['by class', 'the weakest class, and why', 'tumblers 0.70 with set A, mugs 0.72 with set B; the handle is often out of sight'],
  ['changed pictures', 'score and confidence for each expected change', 'probe, brightness × 0.18: 0.79 and 0.87 correct, confidence 0.91; noise 0.25: 0.27 correct, confidence 0.62 to 0.67, so not usable there'],
  ['swap test', 'the suspected cue, moved', 'mug or tumbler with tied surfaces: 0.93 to 0.98 usual, 0.03 to 0.06 swapped; with mixed surfaces: 0.57 to 0.71 and 0.66 to 0.70'],
  ['label audit', 'how many were checked, by whom, how many were wrong', 'labels come from the drawing program, so none is wrong; planted errors only'],
  ['not shown', 'what the test cannot say', 'real photographs, other tableware, other cameras'],
]} />
<Prose><a href={topic('end-to-end-supervised-learning-error-analysis')}>End-to-End Supervised Learning & Error Analysis</a> carries such a report from a first question to a decision.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"13. Practice"}</H2>
<Prose>Tasks 1 to 6 need paper or a few lines of code. Task 7 is a design, and task 8 is a project with your own pictures.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Two thousand eggs — core"}</H3>
<Prose>You want to name the breed of a hen from a photograph of one egg. You have 200 hens of four breeds and ten eggs from each hen, and every egg was photographed once. A colleague shuffles the 2,000 pictures and holds out 500. “No egg is in both parts,” they say. (a) About how many of the held-out eggs come from a hen that also has eggs in training? (b) Write the split that you would use. (c) All the hens live on one farm and get the same feed. Does your split deal with that?</Prose>
<details><summary>Hint</summary><Prose>For (a), a held-out egg has no relative in training only if the other nine eggs of its hen were held out too.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Practically all 500. The chance that the other nine are held out as well is about 0.25⁹, or four in a million. (b) Draw a quarter of the hens of each breed and hold out all their eggs. The eggs of one hen resemble each other in shape, colour and spots, so the hen is the source, although no egg appears twice. (c) No. Every hen shares the farm, so no split of these pictures can say anything about another farm. You need eggs from a second one, and if that is where the classifier will be used, hold out farms.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. One picture by hand — core"}</H3>
<Prose>A network gives the scores 3, 1 and 0 for the classes cup, bowl and jug. The true class is bowl. (a) Compute the three shares and the cross-entropy. (b) Repeat with temperature 2. (c) Did the loss rise or fall? Would it go the same way if the true class were cup?</Prose>
<details><summary>Hint</summary><Prose>Divide the scores by 2 first. You need e³ = 20.09, e = 2.718, e^1.5 = 4.482 and e^0.5 = 1.649.</Prose></details>
<details><summary>Solution</summary><Prose>(a) The sum is 20.09 + 2.718 + 1 = 23.80, so the shares are 0.844, 0.114 and 0.042. The loss is −ln 0.114 = 2.17. (b) The scores become 1.5, 0.5 and 0; the sum is 4.482 + 1.649 + 1 = 7.131, so the shares are 0.629, 0.231 and 0.140, and the loss is −ln 0.231 = 1.46. (c) It fell, because the network is now less sure of a wrong answer. If the true class were cup, it would rise from −ln 0.844 = 0.17 to −ln 0.629 = 0.46. One temperature helps some pictures and hurts others, which is why it is fitted on many.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. What happens to the label? — core"}</H3>
<Prose>For each pair, say what the change does to the label: (a) mirror, for a chest X-ray with the label “heart on the usual side”; (b) a grey square over a random quarter of the picture, for a floor tile with the label “cracked” or “whole”; (c) all colours turned to grey, for “is this knight from the white or the black chess set?”; (d) a half turn, for an hourglass with the label “just started” or “finished”; (e) a change of brightness, for “was this taken by day or by night?”; (f) mirror, for a tree trunk with the label “moss on the north side”.</Prose>
<details><summary>Hint</summary><Prose>Ask what a careful person who sees only the changed picture would write down. For (f), ask it about the unchanged picture too.</Prose></details>
<details><summary>Solution</summary><Prose>(a) The picture now shows a heart on the other side, which is a real and rare condition. The label has to change with the picture, or you teach something false. (b) It depends on the label. A whole tile still looks whole. A cracked tile whose crack is covered looks whole too, and keeps the label “cracked”: the label can no longer be read. (c) Kept. The difference is light against dark, and that survives in grey. (d) It turns one label into the other, because all the sand is now in the opposite half. Halfway through, the picture would look odd either way. (e) Small changes keep it, large ones remove it. The strength has to be checked by eye. (f) Nothing changes, because the label could not be read before either: nothing in a picture of a trunk says where north is. No augmentation repairs a label that the picture does not show.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Two suspects — core"}</H3>
<Prose>A classifier sorts recycling. It calls 30 of 100 glass bottles plastic. A colleague opens the 30 wrong pictures and reports: “18 of them have a paper label. The labels are to blame.” Someone has marked all 100 pictures:</Prose>
<Table caption="100 glass bottles, all pictures marked." headings={['Light', 'Paper label', 'Pictures', 'Called plastic']} rows={[['from behind', 'yes', '24', '12'], ['from behind', 'no', '16', '8'], ['from the front', 'yes', '36', '6'], ['from the front', 'no', '24', '4']]} />
<Prose>(a) Is the colleague right? (b) What do the numbers say about the light? (c) Is that proof? Name one further test.</Prose>
<details><summary>Hint</summary><Prose>Work out the share called plastic with a label and without one, then do the same for the light.</Prose></details>
<details><summary>Solution</summary><Prose>(a) No. With a label it is 18 of 60, without one 12 of 40, and both are 0.30. Most wrong pictures show a label because most bottles have one. (b) From behind it is 20 of 40, or 0.50; from the front 10 of 60, or 0.17. The two shares are the same with and without a label. (c) No. The bottles lit from behind may differ in something else that nobody marked, such as the colour of the glass or the camera. Photograph the same bottles twice, with the light in front and behind, and change nothing else.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Nothing on the shelf — main task"}</H3>
<Prose>Add a sixth class, “nothing”, to the shelf pictures. <Id>{"make_set"}</Id> draws a bare surface when you pass <Id>{"show_object=False"}</Id> and one existing kind, for example <Id>{'["mug"]'}</Id>; then set the label to 5 yourself. (“nothing” is not a kind it knows.) Before you run anything, write down: what is the source to split by for a picture with no object? Which seed will you pass, and why not 101? Do you expect the five-class network to be unsure about such pictures? Which weak model might do well on the new class? Then train six classes and compare.</Prose>
<details><summary>Hint</summary><Prose>What does a call with the same seed repeat? And what happens to the colours of a surface when no glaze is there?</Prose></details>
<details><summary>Solution</summary><Prose>The source is the session: one surface, one tint and light, one part of the photograph. Every number in <Id>{"make_set"}</Id> depends on the seed, so with 101 you would get the very patches on which the training objects stand. The empty class would then be the training pictures with the object removed. Take a seed that no other set uses, and the region of the set that you are adding to. The five-class network has to name something. We gave 160 empty surfaces to our ten trained networks, and they were much less sure than usual: the largest share was 0.56 to 0.70 on average, against more than 0.9 with an object. But 2 to 21 of 100 empty pictures still got a name with more than 0.9, so low confidence alone does not catch them all. Report how often each name comes up and with which confidence. The colour histogram may do well on “nothing”, because an empty surface has one tint while nearly every other picture also has a glaze. That is a true cue here, not a shortcut: an empty shelf really has no second colour. It would become a shortcut if you photographed all empty shelves in one room. Draw at least 40 empty sessions and train with <Id>{"classes=6"}</Id>. Success is recall on “nothing” measured on the validation region, and the recall of the other five should not fall by more than your seeds differ.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. The score that fell — main task"}</H3>
<Prose>A script prints this for flower photographs, 5 pictures from each of 300 plants, 3 species:</Prose>
<CodeBlock kind="output" language="text" filename="flowers.log">{`mean and spread of the colours: from all 1500 pictures
split: 1200 training pictures, 300 test pictures, shuffled
learning rate 0.0003   test 0.951
learning rate 0.001    test 0.963
learning rate 0.003    test 0.970   <- saved as final model
reported score: 0.970`}</CodeBlock>
<Prose>In the first week of use, 0.78 of the answers are right. Find three faults in how the pictures were used, and one in how the learning rate was chosen. Which one probably matters most? What can you not conclude from the 0.78?</Prose>
<details><summary>Hint</summary><Prose>Go line by line and ask what the test pictures have already influenced. Then look at where the best rate stands among those tried.</Prose></details>
<details><summary>Solution</summary><Prose>(1) The split is by picture, so nearly every test plant also has pictures in training. (2) The learning rate was chosen on the test pictures, so the reported 0.970 is the best of three and there is no untouched set left. The search has a fault of its own: the best rate is the largest one tried, so a better one may lie beyond it, and one run per rate cannot tell 0.963 from 0.970. (3) The mean and spread include the test pictures. The first is probably the largest: it lets the network recognise single plants. The third, with 1,500 pictures and six numbers, hardly matters in size, but it is still wrong. To repair it, split by plant into three parts, choose on validation and open the test once. The 0.78 does not prove that the split caused the whole drop. The pictures in use may also differ in camera, light or season. A new test split by plant would show how much of the gap is due to the split.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Design a swap test — stretch"}</H3>
<Prose>A bird classifier was trained on photographs from gardens. You suspect that it names great tits by the feeder they sit on. Design a swap test: which pictures, how many sources, what you hold constant, what you compare, and which result would clear the model. You may not edit pictures by computer in the first version. Then say what editing would add and what it could spoil.</Prose>
<details><summary>Hint</summary><Prose>You need both rare corners: the bird without the cue, and the cue without the bird.</Prose></details>
<details><summary>Solution</summary><Prose>Collect great tits away from any feeder and other species <em>on</em> that kind of feeder, each from at least a few dozen separate visits and several gardens. Keep distance, light and camera as similar as you can, and add great tits on feeders and other birds away from them as the usual corners. Compare the recall for great tits with and without a feeder, and how often other birds are called “great tit” with and without one, with intervals that draw visits again and not pictures. The model is cleared of <em>this</em> cue if neither number moves by more than an amount you fixed beforehand. An interval that merely includes zero, from ten visits, clears nothing. Editing lets you move the same bird from feeder to branch, so that pose and light stay exactly the same. But the cut edges and the filled-in background are new cues of their own. Include edited pictures whose background was replaced by one of the same kind, to see what editing alone does.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Your own shelf — project"}</H3>
<Prose>Photograph household things of three or four kinds: at least 12 objects of each kind, three or more pictures of each object, in at least three places. Leave out people, screens and papers with names on them. Build a classifier with a probe on pretrained features and write the one-page report of section 12.</Prose>
<Prose>Check yourself: (1) your table has columns for object and place; (2) no object is on two sides of the split; (3) there are two weak baselines beside the probe; (4) every kind appears in every place, or a swap test shows what happens where it does not; (5) you have looked at every wrong picture and at as many right ones; (6) the interval is over objects; (7) the last line says what your pictures cannot show. There is no target score. A 0.75 that you can defend is a better result than a 0.98 that you cannot.</Prose>
<details><summary>Hint</summary><Prose>With so few objects, one split is a matter of luck. Hold out each fold of objects in turn, as <Id>{"GroupKFold"}</Id> does in <Id>{"labels.py"}</Id>, and keep the third place aside as a test until the end.</Prose></details>
<details><summary>What a good report looks like</summary><Prose>It names the number of objects before the number of pictures. Its interval is wide, because 12 objects of a kind are few, and it says so. It shows at least one mistake with a cause that was tested, not guessed. And it compares places: if the score in the third place is much lower, that is the finding, and the next step is more places rather than another network.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://cs231n.github.io/classification/">Stanford CS231n, Image Classification</a>. Nearest neighbours on real small photographs, and choosing settings on validation. Goes with sections 2 and 3.</li>
<li><a href="https://visionbook.mit.edu/">Torralba, Isola and Freeman, Foundations of Computer Vision</a>, free online. The chapters on object recognition and on dataset bias go further than sections 1 and 10.</li>
<li><a href="https://d2l.ai/chapter_computer-vision/index.html">Dive into Deep Learning, Computer Vision</a>. Augmentation and fine-tuning with runnable code on photographs.</li>
<li><a href="https://arxiv.org/abs/2004.07780">Geirhos and colleagues, Shortcut Learning in Deep Neural Networks</a>. A readable survey of models that were right for the wrong reason.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/1902.00423">Barz and Denzler (2019)</a>: near-copies in CIFAR-10 and CIFAR-100, section 2.</li>
<li><a href="https://arxiv.org/abs/1902.10811">Recht, Roelofs, Schmidt and Shankar (2019)</a>: new test sets for CIFAR-10 and ImageNet.</li>
<li><a href="https://arxiv.org/abs/2006.07159">Beyer and colleagues (2020)</a>: ImageNet’s validation pictures labelled again, section 1.</li>
<li><a href="https://arxiv.org/abs/1710.09412">Zhang and colleagues (2017), mixup</a>, and <a href="https://arxiv.org/abs/1909.13719">Cubuk and colleagues (2019), RandAugment</a>: section 5.</li>
<li><a href="https://arxiv.org/abs/2103.00020">Radford and colleagues (2021), CLIP</a>: the pretrained encoder, and probes by logistic regression.</li>
<li><a href="https://arxiv.org/abs/2202.10054">Kumar and colleagues (2022)</a>: probes and fine-tuning on ten changed test sets, sections 6 and 9.</li>
<li><a href="https://arxiv.org/abs/2508.10104">DINOv3 (August 2025)</a>: the comparison of encoders in section 6.</li>
<li><a href="https://pytorch.org/blog/how-to-train-state-of-the-art-models-using-torchvision-latest-primitives/">PyTorch blog (2021)</a>, <a href="https://arxiv.org/abs/2110.00476">Wightman and colleagues (2021)</a> and <a href="https://arxiv.org/abs/1906.06423">Touvron and colleagues (2019)</a>: training recipes, and the size of objects in random crops, section 7.</li>
<li><a href="https://arxiv.org/abs/1706.04599">Guo and colleagues (2017)</a>, <a href="https://arxiv.org/abs/1906.02530">Ovadia and colleagues (2019)</a> and <a href="https://arxiv.org/abs/1903.12261">Hendrycks and Dietterich (2019)</a>: temperature, confidence on changed data, and the standard set of changes, section 9.</li>
<li><a href="https://arxiv.org/abs/1902.10178">Lapuschkin and colleagues (2019)</a>, <a href="https://arxiv.org/abs/1807.00431">Zech and colleagues (2018)</a>, <a href="https://arxiv.org/abs/1807.04975">Beery, Van Horn and Perona (2018)</a> and <a href="https://arxiv.org/abs/2006.09994">Xiao and colleagues (2020)</a>: the horse tag, hospitals, camera traps and backgrounds, section 10.</li>
<li><a href="https://arxiv.org/abs/2103.14749">Northcutt, Athalye and Mueller (2021)</a> and <a href="https://arxiv.org/abs/1911.00068">Northcutt, Jiang and Chuang (2019)</a>: wrong labels in test sets, and finding them, section 11.</li>
<li>Handwritten digits: <a href="https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits">Alpaydin and Kaynak, UCI Machine Learning Repository</a>, CC BY 4.0. Surfaces: brick, grass and gravel shipped with <a href="https://scikit-image.org/docs/stable/api/skimage.data.html">scikit-image</a>, all CC0. <a href={files + 'data-provenance.md'}>About the data</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say what a label claims and choose between one name and yes-or-no answers; split pictures by their source; build up from blind baselines to a small network, a probe and fine-tuning on one fixed split; judge an augmentation first by argument and then by measurement; trace a mistake to a cause and test it; check confidence on clean and changed pictures; expose a shortcut with a swap test; and audit an answer key.</Prose>
<Prose>Related lessons: <a href={topic('landmark-architectures-lenet-alexnet-vgg-resnet-efficientnet')}>Landmark Architectures</a> and <a href={topic('vision-transformers-vit-deit-swin-dinov2')}>Vision Transformers</a> open up the networks that were used here as given. <a href={topic('calibration-conformal-prediction')}>Calibration & Conformal Prediction</a> turns confidence into something you can act on. <a href={topic('cross-validation-hyperparameter-tuning', '#3-choose-splits-that-match-the-future-use')}>Cross-Validation & Hyperparameter Tuning</a> continues with splits by group.</Prose>
<Prose>Lessons that build on this one: <a href={topic('object-detection-yolo-detr-rt-detr')}>Object Detection</a> asks where the mug is, and how many there are. <a href={topic('clip-language-supervised-visual-learning')}>CLIP</a> lets you name the classes in words. <a href={topic('self-supervised-vision-an-overview-mae-dino-simclr-clip')}>Self-Supervised Vision</a> shows how features are learned without labels. <a href={topic('medical-imaging-segmentation-detection-classification', '#3-one-patient-many-pictures')}>Medical Imaging</a> splits by patient, and <a href={topic('synthetic-data-generation-for-training')}>Synthetic Data Generation for Training</a> asks when generated pictures like ours can stand in for real ones.</Prose>
</section>
</div> };
