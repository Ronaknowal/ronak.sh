import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { ClipsFigure, ClosestFigure, CorrectionFigure, FoundFigure, GrowFigure, MeaningsFigure, MemoryFigure, ModelFigure, PromptsFigure, ResultsFigure, RowFigure, SmallCupFigure, StagesFigure } from '../../components/lesson-labs/promptable-segmentation-reading-flow/PsFigures.jsx';
import { ClickLab, MeantLab, MemoryLab } from '../../components/lesson-labs/promptable-segmentation-reading-flow/PsLabs.jsx';
import { Table } from '../../components/lesson-labs/promptable-segmentation-reading-flow/PsShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/promptable-segmentation/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;
const SEG = 'semantic-instance-panoptic-segmentation';

const headings = ['1. An outline on request', '2. One click, several right answers', '3. Look once, answer many clicks', '4. Learning from pretend clicks', '5. Score the choice, not only the masks', '6. A model that helps to label its own training pictures', '7. Follow an object through a clip', '8. What is available, December 2026', '9. Practice', 'Further learning', 'Technical references', 'Readiness and next study'];
export const sections = headings.map(title => [title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), title]);

export default { title: 'Foundation Models for Segmentation (SAM, SAM 2)', readTime: '~75 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="ps-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Masks, mask IoU and Dice, as in Semantic, Instance & Panoptic Segmentation; queries, keys and values, as in Self-Attention & Multi-Head Attention; positions in a picture, as in Digital Images, Sampling, Color & Geometric Transforms. Helpful: Vision Transformers: ViT, DeiT, Swin & DINOv2, and Object Detection (YOLO, DETR, RT-DETR) for the boxes in section 6.">Get an outline from a click; work out what a click leaves open; score a model when several answers are right; and carry an outline through a clip.</LessonIntro>

<Prose>A café has a camera above its tables. The owner opens a picture on a screen, points at a cup and clicks on the pale patch of foam. “Outline that, please.” The program has to answer at once. But what is “that”: the foam, the coffee, or the cup?</Prose>
<Prose opening="route">For a first pass, read sections 1 to 3, the first half of section 4, and sections 5 and 7. Run <Id>{"meanings.py"}</Id> on the way. The second half of section 4 and section 6 explain how such models get their scores and their training masks. Read section 8 before you choose a model.</Prose>
<MeaningsFigure />
<Prose>All three outlines are sensible answers. The table is drawn by a program, like every picture in this lesson, so the outlines are exact. No picture on this page was made by SAM: its weights were not available here. What SAM does is taken from its authors’ papers and code. What we measure comes from small programs of our own.</Prose>

<H2>{headings[0]}</H2>
<Prose>In <a href={topic(SEG)}>Semantic, Instance & Panoptic Segmentation</a> the machine had a list of classes, and it labelled every pixel with one of them. That fails as soon as someone wants an outline of a thing that is not on the list. Here the list is gone. A person says which thing is meant, and the answer is one mask for that thing, a grid of yes and no.</Prose>
<Prose>The request is called a <strong>prompt</strong>. In a language model a prompt is text. Here it is mostly something you do on the picture:</Prose>
<PromptsFigure />
<ul>
<li><strong>A click</strong> on the thing you want. It is quick, and it says the least.</li>
<li><strong>A click “not this”</strong> on something the outline should leave out. It repairs a first answer.</li>
<li><strong>A box</strong> round the thing. It takes longer than a click and says how large the thing is.</li>
<li><strong>A rough mask</strong>, usually the model’s own earlier answer, to be improved.</li>
</ul>
<Prose>Newer models also accept a few words; section 8 comes back to that. A click or a box gives you a mask and not a name. The model never says “cup”.</Prose>
<Prose>This job is older than neural networks. The simplest tool <strong>grows a region</strong>: start at the clicked pixel, and keep adding neighbours whose colour is close enough. “Close enough” is one number, the tolerance.</Prose>
<GrowFigure />
<Prose>The click is on the coffee, and the wish is the coffee with its foam. (Holes in a grown region are filled. The tolerance is a distance in Lab, a colour space in which equal steps look roughly equally large.) On the plain table all three tolerances do well. On the striped one the smallest stops at the first stripe, with an IoU of 0.07. A larger one gets across the stripes, but on another table it may also run through a weak edge.</Prose>
<Prose>For a box there are old methods as well. <strong>GrabCut</strong> treats everything outside the box as background. Inside, it describes object and background by a few typical colours each, and looks for a cut between them that follows strong edges. Such tools set the bar. A trained model is worth its cost only where it beats them.</Prose>
<FlowCheck prompt="A box is drawn round the whole cup. Which of the three outlines of the opening picture does it still allow?"><Prose>Strictly, only the whole cup touches all four sides of the box. A box therefore leaves far less open than a click. It can still be unclear: for a picture on a wall, does the box mean the picture or the picture with its frame?</Prose></FlowCheck>

<H2>{headings[1]}</H2>
<Prose>To calculate with the owner’s click, take a cup small enough to count. It has ten rows of ten pixels.</Prose>
<SmallCupFigure />
<Prose>We need a rule for which masks count as right. Ours is: the part under the click together with everything inside it, or any larger part of the same object together with everything inside it. For a click on the foam this gives a <strong>valid list</strong> of three masks. For a click on the china it gives one, the whole cup. The rule is our choice. Someone might want the china without the coffee, or all cups at once; in this lesson such a wish counts as a miss.</Prose>
<Prose>Now suppose that of all people who click on the foam, one third want the foam, one third the coffee and one third the cup. A program must hand over one mask. Compare the masks with <a href={topic(SEG, '#mask-iou-and-dice')}>mask IoU</a>, the shared pixels divided by the pixels in either. Foam and coffee share 4 of 16 pixels, so their IoU is 0.25. Foam and cup have 4/40 = 0.10, coffee and cup 16/40 = 0.40. A perfectly drawn coffee mask then reaches, on average,</Prose>
<Equation>{"\\tfrac13(0.25+1+0.40)=0.55"}</Equation>
<Prose>The foam mask averages 0.45 and the cup 0.50. So 0.55 is the most that a single answer can reach here, although every outline is perfect. <strong>The missing 0.45 is not poor drawing. It is what the click did not say.</strong></Prose>
<Prose>What is lost depends on the click and on what people want. <strong>How well can one answer do when nobody says which mask is meant?</strong> Click on other parts of the cup, and change the share of people who want the whole of it. The smaller masks on the list share the rest equally.</Prose>
<MeantLab />
<Prose>With most people wanting the cup, the cup becomes the best answer. On the china nothing is open. Click on the coffee and set the slider to 50%: two masks are on the list, both average the same, and no choice is better than the other.</Prose>
<Prose>The white frames show another way to a single answer. For each pixel, count the wishes that include it, and keep the pixels with more than half. The foam is in all three wishes, the rest of the coffee in two thirds, the china in one third. Cut at one half, and exactly the coffee mask is left. With masks inside one another, such a cut always returns one of them, because the share can only fall on the way outwards. The uncut average, in contrast, is a blurred picture that nobody asked for.</Prose>
<Program file="meanings.py" />
<Output file="meanings.py output">{`pixels: {'foam': 4, 'coffee': 16, 'cup': 40}

answer    IoU if the wish was foam, coffee, cup    average
equal wishes
  foam    1.00   0.25   0.10   0.450
  coffee  0.25   1.00   0.40   0.550
  cup     0.10   0.40   1.00   0.500
10%, 20%, 70%
  foam    1.00   0.25   0.10   0.220
  coffee  0.25   1.00   0.40   0.505
  cup     0.10   0.40   1.00   0.790

share of wishes that include a pixel, row 4: 0.00 0.33 0.67 1.00 1.00 0.67 0.33 0.33 0.33 0.00
cut at 0.2: 40 pixels, the cup mask
cut at 0.5: 16 pixels, the coffee mask
cut at 0.9: 4 pixels, the foam mask`}</Output>
<Prose>Look at the last three lines. Cut the same average lower, at 0.2, and you get the cup; cut it higher, at 0.9, and you get the foam. One soft answer, cut three times, holds all three meanings. Keep this in mind: it is a cheap rival for what comes next.</Prose>
<Prose>The way out that SAM takes is to stop asking for one mask. It hands over three and lets the person, or the next program, pick. In its authors’ words, the task is to return a <strong>valid</strong> mask for any prompt, one that is sensible for at least one thing the prompt could mean.</Prose>

<H2>{headings[2]}</H2>
<Prose>A person clicks, looks, and clicks again. The answer has to come within a moment, yet understanding a picture takes a large network. SAM (April 2023) splits the work into two parts of very different size.</Prose>
<ModelFigure />
<Prose>The <strong>picture encoder</strong> runs once per picture. In SAM it is a <a href={topic('vision-transformers-vit-deit-swin-dinov2')}>vision transformer</a>. It turns 1024 × 1024 pixels into a grid of 64 × 64 places with 256 numbers each. That grid is kept. A click has no influence on it.</Prose>
<Prose>The second part runs for every prompt, and it is small. The authors measured about 50 milliseconds in a web browser on an ordinary processor, once the grid is there. The encoder is not part of that time. Follow a click through the lower half of the drawing:</Prose>
<ol>
<li>The click becomes a <strong>token</strong>, a list of 256 numbers: a code for its position plus a learned code for its kind (wanted, not wanted, corner of a box).</li>
<li>Next to it stand a few learned tokens that are the same for every picture: one for each mask to be made, and one for the scores.</li>
<li>Tokens and grid exchange information by <a href={topic('self-attention-multi-head-attention')}>attention</a>, in both directions, two rounds. The tokens read the grid. The grid also reads the tokens, so every place learns about the click.</li>
<li>The grid is enlarged, and each mask token is turned into a list of weights. Weights times the numbers at a place, added up, give a score for that place. Above zero, the place is in the mask.</li>
</ol>
<Prose>Why must the grid read the click as well? Take one row of ten pixels through a cup and, further right, through a second cup. Each pixel has four numbers: is it china, coffee, foam, and does it belong with the click? I chose features and weights by hand to make the point.</Prose>
<RowFigure />
<Prose>Take pixel 4, coffee of the clicked cup, with the weights for “whole cup”: 4 for coffee and 4 for belonging with the click, minus the constant 6, makes 2. That is above zero, so the pixel is marked. The coffee of the other cup gets 4 − 6 = −2 and is not. The three first sets of weights cut three masks from the same row of numbers. The last set ignores the fourth number, and both cups are marked. Weights alone can say “coffee”; only a grid that has seen the click can say “this coffee”.</Prose>
<Prose>Comparing one vector with every place to get a mask is not new. The queries in <a href={topic(SEG)}>Segmentation</a> did it too. There, each query found an object by itself. Here the click decides.</Prose>
<Prose>One practical trap is the position. Our clicks are edge coordinates, where the first pixel has its centre at (0.5, 0.5), as explained in <a href={topic('digital-images-sampling-color-geometric-transforms', '#4-where-is-a-pixel-edge-and-index-coordinates')}>Digital Images</a>. SAM’s code first scales a click to its input size and then adds 0.5 itself, so it expects pixel numbers that start at 0. The error is at most half a pixel, but it is easy to avoid.</Prose>
<FlowCheck prompt="You want masks for 40 clicks on one photograph. What has to be computed 40 times, and what once?"><Prose>The encoder runs once. The exchange, the enlarging and the weights run 40 times. The second round of the exchange cannot be shared between clicks, because the grid it works on has already read the click.</Prose></FlowCheck>

<H2>{headings[3]}</H2>
<Prose>No one records millions of real clicks. What exists are pictures with masks, and a click can be made from a mask: choose a pixel inside it. To train a correction, compare the first answer with the wanted mask, and put the next click where they differ: a “wanted” click in a missing piece, a “not this” click in a piece that is too much.</Prose>
<CorrectionFigure />
<Prose>This is one of our own small networks from section 5, on a table it was not trained on. The wish was the foam, and the first answer was the whole cup. Coffee and china are too much, so the next click says “not this” on the coffee. By our rule only the foam is left now, and a person would see that. The network’s answer shrinks, but to something between coffee and foam, with an IoU of only 0.24. <strong>A correction is one more hint, not a command.</strong> One picture is one case, so look at the averages over all test clicks for two wishes. We trained two kinds of network: the one drawn here gives three masks for a first click, the other always gives one. Where there are three, the table counts the one the network itself picks as best.</Prose>
<Table caption="IoU with the wanted mask, first pair of trainings" headings={['Wish', 'Network', 'First click', 'One correction', 'Two corrections']} rows={[
  ['foam', 'three outputs', '0.16', '0.38', '0.45'],
  ['foam', 'one output', '0.31', '0.54', '0.64'],
  ['whole cup', 'three outputs', '0.93', '0.89', '0.89'],
  ['whole cup', 'one output', '0.77', '0.90', '0.94'],
]} />
<Prose>For these two wishes the network with one output uses corrections better. After two of them it was ahead in all three pairs of trainings. With three outputs, corrections even hurt the whole cup a little, each time. We did not test why. For coffee, plates and spoons the two kinds were close, apart from coffee in the second pair: 0.80 with one output, 0.72 with three. And for the foam an old method beats both: a region grown from the first click alone has 0.82.</Prose>
<Prose>For the first click there is a problem. The training mask is one of several right answers, and the model gives three masks. If all three were pulled towards the wanted one, they would end up the same. SAM’s rule is simple: compute the loss of each mask, and <strong>correct only the one with the lowest loss</strong>.</Prose>
<ClosestFigure />
<Prose>Here the wish was the coffee. The second output is nearest, so it is pushed further towards coffee, and the other two are left alone. When the next person wants the cup, another output may be nearest. In time the outputs can specialise, and nobody has to tell them on what. SAM’s authors chose three because the whole, a part, and a part of that part cover most cases. With more than one prompt, say two clicks, less is left open. SAM then gives a single mask, from a fourth, separate output. In the paper it never does so for a single prompt, and a box alone is a single prompt. Our network differs here: it uses its fourth output after a second click and also for a box.</Prose>
<Prose>Which of the three should be handed over when the user wants only one? Nobody has said which was meant. So the model has one more output for each mask, its <strong>own score</strong>: a guess of that mask’s IoU with the wanted mask. The mask with the highest own score is delivered. In papers it is called “predicted IoU”.</Prose>
<H3>{"Deeper: what the own score learns"}</H3>
<Prose>This half can wait until you have read section 5. The own score is trained on the measured IoU, by squared error. Two versions of the rule are in use: train the score of the corrected mask only, or the scores of all three. The published training settings of SAM 2.1 use all three, and so does our network.</Prose>
<Prose>Take that rule and the small cup with equal wishes. A perfect foam mask meets IoU 1, 0.25 or 0.10, each a third of the time. The guess with the smallest average squared error is the mean, 0.45. For a perfect coffee mask it is 0.55, and for a perfect cup 0.50. So the lowest own score goes to a mask without any fault. <strong>The own score mixes two questions: how good is this outline, and how likely is it the one that was meant?</strong> A low value alone does not tell you which of the two is the reason.</Prose>
<Prose>The form of the error matters too. SAM 2.1’s settings use the absolute error, and its best guess is the middle value: 0.25 for the foam, 0.40 for the coffee, and 0.40 for the cup. In both cases the numbers follow from the wishes in the training data. Other data, with more people who mean the whole object, give other scores for the same outlines.</Prose>
<Prose>For the mask itself, SAM uses 20 parts focal loss and one part <a href={topic(SEG, '#dice-loss')}>Dice loss</a>. Focal loss is cross-entropy with less weight on pixels that are already clearly right; <a href={topic('loss-functions-ce-mse-focal-contrastive-triplet')}>Loss Functions</a> derives it. Our small network does the same.</Prose>

<H2>{headings[4]}</H2>
<Prose>A model answers the click on the foam. The person wanted the cup. Is a perfect outline of the coffee right, wrong, or half right? The answer depends on the rule, and three rules are in use:</Prose>
<Table caption="Three ways to score one click" headings={['Score', 'Masks allowed', 'How it works', 'What it asks']} rows={[
  ['closest valid', '1', 'IoU of the delivered mask with the valid mask it fits best', 'Is the outline that of some sensible thing?'],
  ['wanted', '1', 'IoU of the delivered mask with the wanted mask, averaged over the wishes', 'Does one answer please the person?'],
  ['best of three', '3', 'for each wish, the IoU of the best of three masks', 'Is the right mask among those on offer?'],
]} />
<Prose>On the small cup with equal wishes, a perfect coffee mask scores 1.00 for “closest valid” and 0.55 for “wanted”. The perfect trio of foam, coffee and cup scores 1.00 for “best of three”. Nothing about the drawing differs between these numbers.</Prose>
<Prose>“Best of three” is not a trick. In a tool that shows three masks, a person really does pick. But in the score the pick is made by the truth, which never errs, and three tries beat one try almost by themselves. So <strong>compare it only with other sets of three.</strong> SAM’s paper shows how much hangs on this. Against an older click model, RITM, on 23 data sets with one click in the middle of the object, the mask that SAM picked itself was ahead on 16. With the best of its three picked by the truth it was ahead on all 23. The authors also showed the masks to people, who gave SAM’s mean ratings between 7 and 9 out of 10, even where the IoU was low: the outline was good, but it was of something else.</Prose>
<Prose>Now the small promptable model from <Id>{"promptable.py"}</Id>. It has the two parts of section 3 and 482,405 numbers, and it learned from 4,000 drawn tables with pretend clicks. The pixel of a click was drawn before the wish, and each valid mask was wished for equally often. We trained it in two ways, three times each: with <strong>one output</strong>, always corrected towards the wish (it also serves boxes and second clicks, so it gets more training than any one of the three), and with <strong>three outputs</strong>, of which only the closest is corrected. The tables below come from 400 other drawings with 1,506 clicks, one on every visible part, scored once. A score is an exact average over all valid wishes, so no luck enters there. Each cell gives plain / striped tables; for the networks it is the mean of three trainings. (An earlier trial training was too slow. We stopped it before anything was scored, and shortened the training for both ways.)</Prose>
<Table caption="Closest valid (1 mask)" headings={['Method', 'china', 'coffee', 'foam', 'plate', 'spoon']} rows={[
  ['blind disc', '0.38 / 0.38', '0.53 / 0.52', '0.63 / 0.64', '0.45 / 0.47', '0.11 / 0.11'],
  ['grown region', '0.83 / 0.79', '0.96 / 0.92', '0.91 / 0.89', '0.89 / 0.86', '0.76 / 0.67'],
  ['one output', '0.93 / 0.92', '0.85 / 0.85', '0.80 / 0.80', '0.97 / 0.96', '0.91 / 0.87'],
  ['three outputs, own pick', '0.95 / 0.94', '0.96 / 0.95', '0.95 / 0.94', '0.98 / 0.97', '0.91 / 0.88'],
]} />
<Table caption="Wanted, equal wishes (1 mask)" headings={['Method', 'china', 'coffee', 'foam', 'plate', 'spoon']} rows={[
  ['best perfect outline', '1.00 / 1.00', '0.75 / 0.76', '0.59 / 0.59', '1.00 / 1.00', '1.00 / 1.00'],
  ['blind disc', '0.38 / 0.38', '0.44 / 0.44', '0.39 / 0.39', '0.45 / 0.47', '0.11 / 0.11'],
  ['grown region', '0.83 / 0.79', '0.73 / 0.71', '0.45 / 0.45', '0.89 / 0.86', '0.76 / 0.67'],
  ['one output', '0.93 / 0.92', '0.71 / 0.71', '0.52 / 0.51', '0.97 / 0.96', '0.91 / 0.87'],
  ['three outputs, own pick', '0.95 / 0.94', '0.74 / 0.74', '0.54 / 0.54', '0.98 / 0.97', '0.91 / 0.88'],
]} />
<Prose>Read the second table with its first row. On foam, 0.54 looks poor, but 0.59 is the most that one perfect outline can reach. That limit was built in by our drawing and our wishes. It tells you nothing about how well a network draws. The first table shows that the outlines themselves are good.</Prose>
<Prose>How much depends on the wishes? Take the same answers, and count them again for people of whom 70% want the whole cup.</Prose>
<Table caption="Wanted, 1 mask, plain and striped tables together: two kinds of wishes" headings={['Method', 'coffee, equal', 'coffee, 70% whole', 'foam, equal', 'foam, 70% whole']} rows={[
  ['best perfect outline', '0.75', '0.85', '0.59', '0.82'],
  ['blind disc', '0.44', '0.47', '0.39', '0.54'],
  ['grown region', '0.72', '0.65', '0.45', '0.28'],
  ['one output', '0.71', '0.69', '0.52', '0.50'],
  ['three outputs, own pick', '0.74', '0.82', '0.54', '0.74'],
]} />
<Prose>No outline has changed, and yet the network with three outputs rises and the grown region falls. The reason is a habit of its own score: it mostly hands over the whole cup, after 97 to 99% of the clicks on coffee and 79 to 85% of those on foam. That suits people who want the cup, and it fails those who want the foam, like the first answer in the drawing in section 4 with the added “not this” click. With another crowd the order of the methods can change.</Prose>
<Prose>The old method keeps up in places. On a click on the coffee on plain tables, a grown region is as good as the network with three outputs by “closest valid”, and by “wanted” with equal wishes it is level with the network with one output. By “closest valid” it is even ahead of that network on coffee and foam, plain and striped, by about 0.1 or a little less. It falls behind on china and spoons.</Prose>
<Prose>Next, all methods get three masks. The network with one output can take part too: its soft answer is cut at three levels, as in section 2. Three grown regions use three tolerances. Levels and tolerances were chosen on 300 separate tables.</Prose>
<Table caption="Best of three, equal wishes (3 masks)" headings={['Method', 'china', 'coffee', 'foam', 'plate', 'spoon']} rows={[
  ['three blind discs', '0.41 / 0.41', '0.49 / 0.48', '0.55 / 0.55', '0.49 / 0.51', '0.18 / 0.20'],
  ['three grown regions', '0.96 / 0.85', '0.79 / 0.77', '0.54 / 0.54', '0.99 / 0.90', '0.89 / 0.81'],
  ['one output, cut three times', '0.95 / 0.95', '0.90 / 0.89', '0.76 / 0.76', '0.98 / 0.97', '0.92 / 0.89'],
  ['three outputs', '0.96 / 0.95', '0.92 / 0.91', '0.82 / 0.81', '0.98 / 0.97', '0.92 / 0.89'],
]} />
<ResultsFigure />
<Prose>Only coffee and foam have more than one meaning, so look there. The three trained outputs are ahead of the cut answer in all three pairs of trainings, by 0.033, 0.036 and 0.036 over both places (95% intervals between 0.027 and 0.041, from drawing the test tables again; they do not cover new trainings). The lead is real here, but small. <strong>Most of the gain comes from being allowed three masks at all.</strong> On foam the network with one output goes from 0.52 with one mask to 0.76 with three cuts of the same answer.</Prose>
<Prose>Why does the cut work so well? After a click on the foam, the single output gives on average about 0.9 inside the foam, 0.65 in the rest of the coffee and 0.3 to 0.35 in the china. In section 2 the shares of the wishes were 1, 0.67 and 0.33. The network has learned something close to the average of the wishes, and the cuts take it apart again. (Before the test we had expected values near 0 and 1 instead, and then the cuts would have failed.) This depends on masks that lie inside one another. For two answers side by side, say a jacket or the bag in front of it, no cut can separate them, while three outputs can. We did not test that case. Three outputs also need no levels chosen on labelled pictures, and each has a score of its own.</Prose>
<Prose>All of this is about the <em>first</em> click. After two corrections the picture is different: in section 4 the network with one output is ahead for the foam and for the whole cup. So before you choose, ask how people will use the tool. If they look at several masks and pick, three outputs help. If they keep clicking until it fits, test that, because the score for one click does not show it.</Prose>
<Prose>On foam, three grown regions are no better than three blind discs: a region that starts in the foam has to cross into coffee and china to find the other meanings, and colour gives it no reason to stop at the right place. On plain china and plates, however, three tolerances do as well as any network.</Prose>
<Prose>Did the outputs share the work? In each training, yes. After a click on the foam every output was the closest for about a third of the wishes, and after a click on the coffee two of them for half each. Which number got which meaning changed from training to training. So never rely on “output 2 is the coffee”.</Prose>
<Prose>What if the person draws a box? Then little is left open, and one mask is enough. The network is the first training with three outputs; the one with one output is within 0.02 of it everywhere.</Prose>
<Table caption="IoU with the wanted mask, prompted by its exact box (1 mask)" headings={['Method', 'foam', 'coffee', 'whole cup', 'plate', 'spoon']} rows={[
  ['fill the box', '0.793 / 0.777', '0.782 / 0.780', '0.717 / 0.713', '0.785 / 0.783', '0.288 / 0.284'],
  ['ellipse in the box', '0.922 / 0.913', '0.955 / 0.954', '0.844 / 0.837', '0.964 / 0.963', '0.261 / 0.259'],
  ['GrabCut', '0.948 / 0.888', '0.967 / 0.921', '0.979 / 0.937', '0.985 / 0.977', '0.903 / 0.735'],
  ['our network', '0.739 / 0.734', '0.904 / 0.905', '0.966 / 0.955', '0.977 / 0.970', '0.914 / 0.893'],
]} />
<Prose>Here the old methods win more often than not. GrabCut is ahead of our network on foam, coffee and plates, and on plain cups. On foam and coffee even an ellipse beats it. The network is ahead on spoons and on striped cups. Round things on simple drawings suit these tools, and our network answers on a coarse grid of 32 × 32 places. Even a perfect mask, squeezed through that grid and back, reaches only 0.88 on spoons and 0.94 on foam; on coffee, cups and plates it keeps 0.98 or more. Photographs are a different test; this table only shows why the simple tools must be in it.</Prose>
<Prose>Last, the <strong>own scores</strong>. For the mask it hands over, the network with three outputs gives itself about 0.95 on plates, 0.91 on china, 0.78 on coffee and 0.66 on foam. Measured against the closest valid mask, all of these outlines are good, 0.94 or more. So the lower scores do not report bad drawing. They report doubt about the wish. As numbers they are not exact either: the IoU averaged over the wishes was 0.74 on coffee and 0.54 on foam, so the network trusts itself too much there.</Prose>
<Prose>In this lab you can click on four tables that were not used in training. The answers are saved from the first training with three outputs. (An own score can slightly exceed 1: it is a guess, not a measured IoU.) A click on the bare table also gets an answer, although no such click was ever in the training. <strong>Which masks does the network offer, and which one would it hand over?</strong></Prose>
<ClickLab />
<FlowCheck prompt="After one click on a book’s cover picture, an app reaches 0.97 by “closest valid” and 0.55 by “wanted”. Would you pay for sharper outlines, or change something else?"><Prose>Something else. The outlines already fit a sensible thing almost exactly; they are just often not the wanted thing. Let people see more than one outline, or ask them for a box or a second click. Better drawing could add at most about 0.03 to the first number, and it would hardly move the second.</Prose></FlowCheck>

<H2>{headings[5]}</H2>
<Prose><em>Fuller route.</em> Our network learned from 4,000 drawn tables, whose outlines cost nothing. Photographs do not come with outlines. Large collections had a few million masks, and most pictures in them were outlined only for a fixed list of classes. SAM’s authors used their own model to get more, in three stages.</Prose>
<StagesFigure />
<ul>
<li><strong>People draw, the model helps.</strong> Annotators clicked and corrected with an early model in the browser. The model was retrained on the new masks six times, and the time per mask fell from 34 to 14 seconds.</li>
<li><strong>People add what it missed.</strong> Masks of which the model was confident were filled in beforehand, and people outlined the rest. That took 34 seconds per mask again, because the easy things were done.</li>
<li><strong>Nobody draws.</strong> The model gets a grid of clicks and keeps what passes a few filters. This stage made 99.1% of the 1.1 billion masks that were released.</li>
</ul>
<Prose>At 14 seconds each, 1.1 billion masks would take one person about 4.3 million hours, more than two thousand working years. So the filters have to do what a person would have done. There are three. The <strong>own score</strong> must be at least 0.88. The mask must be <strong>stable</strong>: cut it a little higher and a little lower than usual, and the two results must have an IoU of at least 0.95. Take nine pixels with the values 3, 2.5, 2, 1.6, 0.6, 0.3, −0.4, −2 and −3. Four lie above 1 and seven above −1, so the stability is 4/7 = 0.57, and the mask is thrown out: its border lies in a region where the model cannot decide. Last, of masks with nearly the same box, only the one with the best score stays, as in <a href={topic('object-detection-yolo-detr-rt-detr')}>Object Detection</a>.</Prose>
<Prose>We can watch these filters at work with our own network and 200 new drawn tables, where the truth is known.</Prose>
<FoundFigure />
<Table caption="What the grid of clicks finds: share of true masks matched with IoU 0.75 or more" headings={['Filters', 'Masks kept', 'Kept and good', 'foam (80)', 'coffee (182)', 'whole cup (263)', 'plate (147)', 'spoon (85)']} rows={[
  ['own score and stability', '335', '99%', '0%', '0%', '62%', '82%', '39%'],
  ['own score only', '7,997', '15%', '14%', '85%', '98%', '100%', '99%'],
  ['stability only', '335', '99%', '0%', '0%', '62%', '82%', '39%'],
  ['neither', '9,935', '12%', '26%', '85%', '98%', '100%', '99%'],
]} />
<Prose>With both filters, almost every mask that is kept is good. But no coffee and no foam survives, although 85% of the coffees had been found. A collection made this way would teach the next model that cups have no contents, and a check of the kept masks would report 99%.</Prose>
<Prose>Part of this is our own doing. We took the stability limit over from SAM without tuning it, and it is far too strict for our network. The limit for the own score was chosen on 100 tables so that 90% of the kept masks are good; the stability test alone reached that, so the search stopped at its lowest value, 0.30, and the own score had nothing left to do. SAM’s limit of 0.88 would not have helped either: section 5 found own scores near 0.78 on good coffee masks and near 0.66 on good foam, because the wish was open. <strong>Limits belong to the model they were tuned for.</strong> Set them again, and look at what they throw away.</Prose>
<Prose>There is a second gap, before any filter. SAM lays 32 × 32 clicks over a picture. On a side of 1024 pixels they are 32 pixels apart. The handle of a spoon, 4 × 40 pixels, is hit by 0.16 clicks on average, a plate with a radius of 100 pixels by about 31. A thing that is never clicked cannot be filtered: it is missing, and nothing reports it. SAM’s authors therefore also ran the grid on enlarged parts of each picture.</Prose>
<Prose>How good were the automatic masks? Professional annotators corrected about 50,000 of them, on 500 pictures, and 94% had an IoU above 0.9 with the corrected version. Two things limit this figure: the people started from the model’s mask, and objects without any mask were not counted. Did the billion help? Trained on the automatic masks alone, SAM was only about 0.5 points of mean IoU (0 to 100) worse than with all three kinds. (Here and below, mean IoU is the average over single masks, since there are no classes. The Segmentation lesson averages over classes.) And one million pictures did about as well as eleven.</Prose>
<Prose>A model that is trained on its own answers can also learn its own mistakes. <a href={topic('semi-supervised-learning-label-propagation-self-training-co-training')}>Semi-Supervised Learning</a> treats that danger in general. What stood against it here were the people in the first two stages, and strict filters in the last.</Prose>
<FlowCheck prompt="A program reports that 98% of the masks it kept are correct. What does this not tell you?"><Prose>What it did not keep and what it never found. A filter that keeps only the easiest plates would reach 98% as well. Ask for the share of true objects that got a mask, by size and kind, on pictures that people have outlined completely.</Prose></FlowCheck>

<H2>{headings[6]}</H2>
<Prose>The café’s camera also records clips. Clicking on the cup in each of several hundred frames is no use. The owner wants to click once and have the outline follow. SAM 2 (July 2024) is built for this, and it treats a photograph as a clip with one frame.</Prose>
<Prose>The new part is a <strong>memory</strong>. After each frame the model stores the features of that frame together with the mask it gave. In the next frame every place looks into the memory: which stored places looked like me, and were they inside the mask? That is attention once more. The question is the query, the look of the stored places are the keys, and the stored mask is the value.</Prose>
<MemoryFigure />
<Prose>Do the numbers once. The new place has the query (2, 0). Multiplied with the three keys it scores 4, 0 and 2. Softmax turns this into shares of 0.867, 0.016 and 0.117. The first stored place was in the cup (1), the other two were not (0), so the place reads 0.867: very likely cup. A place that looks like the table, with the query (0, 2), reads 0.016. (Attention layers usually divide the scores by the square root of the key length first; that step is left out here.)</Prose>
<Prose>Now put a second, equal cup on the table. Its places have the same query, so they read 0.867 as well. <strong>Looks alone cannot tell twins apart.</strong> Something must also say where the cup was a moment ago.</Prose>
<Prose>Which frames should be stored? The clicked frame is the only one with a mask you can trust, but it grows old. The latest frame looks most like the next one, but its mask is only an answer, with whatever mistake it contains. SAM 2 keeps the clicked frames and the six most recent ones. Seven grids of 64 × 64 places with 64 numbers each make 1.8 million numbers, whatever the length of the clip.</Prose>
<Prose>To see what each choice does, here is a small matcher of our own. It compares fixed colours, a mean over a small and one over a wider neighbourhood, and measures positions from the centre of the cup. Nothing in it is trained, so this is a picture of <em>reading a memory</em> and not a small SAM 2. It gets four kinds of drawn clips with 16 frames each:</Prose>
<ClipsFigure />
<Prose>There are two baselines without a memory: leave the first mask where it is, and the <strong>cut-out</strong>, which slides the first cup’s own pixels over each new frame and stops where they fit best. All settings were chosen on 32 clips, one setting per rule for all four kinds. “Position ignored” was not tuned for itself: it takes the settings of “first + last 6” and leaves the position out. For “first frame” and “last answer” one setting ended at the largest value we tried, so a wider search might change them a little. The table comes from 100 other clips, 25 of each kind.</Prose>
<Table caption="Average IoU with the true cup while it is visible" headings={['What is kept', 'slide', 'turn', 'hide', 'twin', 'Hidden frames left empty']} rows={[
  ['no memory: copy the first mask', '0.047', '0.046', '0.067', '0.047', '0%'],
  ['no memory: cut-out', '0.936', '0.709', '0.518', '0.932', '55%'],
  ['first frame', '0.936', '0.758', '0.750', '0.587', '100%'],
  ['last answer', '0.847', '0.799', '0.667', '0.785', '100%'],
  ['first + last 6', '0.917', '0.811', '0.751', '0.882', '100%'],
  ['first + last 6, position ignored', '0.921', '0.819', '0.719', '0.177', '100%'],
]} />
<ul>
<li><strong>Slide.</strong> Nothing changes but the place, and no memory of many frames is needed. The cut-out and the first frame alone are slightly better than “first + last 6”, by 0.018 and 0.019.</li>
<li><strong>Turn.</strong> The first frame grows old. Newer frames help: “first + last 6” is 0.053 ahead of the first frame alone (95% interval 0.014 to 0.100). Between it and the last answer alone we found no difference.</li>
<li><strong>Hide.</strong> Every rule that reads a memory left all hidden frames empty. The cut-out still drew a cup in almost half of them.</li>
<li><strong>Twin.</strong> Without position the outline goes wrong: 0.177. With it, 0.882. The cut-out is better still, with 0.932, because its cup never changes.</li>
</ul>
<Prose>Keeping only the last answer has its own fault: a small mistake is stored, read, and made larger. On the sliding cup this rule averages 0.847 over the clip, but only 0.771 in the last three frames. So no choice wins everywhere. In this matcher with fixed colours, first and recent frames together were never far behind the best rule, and an old method without a memory was as good as any rule, or better, on two of the four kinds.</Prose>
<Prose>One number needs a warning. The first frame alone does badly on twins partly because one setting had to serve all four kinds. In a small trial before, a setting with a stronger weight on position gave it 0.85 on twins, but only 0.49 on turning cups. The clips you tune on decide such trade-offs.</Prose>
<Prose>Follow the outline frame by frame. The clips in this lab are among the 32 that were used to choose the settings. One clip is one case: on the turning cup shown here the first frame alone does well, although it was behind on average over 25. <strong>Which stored frames keep the outline on the cup?</strong></Prose>
<MemoryLab />
<Prose>SAM 2 answers the same question with trained parts. It predicts for every frame whether the object is visible at all, and says “not visible” instead of drawing something. It also stores a short summary of the object for each remembered frame. How well does it do? Averaged over 17 video data sets, with one click on the first frame, it reached 64.7 on a scale to 100; SAM’s mask handed to a separate tracker reached 56.7 or 56.9, depending on the tracker (table 4 of the paper). The scale, J&F, is the mean of the mask IoU and a score for the outline. It is not the <a href={topic(SEG, '#boundary-iou')}>boundary IoU</a> of the segmentation lesson.</Prose>
<Prose>The paper also names where SAM 2 fails: across cuts in a film, after an object has been hidden for long, in crowds, with thin things that move fast, and with neighbours that look alike. It handles each object separately, so nothing tells it that two outlines have swapped cups. The usual repair is another click on the frame where things went wrong.</Prose>
<Prose>One habit of video scoring deserves care. When the object is hidden and the answer is empty, the code of the well-known DAVIS benchmark counts that frame as fully right. That is fair, but a method that has lost the object for good collects these points too. Our table therefore keeps visible and hidden frames apart.</Prose>
<Prose>Two neighbours of this section: <a href={topic('optical-flow-video-understanding')}>Optical Flow & Video Understanding</a> follows single points and explains when a point counts as hidden. In <a href={topic('video-generation-architectures-training')}>Video Generation</a>, frames also look at earlier frames, but there in order to invent the next one.</Prose>

<H2>{headings[7]}</H2>
<Prose>These notes rest on papers, repositories and licence texts read on 24 December 2026. I found no newer release of this family on that day, which does not prove that there is none.</Prose>
<Table caption="The SAM family" headings={['Model', 'Ask with', 'What is new', 'Good to know']} rows={[
  ['SAM, April 2023', 'clicks, box, mask', 'three masks for one click, a model for things without a list', 'The largest encoder is slow without a graphics card. Its outlines miss fine structures, and it can add small loose pieces.'],
  ['SAM 2, July 2024, and 2.1, September 2024', 'the same, on any frame of a clip', 'memory over frames; one model for pictures and clips', 'On single pictures, over 23 data sets, 61.9 mean IoU with one click against 58.1 for SAM (table 5 of the paper). Trained on SAM’s pictures alone it reached 58.9, so most of the gain came with new data. About six times as fast on an A100 card.'],
  ['SAM 3, November 2025, and 3.1, March 2026', 'also a short phrase or an example box', 'finds all things that fit the phrase, in pictures and clips; 3.1 tracks several objects together', 'A phrase names what to find, so here the outlines do come with a meaning. For SAM 3 the weights must be requested.'],
]} />
<Prose>Did three years of work make a click clearer? In the SAM 3 paper’s comparison over 37 data sets (table 6), SAM 3 reaches a mean IoU of 66.1 with one click, and the large SAM 2.1 model 66.4. With five clicks it is 85.1 against 84.3. This fits section 2, in which one click leaves something open that no model can know. It does not prove that this is the cause.</Prose>
<Prose>Words do not end the matter either. Does “cup” include the saucer? For its test pictures SAM 3’s authors keep the answers of three people per phrase and count the best match among them. It is the question of section 5 again: how many right answers were allowed, and who chose?</Prose>
<Prose>What to expect from all of them:</Prose>
<ul>
<li><strong>No names from clicks.</strong> If you need “cup” or “plate”, another model must name the mask, for example one that compares pictures with words, as in <a href={topic('clip-language-supervised-visual-learning')}>CLIP</a>.</li>
<li><strong>Thin and intricate parts.</strong> A later model, HQ-SAM, was built because SAM’s masks were often not good enough there. Check wires, plant stems and lettering with <a href={topic(SEG, '#boundary-iou')}>boundary IoU</a> as well.</li>
<li><strong>Harder clips.</strong> The makers of MOSEv2, a video set with more hiding, crowds and bad weather, report that SAM 2 falls from 76.4 on the first version of their set to 50.9 on the second.</li>
<li><strong>Medical pictures.</strong> Scans differ from photographs in ways this page does not cover. See <a href={topic('medical-imaging-segmentation-detection-classification')}>Medical Imaging</a>.</li>
</ul>
<H3>{"Licences, faces and places"}</H3>
<Table caption="What you may use, and who is in the data" headings={['Item', 'Terms', 'Also']} rows={[
  ['SAM, SAM 2, SAM 2.1: code and weights', 'Apache 2.0', 'an open-source licence'],
  ['SAM 3, SAM 3.1', 'SAM License, text of 19 November 2025', 'not open source in the usual sense: it rules out military and some other uses, and whoever passes the material on must pass on the same terms. The text does not mention commercial use. Read it for your case.'],
  ['SA-1B: 11 million pictures, 1.1 billion masks', 'its own terms, for research', 'faces and number plates were blurred. Africa 2.8% of the pictures, low-income countries 0.9%'],
  ['SA-V: 50,900 clips', 'CC BY 4.0', 'filmed in 47 countries. The paper says that faces were blurred and that the people who filmed agreed to consent forms'],
]} />
<Prose>Blurring a face is not consent, and the paper does not say that everybody in the clips agreed to be filmed. The same holds for you: a tool that outlines a person in one click and follows them through a clip also makes it easy to cut someone out of a picture or to watch them. Whether you may do that is decided by law and by the people concerned, not by the model’s licence.</Prose>
<Prose>Measure on your own places and people. SAM’s authors compared masks of clothing by the perceived gender of the person. With one click the mean IoU was 76.3 ± 1.1 for feminine and 81.0 ± 1.2 for masculine presentation. With three clicks it was 90.7 ± 0.5 and 92.3 ± 0.4. The gap shrinks, but the intervals still do not meet. For SAM 2 and whole people in clips, one click gave 81.9 for men and 75.1 for women; the authors say that this is partly because the model often outlined a part instead of the person. With three clicks it was 95.1 and 94.1. An open question about what was meant can thus look like, or hide, a difference between groups.</Prose>
<Prose>If you have weights, these are the calls. I could not run them here.</Prose>
<Program file="use_sam2.py" />

<H2>{headings[8]}</H2>
<Prose>Work on paper or with the programs, then open the solution. Tasks 5 and 8 use section 6.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Which prompt? · core"}</H3>
<Prose>A greenhouse wants outlines. For each job choose a click, a box, words, or none of these, and say what your choice leaves open: (a) a gardener points at one leaf with brown spots and wants its area; (b) every tomato in a picture is to be counted, on thousands of pictures; (c) a worker marks a crate that stands behind another crate; (d) each pixel is to be labelled as plant, soil or path.</Prose>
<details><summary>Hint</summary><Prose>Ask who is there to point, how many things are wanted, and whether a name is needed.</Prose></details>
<details><summary>Solution</summary><Prose>(a) A click and, if needed, a “not this” click. It leaves open whether the spot, the leaf or the plant is meant, so the tool should offer several masks. A box round the leaf is just as good. (b) Nobody can click on thousands of pictures. Words (“tomato”) with a model that finds all matches, or a detector trained for tomatoes; both must be tested on hidden and unripe fruit. (c) A box or a click works, but it is open whether the mask should cover only the visible part. Agree on that before anyone starts. (d) None of these. It is a class map with a fixed list, the job of a semantic segmentation model. Clicks can help people to make its training masks.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Another nest · core"}</H3>
<Prose>A tailor clicks on a button (30 pixels) that sits on a pocket (120 pixels with the button) of a coat (1,000 pixels with both). From experience, 45% of such clicks mean the button, 35% the pocket and 20% the coat. Which single mask has the highest average IoU, and what is it? Which mask is left if you keep every pixel that is in more than half of the wishes?</Prose>
<details><summary>Hint</summary><Prose>First the three IoU values between the masks. For the second question, add up the wishes that include a pocket pixel outside the button.</Prose></details>
<details><summary>Solution</summary><Prose>The IoU values are 30/120 = 0.25, 30/1000 = 0.03 and 120/1000 = 0.12. The button averages 0.45 + 0.35 × 0.25 + 0.20 × 0.03 = 0.544, the pocket 0.45 × 0.25 + 0.35 + 0.20 × 0.12 = 0.487, the coat 0.256. The button is the best answer, at 0.544. A pocket pixel outside the button is in 35% + 20% = 55% of the wishes, so the cut at one half keeps the pocket. It returns one of the valid masks, but here not the one with the best average. The two ways of making one answer agreed for equal wishes; they need not agree in general.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Three claims in a leaflet · core"}</H3>
<Prose>A company compares its model with a rival on the same 500 pictures. (A) “One click, best of three masks: ours 0.81; one click, the rival’s single mask: 0.74.” (B) “One click, one mask handed over by each, clicks at the same places, same truth: ours 0.72, the rival 0.70; difference per picture +0.02, 95% interval 0.004 to 0.036.” (C) “One click: ours 0.69 with the click in the middle of the wanted object, the rival 0.60 with a random click inside it.” Which claim supports “ours is better”, and how strongly? What would repair the other two?</Prose>
<details><summary>Hint</summary><Prose>Write down for every number how many masks were allowed, who chose among them, and where the click was.</Prose></details>
<details><summary>Solution</summary><Prose>(B) is fair. It supports a small lead on pictures like these, for the mask that is handed over; it says nothing about other pictures or about each model’s other masks. (A) gives one side three tries and lets the truth pick. Give the best of three for both, or the delivered mask for both. (C) mixes the model with the place of the click. The middle of the wanted object also says more about what is wanted: the middle of a cup is rarely a click on its handle. Use the same clicks for both models. None of the claims says how several right answers were treated, so ask for that as well.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Who gets corrected? · core"}</H3>
<Prose>A picture of a desk lamp is used for training. The wish is the whole lamp. For one click the three outputs have mask losses 0.35, 0.50 and 0.30, their measured IoU values are 0.62, 0.41 and 0.70, and their own scores are 0.80, 0.50 and 0.55. All three scores are trained. Which mask is corrected? In which direction does each score move? Which mask would be handed over at this moment? And what happens to an output that is never the closest, in any training picture?</Prose>
<details><summary>Hint</summary><Prose>The choice of the corrected mask uses the loss; the choice of the delivered mask uses the own score.</Prose></details>
<details><summary>Solution</summary><Prose>The third mask is corrected, since 0.30 is the lowest loss. The scores move towards the measured IoU: the first down from 0.80 to 0.62, the second down from 0.50 to 0.41, the third up from 0.55 to 0.70. At this moment the first mask is handed over, although the third fits this wish better. An output that is never the closest gets no correction for its mask, so its masks stay as useless as they are, while its own score learns to be low. The model then really offers two answers. Count how often each output is the closest before you trust “three”.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Three plates and two hundred tiles · diagnose"}</H3>
<Prose>You run a grid of clicks with filters over a photograph of a kitchen. The list of masks contains one plate three times, and 200 single floor tiles. All masks have high own scores and sharp borders. For the plate and for the tiles: is this a mistake, which filter or setting is concerned, and what test tells you?</Prose>
<details><summary>Hint</summary><Prose>Duplicates are recognised by their boxes. Which of the filters knows what you need the masks for?</Prose></details>
<details><summary>Solution</summary><Prose>The plate: look at the three masks and compute the IoU of each pair. If they are nearly equal, the limit for duplicates was too generous; lower the box limit, or compare the masks themselves. If they are the plate, the plate with its food and the inner circle, they are three meanings and no mistake; keep one by a written rule. The tiles: each is a real object, clearly bounded, so the own score and the stability test are right to pass them, and raising those limits would remove other things first. If you need the floor as one piece, no filter helps, because none of them knows your purpose. A smallest allowed area or a wider grid gives fewer tiles, and it also loses small things that you may want. Test each setting on a few pictures that were outlined completely by hand.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. The bus and the two flags · apply"}</H3>
<Prose>(a) A bus drives behind a long building, turns there, and comes out showing its other side. (b) Two equal flags of one club cross each other and part again. For each clip say which frames the memory should hold, where the outline is likely to go wrong, and what you would do about it. (c) For clip (b), a memory holds three places: flag with key (1, 2), sky with (2, 1) and crowd with (0, 1); the values are 1, 0 and 0. What does a place with the query (1, 2) read? What does the same place on the other flag read?</Prose>
<details><summary>Hint</summary><Prose>Ask twice for each clip: does a stored frame show what comes out? And does the place before the event help after it?</Prose></details>
<details><summary>Solution</summary><Prose>(a) The clicked frame and the last visible frames all show the wrong side of the bus, and its last position does not help either. No choice of these frames is safe. A good system answers “not visible” behind the building; a person should click again when the bus comes out, and that frame then belongs in the memory. If roof or colours are the same on both sides, the earlier frames may be enough, but test it. (b) The looks are equal, so more frames do not help. The position from the last frames does, as long as the flags are apart. While they cross, the outline can jump. Check the first frame after they part and click there if needed, or follow both flags and forbid them to share pixels. (c) The scores are 5, 4 and 2, the shares 0.705, 0.259 and 0.035, so the place reads 0.705. The other flag has the same query and reads 0.705 too.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Refuse a bad request · build"}</H3>
<Prose>Write a click tool without a network. It takes a picture, a list of clicks (x, y, wanted) in edge coordinates and a tolerance. Wanted clicks add a grown region, “not this” clicks remove one. It must refuse, with a clear reason, whatever it cannot answer: no clicks, clicks outside the picture, positions that are not numbers, “wanted” that is neither true nor false, contradictions, and an outline with nothing left. Write the tests first.</Prose>
<details><summary>Hint</summary><Prose>In Python, True counts as the number 1, and every comparison with “not a number” is false. A picture of width 8 has no pixel at x = 8. Two different positions can lie in the same pixel.</Prose></details>
<details><summary>Solution</summary><Prose>One solution. It first turns clicks into pixels, so that contradictions show up, and it applies all wanted clicks before the others, so that the order of clicking does not matter. That order is a decision; another is possible if you state it.</Prose><Program file="click_tool.py" /><Output file="click_tool.py output">{`one click: 10 pixels
wide tolerance: 12 pixels
and 'not this' on the dot: 10 pixels
two wanted clicks: 18 pixels
22 of 22 bad requests refused with a reason`}</Output></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Label a new collection · transfer"}</H3>
<Prose>You have 5,000 photographs of plant leaves, many with holes eaten by insects, and want a mask for every leaf with the help of a promptable model. Write a plan of one page: the rule for a valid mask, who clicks and who checks, how you find leaves that nobody clicked on, the measure, the licence, and what would make you stop.</Prose>
<details><summary>Hint</summary><Prose>Is a hole part of the leaf? Decide before the first click. And think about what your checkers will never be shown.</Prose></details>
<details><summary>Solution</summary><Prose>There are many good plans; this is one. Rule: visible leaf without its holes, without the stem, each leaf by itself. Holes are thin and small, so say how small a hole may be ignored. Outline 100 photographs completely by hand, from different plants and cameras, before using the model, so that nobody starts from its masks. Compare a grown region, one click, two clicks and a box on them, with the time people need. Then let people click, look at all offered masks and correct. A second person checks a random share, not only the masks with low own scores. For missed leaves, have fresh photographs outlined completely every week and report the share of leaves found, by size. Measure: mask IoU and boundary IoU per leaf, the error in hole area, by plant. Licence: that of the model, and what it says about its output and about passing it on; also the rights to the photographs. Stop, or go back to drawing by hand, if correcting takes longer than drawing, or if the share of found leaves differs clearly between plants.</Prose></details></div>

<section className="lesson-ending lesson-ending--learning" data-lesson-ending="learning">
<H2>{headings[9]}</H2>
<ul><li><a href="https://deeplearningwithpython.io/chapters/chapter11_image-segmentation/">Chollet and Watson, Deep Learning with Python, third edition, chapter 11</a>, free online. Its last part runs SAM on a photograph with a click, a box and three ranked masks. Good to do right after section 5.</li>
<li><a href="https://arxiv.org/abs/2304.02643">The SAM paper</a>. With this lesson behind you, read its section 3 on the model and section 7.1 on one click. The appendix on training is short and clear.</li>
<li><a href="https://arxiv.org/abs/2408.00714">The SAM 2 paper</a>, section 4 for the memory and appendix C for the failures the authors name.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{headings[10]}</H2>
<ul><li><a href="https://arxiv.org/abs/2304.02643">Kirillov and colleagues (2023), Segment Anything</a>: the task (section 2), the model (3 and appendix A), labelling in three stages (4), masks and pictures (5), people and places (5, 6, appendix C), one click on 23 data sets (7.1), automatic masks alone (7.6).</li>
<li><a href="https://github.com/facebookresearch/segment-anything">SAM’s code</a>: positions and codes in <Id>{"prompt_encoder.py"}</Id>, tokens and weights in <Id>{"mask_decoder.py"}</Id>, limits of the filters in <Id>{"automatic_mask_generator.py"}</Id>.</li>
<li><a href="https://arxiv.org/abs/2408.00714">Ravi and colleagues (2024), SAM 2</a>: memory (section 4 and appendix D), clips and masklets (5), tables 4, 5 and 13, failures (appendix C), consent and faces (appendix H). <a href="https://github.com/facebookresearch/sam2">Its code</a>: loss_fns.py and the training settings of SAM 2.1.</li>
<li><a href="https://arxiv.org/abs/2511.16719">SAM 3 (2025)</a>: phrases, table 6 with one to five clicks. <a href="https://github.com/facebookresearch/sam3">Its repository</a>, with the notes on 3.1 and the SAM License.</li>
<li>The data: <a href="https://ai.meta.com/datasets/segment-anything/">SA-1B</a> and <a href="https://ai.meta.com/datasets/segment-anything-video/">SA-V</a>.</li>
<li>Named from their abstracts only: <a href="https://arxiv.org/abs/2306.01567">HQ-SAM</a>, <a href="https://arxiv.org/abs/2508.05630">MOSEv2</a>, and <a href="https://arxiv.org/abs/1904.00607">STM (2019)</a>, which followed objects by reading stored frames with their masks before SAM 2 did.</li>
<li><a href="https://github.com/davisvideochallenge/davis2017-evaluation">DAVIS 2017 evaluation code</a>: the rule for empty answers on frames without the object.</li>
<li>Rother, Kolmogorov and Blake (2004), GrabCut; used here through OpenCV.</li>
<li><a href={files + 'data-provenance.md'}>About the drawn pictures</a> and <a href={files + 'README.md'}>how to run the programs</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{headings[11]}</H2>
<Prose>You are ready to use a promptable model if you can do these things without the page: list what one click could mean and work out the best single answer; draw the two parts of the model and say what runs once; explain why only one of three masks is corrected; say what a high or low own score does and does not tell you; ask of a “one click” result how many masks were allowed and who chose, and whether it says anything about further clicks; and name a clip that a given memory will lose.</Prose>
<Prose>Related lessons: <a href={topic(SEG)}>Semantic, Instance & Panoptic Segmentation</a> for fixed lists of classes and all mask scores. <a href={topic('optical-flow-video-understanding')}>Optical Flow & Video Understanding</a> for points and motion. <a href={topic('data-annotation-labeling')}>Data Annotation & Labeling</a> and <a href={topic('active-learning')}>Active Learning</a> for the people who label and for what to label next. <a href={topic('clip-language-supervised-visual-learning')}>CLIP & Language-Supervised Visual Learning</a> for putting names to masks. <a href={topic('medical-imaging-segmentation-detection-classification')}>Medical Imaging</a> asks what an outline must be worth before a patient depends on it.</Prose>
</section>
</div> };
