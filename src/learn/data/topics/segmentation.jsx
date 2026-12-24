import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { BandFigure, BoxMaskFigure, CoffeeFigure, DiscsFigure, EncoderDecoderFigure, GridFigure, GrowFigure, HalvingFigure, NetworksFigure, OverlapFigure, PiecesFigure, PushFigure, QueriesFigure, RoundingFigure, SheetsFigure, ShrunkFigure, ThreeAnswersFigure, TilesFigure, TwoAnswersFigure, WindowFigure } from '../../components/lesson-labs/segmentation-reading-flow/SegFigures.jsx';
import { PaintLab, PushLab, QualityLab, SkipLab } from '../../components/lesson-labs/segmentation-reading-flow/SegLabs.jsx';
import { Table } from '../../components/lesson-labs/segmentation-reading-flow/SegShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/segmentation/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-three-questions-about-one-picture", "1. Three questions about one picture"], ["2-compare-two-maps", "2. Compare two maps"], ["3-give-every-pixel-a-class", "3. Give every pixel a class"], ["4-shrink-to-understand-grow-to-place", "4. Shrink to understand, grow to place"], ["5-choose-what-the-loss-asks-for", "5. Choose what the loss asks for"], ["6-what-one-number-can-hide", "6. What one number can hide"], ["7-one-mask-per-object-starting-from-boxes", "7. One mask per object, starting from boxes"], ["8-one-mask-per-object-starting-from-queries", "8. One mask per object, starting from queries"], ["9-score-finding-and-outlining-together", "9. Score finding and outlining together"], ["10-large-pictures-in-tiles", "10. Large pictures in tiles"], ["11-what-people-use-december-2026", "11. What people use, December 2026"], ["12-practice", "12. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Semantic, Instance & Panoptic Segmentation', readTime: '~80 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="seg-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Convolution, pooling and what an output has seen, as in Convolution, Pooling & Receptive Fields; softmax and cross-entropy, as in Loss Functions (CE, MSE, Focal, Contrastive, Triplet); precision, recall and F1, as in Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE). Sections 7 and 8 also use boxes, matching and average precision, as in Object Detection (YOLO, DETR, RT-DETR), and section 8 uses attention, as in Self-Attention & Multi-Head Attention.">Give every pixel of a picture a class, an object, or both; score the result by hand; and find out whether a poor score comes from missing an object or from drawing it badly.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 5, then 7 and 9. Run <Id>{"scores.py"}</Id> and <Id>{"grow.py"}</Id> on the way. Come back to section 6 before you compare two models, to section 8 to see how recent models work, and to section 10 when a picture does not fit into memory.</Prose>
<Prose>A café wants a machine that clears tables. To wipe, it has to know which part of the picture is cloth. To lift a plate, it has to know where one plate stops and the next begins. A picture in which every plate pixel is marked “plate” is enough for the first job. Where two plates touch, it is useless for the second.</Prose>

<H2>{"1. Three questions about one picture"}</H2>
<Prose>In <a href={topic('digital-images-sampling-color-geometric-transforms')}>Digital Images</a> every pixel of a coffee photograph came with a number for table, saucer, cup or spoon, and the work was to move those numbers correctly. Here a program has to find them. The pictures are drawn by a program too, so that the right answer is known for every pixel. (Whether a network trained on drawn pictures copes with real ones is the question of <a href="/learn/topic/synthetic-data-generation-for-training#1-the-program-knows-the-answer">Synthetic Data Generation for Training</a>.) The picture below shows a cup, two plates that touch and two spoons.</Prose>
<ThreeAnswersFigure />
<Prose>There are three things to ask about it.</Prose>
<ul>
<li><strong>Which kind is each pixel?</strong> The answer is a <strong>class map</strong>: one class number per pixel, and no pixel left out. Making one is called <strong>semantic segmentation</strong>. The two plates become one blue shape, because both are “plate”.</li>
<li><strong>Which object is each pixel part of?</strong> The answer is a list of <strong>object masks</strong>. A mask is a grid of yes and no, one per pixel, for a single object. This is <strong>instance segmentation</strong>. Table and cloth get no mask here, since nobody counts them.</li>
<li><strong>Both at once?</strong> In <strong>panoptic segmentation</strong> every pixel has a class, and pixels of countable things also have an object number. No pixel belongs to two objects.</li>
</ul>
<Prose>Papers call material without countable parts, such as cloth, sky or road, <strong>stuff</strong>, and countable objects <strong>things</strong>. Which is which depends on the job: a rug is stuff to a cleaning robot and a thing to a rug seller. A mask covers what can be seen. The spoon hides a strip of the larger plate, so that strip belongs to the spoon.</Prose>
<Prose>From here on, a smaller table will let us check everything by hand. It has 8 rows of 12 pixels, two plates that touch along one side, and a spoon that is one pixel thick.</Prose>
<GridFigure />
<Prose>The class map is the letter in each pixel. The object number comes after it. Drop the numbers and the two plates are one block of 32 pixels; keep them and there are two plates of 16.</Prose>

<H2>{"2. Compare two maps"}</H2>
<Prose>Suppose two programs have labelled the small table. Which of these answers would you give to the machine that clears it?</Prose>
<TwoAnswersFigure />
<Prose>Answer A has every object, each drawn a little wrong. Answer B is right everywhere except that it has not seen the spoon. For clearing a table, most people would take A. Now count the right pixels: A has 83 of 96, or 0.865, and B has 88 of 96, or 0.917. This share is called <strong>pixel accuracy</strong>, and it prefers B. The spoon has only 8 pixels, so losing all of it costs less than drawing two plates carelessly.</Prose>
<Prose>A fairer count looks at one class at a time. Lay the true plate pixels and those of answer A over each other:</Prose>
<OverlapFigure />
<div id="mask-iou-and-dice"><Prose>28 pixels are plate in both, and 36 are plate in at least one. The share of the two is the <strong>mask IoU</strong>, for intersection over union. It is the measure used for boxes in <a href={topic('object-detection-yolo-detr-rt-detr')}>Object Detection</a>, now counted in pixels. The <strong>Dice</strong> score compares the shared pixels with the average size of the two masks. For a true mask <M>{"T"}</M> and a predicted mask <M>{"P"}</M>, with bars for “number of pixels in”:</Prose></div>
<Equation>{"\\begin{aligned}J&=\\frac{|T\\cap P|}{|T\\cup P|}=\\frac{28}{36}=0.778\\\\[4pt]D&=\\frac{2\\,|T\\cap P|}{|T|+|P|}=\\frac{56}{64}=0.875\\end{aligned}"}</Equation>
<Prose>Both are 1 for a perfect mask and 0 for no shared pixel. For the same pair of masks one gives you the other, <M>{"D=2J/(1+J)"}</M>, and Dice is never the smaller. Dice is also the F1 score of the pixels: shared pixels are the hits, and the two kinds of leftover pixels are the misses and the false alarms. Neither formula counts pixels that are plate in neither map. That is why a huge, easy background cannot lift the score of a small object.</Prose>
<Prose>Do this for all four classes and average, and you have the <strong>mean mask IoU</strong>, usually written mIoU. This lesson always counts it in the same way: add up the pixels of a class over the whole set of pictures, divide once, then average over the classes. A class that is in neither map is left out of the average. A class that is only predicted counts 0. <strong>What does each score notice when you change pixels?</strong> Choose a class and paint. Pixels that differ from the truth have a coral frame.</Prose>
<PaintLab />
<Prose>Answer A has a mean mask IoU of 0.687 and B 0.690. So the average no longer rewards B for missing the spoon, but it does not warn you either. The warning is in the row for the spoon: 0.375 against 0. Always print the rows.</Prose>
<Program file="scores.py" />
<Output file="scores.py output">{`                    table  cloth  plate  spoon
answer A  mask IoU   0.811  0.786  0.778  0.375   mean 0.687   pixel accuracy 0.865
          Dice       0.896  0.880  0.875  0.545   mean 0.799
          PQ         0.811  0.786  0.775  0.000   mean 0.593   mean SQ 0.593   mean RQ 0.750
answer B  mask IoU   0.833  0.929  1.000  0.000   mean 0.690   pixel accuracy 0.917
          Dice       0.909  0.963  1.000  0.000   mean 0.718
          PQ         0.833  0.929  1.000  0.000   mean 0.690   mean SQ 0.690   mean RQ 0.750
perfect class map, both plates numbered 1: plate mask IoU 1, pairs 0  unmatched 1  missed 2  PQ 0.000

The same mistake, one pixel shaved off a disc
radius   mask IoU   boundary IoU with a band of 1, 2 and 4 pixels
   4     0.615      0.200  0.538  0.615
   8     0.750      0.077  0.405  0.647
  16     0.882      0.132  0.450  0.688
  32     0.937      0.107  0.427  0.668
  64     0.969      0.120  0.437  0.673
radius 32, a hole of radius 5: mask IoU 0.975, boundary IoU (2 pixels) 0.838
radius 32, emptied down to its 2-pixel band: mask IoU 0.154, boundary IoU (2 pixels) 1.000

Two pictures, two models
model 1: mask IoU [0.9 0.1], mean 0.500; mean Dice 0.565
model 2: mask IoU [0.52 0.45], mean 0.485; mean Dice 0.652`}</Output>
<Prose>The program counts all pairs of true and predicted class in one table, a confusion matrix with true classes as rows and predicted classes as columns, and reads every score from it. The lines about PQ and the discs belong to sections 9 and 6.</Prose>

<H2>{"3. Give every pixel a class"}</H2>
<Prose>With a way to judge maps, we can try to make one. A classifier takes a picture and gives one score per class. For a class map we want that at every pixel. So the network gives back a stack of sheets, one per class, each as high and wide as the picture.</Prose>
<SheetsFigure />
<Prose>At each pixel, softmax turns the scores <M>{"z"}</M> into probabilities <M>{"p"}</M>, and the largest one names the class. During training, each pixel is a small classification exercise with its own cross-entropy, and the loss is the average over the pixels. In 2015 Long, Shelhamer and Darrell showed that an ordinary image classifier can be rebuilt this way: replace its last fully connected layers by convolutions, and it gives scores at every place in one pass. They called it a <strong>fully convolutional network</strong>.</Prose>
<Prose>What does the network need to see to score one pixel? Try it yourself with two small windows from the picture.</Prose>
<WindowFigure />
<Prose>Inside the window, a cup and a plate are both plain. What separates them is the width of the rim and the handle, 15 or 20 pixels away. Colour does not help, because the drawing program picks the colour of cups, plates, spoons, cloth and table by one rule. Here is how far simple cues go. Each row is a set of decision trees that may look at one kind of evidence about a pixel. They learned from 400 scenes and were scored on 500 others.</Prose>
<Output file="giveaways.py output">{`what it sees                                accuracy  mean IoU  cup    plate  spoon
nothing: always table                       0.521     0.104     0.000  0.000  0.000
position                                    0.589     0.178     0.000  0.000  0.000
colour + position                           0.586     0.177     0.001  0.000  0.000
7 x 7 patch                                 0.759     0.297     0.033  0.054  0.017
colour against middle and border + position 0.828     0.418     0.223  0.195  0.000`}</Output>
<Prose>Position alone gets 0.59 of the pixels right, because the cloth lies roughly in the middle, and finds no object at all. The best simple rule compares a pixel’s colour with the usual colour in the middle of the picture and along its border. It reaches a pixel accuracy of 0.83 without having seen a single shape. Its mean mask IoU is only 0.418, though, and it never finds a spoon. Any network has to be compared with these two numbers and not with zero.</Prose>
<Prose>Check for such shortcuts before you believe any score, and keep the best one beside your results. The makers of the Cityscapes street data did the same: one of their baselines is the usual class at each position in the picture, since road is mostly at the bottom.</Prose>

<H2>{"4. Shrink to understand, grow to place"}</H2>
<Prose>To name the pixel in the middle of a plate, the network has to see the rim. Stacking 3 × 3 convolutions widens the view by only two pixels per layer. Halving the map between layers widens it much faster, because each step on a small map covers many pixels of the picture; <a href={topic('convolution-pooling-receptive-fields')}>Convolution, Pooling & Receptive Fields</a> works that out. But halving throws something away. Here is a row of brightness with one bright pixel, a thin spoon handle, halved twice by keeping the larger of two values.</Prose>
<HalvingFigure />
<Prose>The two rows start out different and end up equal. The last row still says that something bright is in the second half. Where it was is gone, and no later layer can bring it back from this row alone. On the scene, this is what a perfect answer looks like if only one class may be given per block:</Prose>
<ShrunkFigure />
<Prose>Large shapes survive with rough edges and thin ones disappear. Over 60 scenes, a perfect map with one class per block of 8 still has a pixel accuracy of 0.94, but the mask IoU of the spoons is 0.24. With blocks of 16 it is 0.007. In the coffee photograph the spoon is large, and blocks of 16 still leave it 0.71. So how far you can shrink depends on the thinnest thing you care about.</Prose>
<Prose>The way out is to keep the fine maps and use them again. An <strong>encoder</strong> shrinks the map step by step and learns what is there. A <strong>decoder</strong> grows it back step by step. At each size, the encoder’s map is copied across and stacked onto the decoder’s channels. That copy is a <strong>skip connection</strong>. (The shortcuts of <a href={topic('residual-connections-skip-connections')}>residual networks</a> have the same name but add a map back within the encoder.) The best-known network of this shape is U-Net, made in 2015 for outlining cells from only 30 training pictures. This is the small one we will train:</Prose>
<EncoderDecoderFigure />
<Prose>Why copy, when the decoder already has the deep map? Because the two maps answer different questions. Take a coarse row that scores “is there a spoon hereabouts?”, which needs a wide view, and the fine row of brightness, which knows places but not names. One bright pixel is a glint on a plate, the other is the spoon’s handle. A convolution after the copy can combine them, for example as <M>{"6\\times\\text{coarse}+\\text{brightness}-12"}</M>. These weights are chosen by hand; training would have to find its own. <strong>What does the fine row add to the coarse one?</strong></Prose>
<SkipLab />
<Prose>With the skip on, only the handle comes out above 0: the glint is bright but in the wrong half, and its neighbours are in the right half but dark. With the skip off, the coarse row colours in four places. Put the glint in the same half as the handle and even the skip cannot help, because then neither row knows the difference.</Prose>
<H3>{"Growing a map without inventing classes"}</H3>
<Prose>The decoder has to turn a small map into a larger one, and two rules matter. First, grow <em>scores</em>, never class numbers:</Prose>
<GrowFigure />
<Prose>Halfway between class 0 and class 4 there is no “class 2-ish”. A blended number is simply another class, here strips of cloth and plate along every spoon, and a pixel of cup at each corner. Blend one map of scores per class and pick the best afterwards. If you have only the class numbers, as with the true maps, copy the nearest one; <a href={topic('digital-images-sampling-color-geometric-transforms', '#8-move-the-labels-with-the-picture')}>Digital Images</a> shows which library settings do that.</Prose>
<Prose>Second, watch for even coverage. A transposed convolution lets each small cell paint a patch of the larger map, and the patches add up. With stride 2 and a kernel of 3, the cells of the large map receive 1, 2, 1, 2, … contributions, which can show as a chessboard pattern; a kernel of 4 covers the inner cells evenly. <a href={topic('convolution-pooling-receptive-fields')}>The convolution lesson</a> explains why. Our network avoids the question: it grows the map with bilinear interpolation and then applies an ordinary convolution.</Prose>
<Program file="grow.py" />
<Output file="grow.py output">{`One row of brightness, halved twice by keeping the larger of two
   2    2    2    2    2    8    2    2  ->    2    2    8    2  ->    2    8
   2    2    2    2    8    2    2    2  ->    2    2    8    2  ->    2    8

A coarse row that scores 'spoon hereabouts', and a fine row of brightness
score, copied up       0    0    0    0    1    1    1    1
brightness             2    2    8    2    2    8    2    2
6 score + b - 12     -10  -10   -4  -10   -4    2   -4   -4

How many input cells add to each output cell, stride 2
kernel 3:    1    2    1    2    1    2    1    2    1    2    1
kernel 4:    1    2    2    2    2    2    2    2    2    2    2    1
kernel 2:    1    1    1    1    1    1    1    1    1    1    1    1

A row of classes, 0 table and 4 spoon, grown to twice its length
numbers blended        0    0    0    0    0    1    3    4    4    4    4    4
numbers, rounded       0    0    0    0    0    1    3    4    4    4    4    4
best blended score     0    0    0    0    0    0    4    4    4    4    4    4

A perfect answer, shrunk by s and copied back
       coffee photograph                  60 drawn scenes
  s    accuracy  mean IoU  spoon IoU      accuracy  mean IoU  spoon IoU
  4       0.991     0.966     0.919         0.968     0.844     0.543   
  8       0.982     0.934     0.848         0.940     0.729     0.243   
 16       0.965     0.876     0.713         0.892     0.593     0.007   
 32       0.925     0.784     0.559         0.808     0.448     0.000   `}</Output>
<H3>{"Do the skips matter? A test"}</H3>
<Prose>To find out what skips do for these scenes, one network is trained in two versions. The second receives zeros wherever the first receives a copied map. Both have the same number of parameters and the same training steps, though in the second, 14% of the weights only ever see zeros. Everything was fixed beforehand: 1,000 training scenes, 1,500 steps, a learning rate of 0.003 or 0.01 chosen for each version on 200 validation scenes (0.003 won both times), and 500 test scenes on which the networks were scored once, at the end. (The simple rules of section 3 had been scored on the same 500 scenes before that. Nothing about the networks was chosen from their scores.) Each version was trained three times, each time with other scenes and another random start. Before the results, look at one scene that none of them trained on.</Prose>
<NetworksFigure />
<Table caption="Test scores of the three runs of each version" headings={['Score on 500 test scenes', 'With skips', 'Zeros instead']} rows={[
  ['Mean mask IoU', '0.820, 0.850, 0.851', '0.666, 0.664, 0.683'],
  ['Mask IoU of spoons', '0.519, 0.591, 0.587', '0.041, 0.000, 0.016'],
  ['Mean boundary IoU', '0.581, 0.637, 0.640', '0.289, 0.289, 0.316'],
]} />
<Prose>Boundary IoU looks only at a strip 2 pixels wide along every outline; section 6 explains it. The version with skips is better in all three pairs of runs, by 0.17 in mean mask IoU and by 0.32 in mean boundary IoU on average. Without the fine maps the network still tells cups from plates fairly often, but its outlines are round and the spoons are practically gone. That fits the picture with blocks of 16: the smallest map of this network has one cell for 16 × 16 pixels. Both versions beat the best simple rule of section 3, whose mean mask IoU was 0.418.</Prose>
<Prose>How sure is this? Draw 500 scenes from the 500, with repeats, and do so 2,000 times: in 95% of the draws the gap in boundary IoU lies between 0.316 and 0.328. The interval covers only the choice of test scenes. The three pairs of runs gave 0.292, 0.348 and 0.324, so training again moves the gap more than the interval suggests. Nor does it cover other kinds of pictures, longer training or a network of another shape.</Prose>
<Program file="label_pixels.py" />
<Prose>Each full run took between two and five minutes on a laptop graphics card (RTX 2060). Without options, the program makes a much shorter run: 300 steps on 200 scenes, about 16 minutes on a busy laptop processor. That run reached a mean mask IoU of only 0.453 and found no spoon at all, so do not expect the scores of the table from it. <a href="/learn-code/segmentation/compare.py">compare.py</a> makes the table of scores, and <a href="/learn-code/segmentation/compare.py.stdout.txt">its output</a> has every class of every run. The trained weights are not included. What is included is <a href="/learn-code/segmentation/compare-counts.npz">the count of every test scene</a>, from which the program works out all scores and intervals again in under a minute.</Prose>

<H2>{"5. Choose what the loss asks for"}</H2>
<Prose>In the scenes, only about 1.3% of all pixels belong to spoons. Averaging cross-entropy over the pixels gives every pixel one vote. What does that mean for a rare class?</Prose>
<Prose>Take 10,000 pixels, 50 of them spoon, and a network that so far says the same spoon probability <M>{"p"}</M> everywhere. Training changes the score of each pixel. Every table pixel pushes it down by an amount proportional to <M>{"p"}</M>, and every spoon pixel pushes it up in proportion to <M>{"1-p"}</M>. Add up the two sides:</Prose>
<PushFigure />
<Prose>Under cross-entropy at <M>{"p=0.5"}</M>, the background’s push is 199 times that of the spoon. The sides balance only at <M>{"p=0.005"}</M>, exactly the spoon’s share of the pixels. A network that has found no way to recognise spoons will settle there and call nothing “spoon”. This is a sensible answer to the question that cross-entropy asks: how likely is spoon here? It is only a bad map.</Prose>
<div id="dice-loss"><Prose>The <strong>Dice loss</strong> asks for overlap instead. It takes the Dice score, puts probabilities where the counts were, and subtracts it from 1. With <M>{"t"}</M> equal to 1 on spoon pixels and 0 elsewhere, and sums over all pixels:</Prose></div>
<Equation>{"L_{\\text{Dice}}=1-\\frac{2\\sum p\\,t+\\varepsilon}{\\sum p+\\sum t+\\varepsilon}"}</Equation>
<Prose>The small constant <M>{"\\varepsilon"}</M> keeps the fraction defined when a class is absent. Here the two sides of the scale are almost level at <M>{"p=0.5"}</M>, and the lower <M>{"p"}</M> falls, the more the spoon pixels outweigh the rest. The figure shows shares, not sizes, for a reason: cross-entropy here is an average over 10,000 pixels and Dice is a single fraction, so comparing the strength of one with the other says nothing. <strong>Which side is heavier: background or the rare class?</strong></Prose>
<PushLab />
<Prose>The third choice in the lab is another form of the loss, used in the V-Net paper, with <M>{"\\sum p^2"}</M> below the line. It behaves differently: at <M>{"p=0.5"}</M> the background pushes almost twice as hard as the spoon, and at 0.01 the spoon pushes about 25 times as hard as the background. So “we used Dice loss” is not a full description. Say which sum is below the line, what <M>{"\\varepsilon"}</M> is, and whether the sums run over one picture or a whole batch.</Prose>
<Program file="losses.py" />
<Output file="losses.py output">{`cross-entropy, averaged over the pixels
     p    down (background)   up (spoon)   down / up
 0.500      0.49750          0.00250       199.00
 0.100      0.09950          0.00450        22.11
 0.010      0.00995          0.00495         2.01
 0.005      0.00498          0.00498         1.00
best single answer for all pixels: p = 0.005

Dice loss, sum of p below the line
     p    down (background)   up (spoon)   down / up
 0.500      0.00488          0.00493         0.99
 0.100      0.00812          0.00853         0.95
 0.010      0.00438          0.00658         0.67
 0.005      0.00248          0.00496         0.50
best single answer for all pixels: p = 0.999

Dice loss, sum of p squared below the line
     p    down (background)   up (spoon)   down / up
 0.500      0.01913          0.00971         1.97
 0.100      0.07960          0.05960         1.34
 0.010      0.00076          0.01941         0.04
 0.005      0.00010          0.00990         0.01
best single answer for all pixels: p = 0.071

no spoon in the picture, p = 0.01 at each of 100 pixels: soft Dice with smoothing e
e = 0       (2 x 0 + e) / (1 + 0 + e) = 0.00000
e = 1e-05   (2 x 0 + e) / (1 + 0 + e) = 0.00001
e = 1       (2 x 0 + e) / (1 + 0 + e) = 0.50000`}</Output>
<Prose>Two costs come with it. If one number must serve for all pixels, the first Dice form is best with <M>{"p"}</M> as near to 1 as possible, and cross-entropy with 0.005. So a Dice-trained probability need not be a frequency, and you should not read it as one without checking. And in a picture without a spoon, the loss is decided by <M>{"\\varepsilon"}</M>: the last three lines give 0, almost 0 or one half for the same prediction.</Prose>
<Prose>A third way is to give the rare class more votes: multiply the loss of its pixels by a weight <M>{"w"}</M>. For a class with share <M>{"f"}</M> the balance then moves from <M>{"p=f"}</M> to where <M>{"(1-f)\\,p=w\\,f\\,(1-p)"}</M>. In practice, cross-entropy and Dice are often added, which is what the self-configuring nnU-Net does for medical scans.</Prose>
<Prose>Do rare classes always need this? The evidence is mixed. Bertels and colleagues found Dice-type losses better than cross-entropy, weighted or not, on five medical tasks scored with Dice. The authors of the fully convolutional network, with about three quarters of their pixels background, tried balancing the classes and found it unnecessary. So a rare class is a reason to run a test. Here is ours: the network with skips, trained with cross-entropy alone and with cross-entropy plus Dice.</Prose>
<Prose>With cross-entropy plus Dice, the mask IoU of spoons on the test scenes was 0.645, 0.699 and 0.692 in the three runs. With cross-entropy alone it was 0.519, 0.591 and 0.587. The mixed loss is ahead in every pair of runs, by 0.11 on average, and the mean mask IoU rises too, by 0.04. So here the mixture is the better choice. The two losses are added with equal weight, and Dice is averaged over the five classes. The learning rate was chosen as for the other versions, and 0.003 won again. It is one small network on drawn scenes, trained for 1,500 steps, with the sum of <M>{"p"}</M> below the line, <M>{"\\varepsilon=1"}</M> and sums over the batch. It does not settle the question for other data, and it does not say how a weighted cross-entropy would have done.</Prose>

<H2>{"6. What one number can hide"}</H2>
<Prose>Before two models are compared, it pays to know what a mask score cannot see. Shave one pixel off the edge of discs of different sizes:</Prose>
<DiscsFigure />
<Prose>It is the same mistake four times, yet mask IoU goes from 0.615 to 0.937. A disc’s area grows with the square of its radius and its edge only in proportion, so large objects drown their edge errors. For thin shapes it is harsher still. A handle two pixels wide that is drawn one pixel too far to the side shares one column of three: mask IoU 0.33.</Prose>
<div id="boundary-iou"><Prose>To look at the edge itself, compare only the <strong>bands</strong> inside the two outlines: the mask pixels within <M>{"d"}</M> pixels of the edge. The IoU of the two bands is the <strong>boundary IoU</strong>. In the lower row of numbers it stays between 0.405 and 0.538 at all sizes. That range belongs to the band width of 2; with a band of 1 pixel it is 0.08 to 0.20, and with 4 pixels 0.62 to 0.69. So always give the width. Its authors use 2% of the picture’s diagonal for everyday photographs. In this lesson it is 2 pixels, and the picture’s own border does not count as an edge.</Prose></div>
<Prose>It has a blind spot of its own. Empty an object until only the band is left:</Prose>
<BandFigure />
<Prose>The bands agree perfectly: boundary IoU is 1, while mask IoU is 0.154. (A small hole would be noticed, because it adds an edge.) Report both numbers, or the smaller one, as the authors of boundary IoU suggest. For blood vessels, roads and cables, where a one-pixel gap cuts a connection, there are also scores that compare centre lines, such as clDice.</Prose>
<div id="ignored-pixels"><H3>{"Where is the edge, really?"}</H3></div>
<Prose>In a photograph the true edge is less certain than in a drawing. Suppose two careful people outline the coffee spoon, one drawing a pixel outside the labelled outline all the way round and the other a pixel inside it.</Prose>
<CoffeeFigure />
<Prose>Neither has made a mistake about the spoon, but their masks have an IoU of only 0.84. (The cup, being larger, gets 0.97.) A model scored against one of them cannot be blamed for the difference. When people labelled Cityscapes street pictures twice, they agreed on 96% of the pixels. Measure that agreement for your own data, because it tells you when a model is good enough for the labels.</Prose>
<Prose>Where nobody can say what a pixel is, do not force a class. Mark it as ignored, usually with the number 255. Ignored pixels are left out of the loss and out of both masks in the score. They are not background: calling them background would punish a model for seeing something there. In our scenes, any object with fewer than 30 visible pixels is ignored.</Prose>
<H3>{"Averages can hide more"}</H3>
<Prose>Three choices can change the order of two models without any change in their masks.</Prose>
<ul>
<li><strong>Mask IoU or Dice.</strong> For one mask they always agree on which model is better. After averaging they may not. The last lines printed by <Id>{"scores.py"}</Id> have a model with mask IoU 0.90 and 0.10 on two pictures and another with 0.52 and 0.45. The first wins on mean IoU, 0.500 to 0.485, and loses on mean Dice, 0.565 to 0.652.</li>
<li><strong>Pooled or per picture.</strong> A large plate with 900 of 1,000 pixels shared and a small one with 2 of 10 give 0.893 if the pixels are added first, and 0.550 if the two scores are averaged. Pooling asks “how much of the plate area is right?”, averaging asks “how well does it do on a typical picture?”.</li>
<li><strong>Absent classes.</strong> A class that is neither in the truth nor in the prediction has 0/0 and must be left out. If it is only predicted, its mask IoU is 0 and it counts. Scored picture by picture, the choice comes up all the time, so write down the rule.</li>
</ul>

<H2>{"7. One mask per object, starting from boxes"}</H2>
<Prose>The class map serves the cloth-wiping half of the job. For lifting plates we need one mask per object. Could a simple second step find them, by calling every connected piece of one class an object? Try it on the scene, starting from the <em>true</em> class map.</Prose>
<PiecesFigure />
<Prose>The two plates touch, so they come out as one piece. The opposite happens too: a spoon lying right across a plate can cut it into two pieces. How often does this go wrong? The program below draws 60 scenes at a time, reads the true class maps as connected pieces and counts an object as recovered if a piece matches it with a mask IoU above one half. When no object is deliberately put beside another, 242 of 272 objects are recovered. When half of them are, it is 230 of 273, and when all are, 183 of 271. The class maps were perfect every time. Where objects never touch, such as coins laid out on a scanner, connected pieces are all you need. Otherwise the objects are information that a class map does not contain.</Prose>
<Prose>One way to get it is to ask an object detector first. <a href={topic('object-detection-yolo-detr-rt-detr')}>Object Detection</a> explains how a network proposes boxes with a class and a score. A box is a good start, because it says how many objects there are and roughly where. What remains is to decide, inside each box, which pixels belong to its object.</Prose>
<BoxMaskFigure />
<Prose>The box around the larger plate also holds part of the smaller plate and most of a spoon. A small network, the <strong>mask head</strong>, looks at the features inside the box and answers yes or no on a grid, in this figure 28 × 28. The grid is then grown to the size of the box and cut at one half. This is the method of <strong>Mask R-CNN</strong> from 2017, which adds the mask head beside the class and box outputs of a detector.</Prose>
<Prose>Two details made it work. First, the head gives one mask per class, each with its own yes-or-no loss, and only the mask of the object’s class is trained. The classes do not compete for pixels, because naming the object is already the job of the class output. In the paper’s test, letting them compete through softmax lowered the mask score from 30.3 to 24.8. That score is <strong>mask AP</strong>: average precision, exactly as for boxes, with mask IoU in place of box IoU.</Prose>
<div id="roi-align"><H3>{"Read the features where the box really is"}</H3></div>
<Prose>The second detail is about position. The features live on a coarse grid, here with one cell for 16 picture pixels, and a box rarely starts at a cell’s edge. Older detectors rounded.</Prose>
<RoundingFigure />
<Prose>The box from 47 to 159 is 7 cells wide. Its two halves should be read around 75 and 131. Divide its sides by 16 and round, and you get cells 3 and 10. All cells from the first to the last are used, which makes eight cells instead of seven. The halves are now centred at 80 and 144, so the mask is computed from features 5 and 13 pixels away from where it will be drawn. Rounding alone moves a side by at most 8 pixels; the rest comes from the extra cell. The program prints a second symptom: move the left side of a box from 37 to 39 and the rounded features do not change at all.</Prose>
<Prose><strong>RoIAlign</strong> does not round. It places a few reading points inside each part of the box, at their exact positions, and reads the features there by bilinear interpolation. (RoI stands for region of interest, the box.) For a class name, a few pixels hardly matter. For a mask they do: in the paper, RoIAlign raised mask AP from 26.9 to 30.3 on features with stride 16, and the part of the score that demands tight masks rose more than the part that accepts loose ones.</Prose>
<Program file="objects.py" />
<Output file="objects.py output">{`Objects read off the TRUE class maps as connected pieces, 60 scenes each
placed beside another   objects  pairs  unmatched  missed   PQ, mean of cup, plate and spoon
      0%                  272    242        8       30   0.894
     50%                  273    230       28       43   0.820
    100%                  271    183       61       88   0.632

A feature row with stride 16 whose value is its own place x in the picture
box from x   centres of its halves   read exactly   read rounded   cells
37 to 149     65.0 121.0              65.0 121.0     64.0 128.0    2 to 9
39 to 149     66.5 121.5              66.5 121.5     64.0 128.0    2 to 9
47 to 159     75.0 131.0              75.0 131.0     80.0 144.0    3 to 10
roi_align agrees with aligned=True; with its default it reads  83.0 139.0 for the last box

a 28 x 28 mask pasted into a box of 90 x 60 pixels covers 3120 pixels`}</Output>
<Prose>The hand-written version agrees with torchvision’s <Id>{"roi_align"}</Id> if you pass <Id>{"aligned=True"}</Id>. The default, kept for older models, reads 8 pixels too far to the right here, half a cell. A 28 × 28 grid also limits the detail of a mask: on an object 280 pixels wide, one number covers ten. PointRend, a later method, computes extra answers just at the uncertain points along the edge.</Prose>

<H2>{"8. One mask per object, starting from queries"}</H2>
<Prose>Mask R-CNN needs a box first, and it lets two masks claim the same pixel. It also has nothing to say about cloth. Can one method give segments of every kind? Turn the question round. Instead of asking each pixel for its class, let the network propose a fixed number of segments, each with one class and one mask over the whole picture.</Prose>
<Prose>The proposals come from <strong>queries</strong>: learned vectors that gather information from the picture through attention, as in DETR (see <a href={topic('object-detection-yolo-detr-rt-detr')}>Object Detection</a>). At the end each query gives two things: class probabilities, including one for “no object”, and a mask, made by comparing its vector with the features of every pixel. Here are three queries on a strip of eight pixels that crosses the first plate, the second plate and the table.</Prose>
<QueriesFigure />
<Prose>The same output can be read in two ways. For a class map, multiply each query’s probability of “plate” by its mask, add this up over the queries, and compare with the sum for “table”. The two plates merge, as they should. For separate objects, give each pixel to one <strong>owner</strong>, the query with the largest product of its own best class probability and its mask at that pixel. Now the plates stay apart.</Prose>
<Prose>How does a query learn which object is its own? Nobody tells it. For each training picture, every query is compared with every true segment, and the comparison gives a cost. The pairing with the lowest total cost is used, one query per segment. Matched queries are trained towards their segment, and all others towards “no object”. The new part here is the <strong>mask cost</strong>, a sum of cross-entropy and Dice between the two masks:</Prose>
<Program file="queries.py" />
<Output file="queries.py output">{`cost from the class
 [[-1.80 -1.80 -0.04]
 [-1.60 -1.60 -0.10]
 [-0.10 -0.10 -1.80]]
cost from the mask
 [[ 1.54 11.38 15.09]
 [11.67  1.95 10.86]
 [14.72 10.64  1.51]]
best pairs (query, segment): [(0, 0), (1, 1), (2, 2)]

class map: probability x mask, added over the queries
plate [0.90 0.89 0.96 0.93 0.82 0.82 0.20 0.13] 
table [0.11 0.02 0.03 0.13 0.14 0.23 0.73 0.82]
class of each pixel: plate plate plate plate plate plate table table
owner of each pixel:  query 1 query 1 query 1 query 2 query 2 query 2 query 3 query 3`}</Output>
<Prose>Look at the first two columns of the class cost. They are equal in every row, since both segments are plates, so the class cannot decide which query gets which plate. The mask cost can: 1.54 against 11.38 for the first query. The weights 2, 5 and 5 are those of <strong>Mask2Former</strong> (2021).</Prose>
<Prose>Mask2Former’s own idea concerns how a query looks at the picture. In ordinary cross-attention it may attend to every place, and it learns only slowly to stay on its object. In <strong>masked attention</strong>, each layer of the decoder may attend only to places inside the mask that the layer before predicted. Without this restriction, the paper’s model lost 5.9 points of mask AP and 4.8 points of the panoptic quality we are about to define. One architecture then served all three tasks, though it was still trained separately for each.</Prose>

<H2>{"9. Score finding and outlining together"}</H2>
<Prose>A panoptic answer can fail in two ways: it can miss or invent an object, and it can outline an object badly. Mean mask IoU does not see objects at all. Mask AP needs a confidence for each mask and allows masks to overlap, and it says nothing about cloth. <strong>Panoptic quality</strong>, PQ, was made for this case. It has two steps.</Prose>
<Prose><strong>Step one: make pairs.</strong> A predicted segment and a true segment of the same class are a pair if their mask IoU is greater than 0.5. Why exactly “greater”? Take the perfect class map again and give both plates one number. This joined plate has 32 pixels and shares 16 with each true plate, so its IoU is exactly 0.5 with both. If 0.5 were enough, one prediction would have two partners. Above one half this cannot happen, as long as no two segments overlap: a partner must cover more than half of the union, and there is no room for a second. So no matching procedure is needed.</Prose>
<Prose><strong>Step two: count.</strong> For each class, take the pairs, the predicted segments without a partner and the true ones that were missed:</Prose>
<Equation>{"\\begin{aligned}\\text{SQ}&=\\frac{\\text{sum of the pairs' IoU}}{\\text{pairs}}\\\\[4pt]\\text{RQ}&=\\frac{\\text{pairs}}{\\text{pairs}+\\tfrac12\\,\\text{unmatched}+\\tfrac12\\,\\text{missed}}\\\\[4pt]\\text{PQ}&=\\text{SQ}\\times\\text{RQ}\\end{aligned}"}</Equation>
<Prose>Segmentation quality, SQ, is how well the found objects are outlined. Recognition quality, RQ, is how well objects are found; it is the F1 score of the objects. For the plates of answer A, the pairs have mask IoU 0.75 and 0.80, so SQ is 0.775, RQ is 1 and PQ is 0.775. The spoon has mask IoU 0.375. That is no pair, so it counts once as unmatched and once as missed, and its PQ is 0. The class map gave it 0.375. <strong>Did the score fall because of finding or because of outlining?</strong></Prose>
<QualityLab />
<Prose>Shift the second plate by one column and SQ falls from 1 to 0.8 while RQ stays at 1. Shift it by two and its mask IoU is under one half: the pair is lost, RQ drops to 0.5, and SQ jumps back to 1. SQ looks only at pairs, and the plate that is left is drawn perfectly. Give both plates one number and RQ drops at once, although every pixel may have the right class.</Prose>
<Prose>PQ is worked out for each class and then averaged over classes. The average of a product is not the product of the averages: for answer A, mean SQ is 0.593 and mean RQ 0.750, but mean PQ is 0.593, not 0.445. A large and a tiny object also count the same, which is right for counting plates and wrong for measuring area. Stuff takes part with one segment per class and picture.</Prose>
<Prose>Pixels that nobody could label are marked as <strong>ignored</strong>, usually with the number 255 (section 6 says when). They leave the union, and an unmatched prediction that lies mostly on ignored pixels is not counted against you. One difference between scores can trip you up. A class that appears only in predictions gets PQ 0 and enters the average, just as in the mean mask IoU of this lesson. In COCO’s box AP, a class without true objects is left out.</Prose>
<Prose>Is a PQ of 0.7 good? When people labelled the same Cityscapes pictures independently, they reached 69.7 against each other, with SQ 84.2 and RQ 82.1 (papers print the scores times 100). Even they missed or split objects, small ones above all. Our own network shows how much a class map can hide. With skips and cross-entropy, run 1 has a mean mask IoU of 0.820 on the test scenes. Read its map as connected pieces, and the PQ averaged over cup, plate and spoon is 0.330: SQ is 0.801, but RQ only 0.402. There are 3,516 unmatched pieces for 2,580 true objects, because every stray patch counts as an object, however small. The perfect class maps, read in the same way, get 0.801. In the first 40 scenes, half of the 242 unmatched pieces have no more than 3 pixels. No scored object here is smaller than 30 pixels, so one can turn every smaller piece into table: on these 40 scenes PQ then rises from 0.382 to 0.543, against 0.838 for the perfect maps. We found this repair by looking at test scenes, so it is a hint and not a result. The limit should be chosen on validation scenes and tested on others.</Prose>
<FlowCheck prompt="A model’s plate SQ is 0.92 and its plate RQ 0.55. Would sharper outlines help much?"><Prose>These two numbers cannot tell you. SQ says only that the plates which found a partner are drawn well. A plate can be without a partner because nobody saw it, or because it was seen and drawn too badly to pass one half. So look at the mask IoU of the plates that were left over. If many lie just under 0.5, better outlines will turn them into pairs. If they lie near 0, or if one mask covers two plates, the finding is at fault.</Prose></FlowCheck>

<H2>{"10. Large pictures in tiles"}</H2>
<Prose>A scan, a satellite picture or a photograph of a long buffet can be too large for the memory of the graphics card. The usual answer is to cut it into tiles, run the network on each and put the answers together. The catch is at the seams. A pixel next to the cut has lost half of its surroundings, so its answer changes.</Prose>
<TilesFigure />
<Prose>The repair is to let the network read more than it answers for. Around every tile it reads a <strong>margin</strong>, and the answers there are thrown away. How wide must it be? Take a row of 32 cells and four averages of 3 in a row. Each output has then seen 4 cells to either side. Cut the row in the middle, and exactly the 8 cells within 4 of the cut change. A margin of 3 still leaves two wrong; a margin of 4 leaves none.</Prose>
<Program file="tiles.py" />
<Output file="tiles.py output">{`margin 0: cells that change: 12 13 14 15 16 17 18 19
margin 3: cells that change: 15 16
margin 4: cells that change: none

40 pictures of 384 x 384, cut into nine tiles of 128 x 128
whole picture  pixels that differ from the whole picture's answer 0.0000   mean IoU within 8 pixels of a seam 0.845, elsewhere 0.836
margin 0       pixels that differ from the whole picture's answer 0.0069   mean IoU within 8 pixels of a seam 0.722, elsewhere 0.832
margin 16      pixels that differ from the whole picture's answer 0.0010   mean IoU within 8 pixels of a seam 0.843, elsewhere 0.837
margin 32      pixels that differ from the whole picture's answer 0.0003   mean IoU within 8 pixels of a seam 0.847, elsewhere 0.837
margin 64      pixels that differ from the whole picture's answer 0.0000   mean IoU within 8 pixels of a seam 0.845, elsewhere 0.836`}</Output>
<Prose>Now the trained network, on 40 pictures of 384 × 384 pixels cut into nine tiles each. Without a margin only 0.7% of all pixels change their class, which sounds harmless. But they sit at the seams: within 8 pixels of a cut, the mean mask IoU falls from 0.845 to 0.722. A margin of 16 pixels brings it back to 0.843, and with 64 the share of changed pixels is 0.0000 to four decimals. In principle this network can be influenced from farther away than 64 pixels. In these pictures, such distant pixels hardly ever change an answer, and that is something to measure and not to assume.</Prose>
<Prose>Three more things to know:</Prose>
<ul>
<li>Move tiles only by multiples of the network’s total shrink, 16 here. Otherwise the halving steps group other pixels together, and the answers differ even with a wide margin.</li>
<li>The promise of an exact match holds for layers that see only their neighbourhood. Attention over the whole tile, or a normalisation that averages over it, depends on every pixel of the tile. Then people overlap the tiles and average the scores, giving more weight to the middle of each; nnU-Net overlaps by half.</li>
<li>An object that crosses a seam gets a different number on each side. Its parts have to be joined afterwards, for example where their masks agree in the overlap.</li>
</ul>

<H2>{"11. What people use, December 2026"}</H2>
<Prose>These are the starting points I would try, based on sources read on 23 December 2026. The numbers are the authors’ own.</Prose>
<Table caption="Three starting points" headings={['Situation', 'Try first', 'Why, and what to watch']} rows={[
  ['A fixed list of classes and few labelled pictures', 'an encoder–decoder with skips, carefully tuned', 'In a strict comparison on 3D medical scans (2024), well-tuned U-Nets were still the best, and many claims of having beaten them did not hold. That is evidence for scans, not for every kind of picture.'],
  ['Separate objects, or both together, in everyday photographs', 'a query model on a large pretrained vision transformer', 'EoMT (2025) drops nearly all extra parts around the transformer. With the large model and its pretraining, its authors report PQ 56.0 on COCO. With a small transformer it stays 5.8 points behind a model that has the extra parts, so the simplicity depends on size and pretraining.'],
  ['No fixed list of classes, or an outline wanted from a click', 'a promptable model', <>See <a href={topic('foundation-models-for-segmentation-sam-sam-2')}>Foundation Models for Segmentation (SAM, SAM 2)</a>. It gives masks; whether they have the right class is a separate question.</>],
]} />
<Prose>To read such numbers, ask four questions. Which score, on which data? Same pretraining and picture size on both sides? Whose hardware, if a speed is given? And who measured it? Then test on your own pictures, with rows per class.</Prose>
<Prose>Whatever the model, a useful report is short. For our network with skips, trained with cross-entropy, it could read: “500 drawn test scenes, scored once; three training runs. Mean mask IoU 0.820, 0.850 and 0.851, pixels added per class over all scenes; the best simple rule has 0.418. Per class, lowest to highest run: table 0.977 to 0.981, cloth 0.971 to 0.977, cup 0.803 to 0.843, plate 0.827 to 0.867, spoon 0.519 to 0.591. Mean boundary IoU with a band of 2 pixels: 0.581, 0.637 and 0.640. Objects with fewer than 30 visible pixels are ignored. Not tested on photographs.”</Prose>

<H2>{"12. Practice"}</H2>
<Prose>Work on paper or with the programs, then open the solution.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Which answer does the job need? · core"}</H3>
<Prose>Choose a class map, object masks or both: (a) the share of a field covered by weeds; (b) the number and size of the bottles in a crate; (c) a robot vacuum cleaner that must know the free floor and drive around each chair; (d) the roof area of a village for a solar plan; (e) blurring every car in a street picture.</Prose>
<details><summary>Hint</summary><Prose>Ask whether two touching objects of the same kind may be joined without harm, and whether anything uncountable matters.</Prose></details>
<details><summary>Solution</summary><Prose>(a) A class map: only area matters. (b) Object masks: joined bottles would spoil both count and size. (c) Both: floor is stuff, chairs are things. (d) A class map gives the total roof area. If the plan is made house by house, touching roofs must be apart, and object masks are needed. (e) A class map is enough to blur all cars. If some owners agreed to be shown, the cars must be separate. For (d) and (e) either answer is right with its reason.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. A hallway by hand · core"}</H3>
<Prose>Classes: 0 floor, 1 rug, 2 shoe, 3 bag, 4 ball. Truth, five rows of six pixels: 000111, 002111, 022111, 000111, 000000. Prediction: 000111, 000111, 022211, 000311, 000001. Give the mask IoU and Dice of floor, rug and shoe, the pixel accuracy, and the mean mask IoU. What do you do with bag and ball?</Prose>
<details><summary>Hint</summary><Prose>For each class count the shared pixels, the true pixels and the predicted pixels. Then ask for each class whether it occurs in the truth, in the prediction, or in neither.</Prose></details>
<details><summary>Solution</summary><Prose>Floor: 14 shared, 15 true, 15 predicted, so IoU 14/16 = 0.875 and Dice 28/30 = 0.933. Rug: 10 shared, 12 and 11, so 10/13 = 0.769 and 20/23 = 0.870. Shoe: 2 shared, 3 and 3, so 2/4 = 0.5 and 4/6 = 0.667. Pixel accuracy is 26/30 = 0.867. The bag is predicted once and is not in the truth: IoU 0, and it counts. The ball is in neither and is left out. The mean over four classes is 0.536. Leaving the bag out as well would give 0.715, so say which rule you used.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Two models, one average · core"}</H3>
<Prose>A cleaning robot must not swallow shoes. Model X has mask IoU 0.95 for floor, 0.85 for rug and 0.60 for shoe. Model Y has 0.99, 0.93 and 0.48. Compare the means. Which model would you choose, and what else would you want to know before deciding?</Prose>
<details><summary>Hint</summary><Prose>The robot is hurt by one class only. And IoU mixes two kinds of mistake.</Prose></details>
<details><summary>Solution</summary><Prose>Both means are 0.80, so the average cannot decide. X is better at shoes, the class that matters here. But IoU does not say whether shoes are missed or drawn too large. A model that draws shoes too large only makes the robot take a detour. Ask for the share of shoes that were missed completely, on pictures the robot will really see, and for the smallest shoes.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. When the coarse row is wrong · core"}</H3>
<Prose>Use the rule of section 4, 6 × coarse + brightness − 12. This time the spoon’s handle is at place 1 with brightness 9, a glint is at place 6 with brightness 8, and all other places have 2. The deep layers were fooled by the glint, and the coarse row is still 0 1. Work out the eight values. What does the network answer? Would switching the skip off help? What does this say about skips?</Prose>
<details><summary>Hint</summary><Prose>Copy the coarse row up to 0 0 0 0 1 1 1 1 before you add.</Prose></details>
<details><summary>Solution</summary><Prose>The values are −10, −3, −10, −10, −4, −4, 2, −4. The glint at place 6 is called spoon, and the real handle is missed although it is the brightest pixel. With the skip off, 6 × coarse − 3 gives four spoon places, 4 to 7, all wrong. A skip makes the place exact, but it does not repair a wrong idea of what is there. Here the deep layers need better evidence.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Classes that nobody labelled · diagnose"}</H3>
<Prose>A set of street pictures has been labelled with only two classes: 0 for background and 6 for traffic signs. The training script doubles the size of pictures and labels and stores the labels as whole numbers by cutting off the decimals. All signs in the set are upright rectangles. A check then reports the classes 0, 1, 3, 4 and 6. Classes 1 and 4, bicycle and bus, form thin lines around every sign, and at each of its corners sits one pixel of class 3, person. Explain exactly where 1, 3 and 4 come from, and write down what to change.</Prose>
<details><summary>Hint</summary><Prose>When a row is doubled with bilinear weights, a new pixel next to a join takes three quarters from one side and one quarter from the other. A picture is doubled in height as well as in width.</Prose></details>
<details><summary>Solution</summary><Prose>At the edge of a sign the resize mixed 0 and 6 as if they were amounts: a quarter of 6 is 1.5 and three quarters are 4.5. Without decimals they become 1 and 4. At a corner the mixing happens in both directions: the pixel just inside takes 3/4 × 3/4 = 9/16 of the 6, which is 3.375 and becomes 3. Resize labels by copying the nearest pixel, in PyTorch with mode nearest-exact, and keep the smooth resize for the pictures. Then add a check that the classes after loading are among those in the file.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Panoptic quality with an ignored corner · core"}</H3>
<Prose>One picture holds four true boats: K with 40 pixels, L with 30, M with 20 and N with 10. Five boats are predicted. P1 has 40 pixels, 36 of them on K and 4 on water. P2 covers all of L and M and nothing else. P3 is one half of N, 5 pixels, and P4 the other half. P5 has 12 pixels, 9 of them in a corner marked as ignored and 3 on water. Find SQ, RQ and PQ for boats. What went wrong with each boat?</Prose>
<details><summary>Hint</summary><Prose>Work out the mask IoU of every overlapping pair and compare it with 0.5. Then ask whether each leftover prediction counts.</Prose></details>
<details><summary>Solution</summary><Prose>P1 and K: 36/44 = 0.818, a pair. P2 and L: 30/50 = 0.6, a pair; P2 and M: 20/50 = 0.4, no pair. P3 and P4 each have 5/10 = 0.5 with N, which is not above one half. P5 lies mostly on ignored pixels and is not counted. So there are 2 pairs, 2 unmatched (P3, P4) and 2 missed (M, N). SQ = (0.818 + 0.6)/2 = 0.709, RQ = 2/(2 + 1 + 1) = 0.5 and PQ = 0.355. M was joined to L and N was cut in two. L has a partner but a loose outline, which is the trace that joining left in SQ.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. A loss for rust · apply"}</H3>
<Prose>Rust covers 0.2% of the pixels in pictures of a bridge. The probabilities will be used twice: to draw a map, and to tell an engineer how likely rust is at a place. A colleague proposes to weight rust pixels 50 times in the cross-entropy. For a network that cannot yet tell rust from paint, which single probability would it settle at, without and with the weight? What would you do?</Prose>
<details><summary>Hint</summary><Prose>Set the two sides of the scale equal, with w = 1 and with w = 50.</Prose></details>
<details><summary>Solution</summary><Prose>Without a weight it settles at 0.002. With it, (1 − 0.002) p = 50 × 0.002 × (1 − p), so p = 0.1/1.098 = 0.091, about 45 times too high as a frequency. The weight may well give a better map, but its numbers must not be passed to the engineer as they are. One route is to train with plain cross-entropy and choose, on validation pictures, a lower limit than 0.5 for the map. Another is to train with the weight or with added Dice and correct the probabilities on validation pictures afterwards. Compare both on rust’s own mask IoU and on how often “10%” comes true.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Plan the tiles · apply"}</H3>
<Prose>A picture has 2,000 × 3,000 pixels. The network shrinks by 32 in total, uses only convolutions and pooling, and each answer depends on at most 95 pixels to either side. The card can take squares of 512 × 512. To keep the program simple, every tile gets the same margin on all four sides, also at the border of the picture. Choose the margin and the size of the kept part, count the tiles, and compare with tiles without a margin. Could you save tiles if that rule were dropped?</Prose>
<details><summary>Hint</summary><Prose>The margin must be at least 95 and fit the steps of the network. The kept part is what remains of 512.</Prose></details>
<details><summary>Solution</summary><Prose>The smallest multiple of 32 that is at least 95 is 96. The kept part is 512 − 2 × 96 = 320, itself a multiple of 32. That takes 7 rows (2,000/320 = 6.25) and 10 columns (3,000/320 = 9.4), or 70 tiles. Without a margin it would be 4 × 6 = 24. The exact answer costs nearly three times the work. At the border of the picture there is no seam to protect, so without the rule the first and last tile of a row or column can keep 512 − 96 = 416 pixels. (Where a margin would reach outside the picture, it must be filled in the way the network fills the border of the whole picture.) Then 6 rows (416 + 4 × 320 + 416 = 2,112) and 9 columns (3,072) are enough: 54 tiles, 2.25 times the work, and still exact. A smaller margin may do if you measure how many pixels change.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"9. Leaves on a plant · transfer"}</H3>
<Prose>You photograph potted plants from above every day and want the area of each leaf, to see which ones stop growing. Leaves overlap, their edges are sometimes blurred, and stems are 2 pixels wide. Decide which kind of answer you need, which method you would try first, how you would score it, what you would do with blurred edges, and name one failure your score would hide.</Prose>
<details><summary>Hint</summary><Prose>Follow one leaf from day to day. What must stay the same, and what can a photograph from above not show?</Prose></details>
<details><summary>Solution</summary><Prose>There is more than one good plan; this is an example. Object masks are needed, because area is wanted per leaf. A box-based or a query-based model is a reasonable start; connected pieces will join overlapping leaves. Score with PQ for leaves, SQ and RQ shown apart, and add the error in leaf area, which is what the study uses. Give boundary IoU for the edges, with its band. Label some pictures twice and mark edges on which the two people differ by more than a few pixels as ignored. Test on plants that were not in training, not merely on other days of the same plants. Hidden failure: a mask covers only the visible part, so a leaf that is slowly covered by another seems to shrink while every mask is perfect. Stems would need their own row, since they add almost nothing to an average by area.</Prose></details></div>

<section className="lesson-ending lesson-ending--learning" data-lesson-ending="learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://visionbook.mit.edu/object_recognition_v3.html">Torralba, Isola and Freeman, Foundations of Computer Vision, chapter 50</a>, free online. Sections 50.5 and 50.6 go with sections 1 to 3 and 7 here, with photographs and everyday classes.</li>
<li><a href="https://d2l.ai/chapter_computer-vision/fcn.html">Zhang, Lipton, Li and Smola, Dive into Deep Learning, section 20.11</a>. A fully convolutional network trained on real photographs, with code. Section 20.9 before it explains the data set.</li>
<li><a href="https://distill.pub/2016/deconv-checkerboard/">Odena, Dumoulin and Olah, Deconvolution and Checkerboard Artifacts</a>. Pictures you can play with, about uneven coverage. Read it after section 4.</li>
<li><a href="https://arxiv.org/abs/2302.01790">Reinke and colleagues, Understanding metric-related pitfalls in image analysis validation</a>. A long catalogue of ways in which scores mislead, mostly drawn. Good after section 6.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/1411.4038">Long, Shelhamer and Darrell (2015), Fully Convolutional Networks</a>: section 3, and the remark on class balancing in section 5.</li>
<li><a href="https://arxiv.org/abs/1505.04597">Ronneberger, Fischer and Brox (2015), U-Net</a>: section 4; also the overlapping tiles of section 10.</li>
<li><a href="https://arxiv.org/abs/1606.04797">Milletari, Navab and Ahmadi (2016), V-Net</a>: the Dice loss with squares. <a href="https://arxiv.org/abs/1911.01685">Bertels and colleagues (2019)</a>: Dice losses against cross-entropy on five medical tasks.</li>
<li><a href="https://arxiv.org/abs/1809.10486">Isensee and colleagues (2018), nnU-Net</a>: cross-entropy plus Dice, tiles that overlap by half. <a href="https://arxiv.org/abs/2404.09556">nnU-Net Revisited (2024)</a>: the strict comparison of section 11.</li>
<li><a href="https://arxiv.org/abs/2103.16562">Cheng and colleagues (2021), Boundary IoU</a>, and <a href="https://arxiv.org/abs/2003.07311">Shit and colleagues (2021), clDice</a>: section 6.</li>
<li><a href="https://arxiv.org/abs/2310.19252">Wang and colleagues (2023), Revisiting Evaluation Metrics for Semantic Segmentation</a>: pooled and per-picture averages.</li>
<li><a href="https://arxiv.org/abs/1604.01685">Cordts and colleagues (2016), Cityscapes</a>: agreement between labellers and the position baseline.</li>
<li><a href="https://arxiv.org/abs/1703.06870">He and colleagues (2017), Mask R-CNN</a>: section 7. <a href="https://arxiv.org/abs/1912.08193">Kirillov and colleagues (2020), PointRend</a>: finer edges.</li>
<li><a href="https://arxiv.org/abs/2107.06278">Cheng, Schwing and Kirillov (2021), MaskFormer</a>: one output read in two ways. <a href="https://arxiv.org/abs/2112.01527">Cheng and colleagues (2022), Mask2Former</a>: masked attention, loss weights.</li>
<li><a href="https://arxiv.org/abs/1801.00868">Kirillov and colleagues (2019), Panoptic Segmentation</a>: PQ, the proof about one half, agreement between people. The official scoring code is <a href="https://github.com/cocodataset/panopticapi/blob/master/panopticapi/evaluation.py">panopticapi</a>; it was read for the rules on ignored pixels but not run here.</li>
<li><a href="https://arxiv.org/abs/2503.19108">Kerssies and colleagues (2025), Your ViT is Secretly an Image Segmentation Model</a>: EoMT.</li>
<li><a href="https://docs.pytorch.org/vision/0.21/generated/torchvision.ops.roi_align.html">torchvision 0.21, roi_align</a>: the meaning of aligned.</li>
<li>Photograph: coffee by Rachel Michetti (CC0), shipped with <a href="https://scikit-image.org/docs/stable/api/skimage.data.html">scikit-image</a>. All other pictures are drawn by <Id>{"scenes.py"}</Id>; <a href={files + 'data-provenance.md'}>about the data</a> and <a href={files + 'README.md'}>how to run the programs</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say whether a job needs a class map, object masks or both; compute mask IoU, Dice and panoptic quality from small grids and state the rules for absent and ignored pixels; explain what shrinking loses and what a skip connection returns; choose a loss for a rare class and name its price; tell a missed object from a poor outline; follow a mask from a box or from a query; and cut a large picture into tiles with the right margin.</Prose>
<Prose>Related lessons: <a href={topic('object-detection-yolo-detr-rt-detr')}>Object Detection</a> has the boxes, the matching and average precision that sections 7 and 8 rely on. <a href={topic('depthwise-separable-dilated-convolutions')}>Depthwise Separable & Dilated Convolutions</a> shows another way to a wide view, without shrinking so far. <a href={topic('imbalanced-learning-smote-cost-sensitive-learning')}>Imbalanced Learning</a> goes further into rare classes, and <a href={topic('data-annotation-labeling')}>Data Annotation & Labeling</a> into disagreement between people.</Prose>
<Prose>Lessons that build on this one: <a href={topic('foundation-models-for-segmentation-sam-sam-2')}>Foundation Models for Segmentation (SAM, SAM 2)</a> gets a mask from a click, and <a href={topic('medical-imaging-segmentation-detection-classification')}>Medical Imaging</a> uses Dice and lesion counts where a missed spot has consequences for a patient.</Prose>
</section>
</div> };
