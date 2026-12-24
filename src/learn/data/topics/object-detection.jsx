import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { AssignFigure, CurveFigure, FramesFigure, OverlapFigure, PlaceFigure, PullFigure, RtDetrFigure, SlotsFigure, SpoonsFigure, StagesFigure, TrayFigure } from '../../components/lesson-labs/object-detection-reading-flow/DetFigures.jsx';
import { AssignLab, MatchingLab, OverlapLab, SuppressLab } from '../../components/lesson-labs/object-detection-reading-flow/DetLabs.jsx';
import { Table } from '../../components/lesson-labs/object-detection-reading-flow/DetShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/object-detection/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-what-a-detector-must-output", "1. What a detector must output"], ["2-a-box-and-how-much-two-boxes-agree", "2. A box, and how much two boxes agree"], ["3-an-answer-at-every-place", "3. An answer at every place"], ["4-which-place-learns-which-object", "4. Which place learns which object?"], ["5-losses-for-boxes", "5. Losses for boxes"], ["6-one-object-many-boxes", "6. One object, many boxes"], ["7-average-precision-from-ranked-boxes", "7. Average precision from ranked boxes"], ["8-two-stages-then-one", "8. Two stages, then one"], ["9-detr-a-set-of-answers", "9. DETR: a set of answers"], ["10-rt-detr-and-detectors-without-suppression", "10. RT-DETR and detectors without suppression"], ["11-what-one-number-hides", "11. What one number hides"], ["12-practice", "12. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Object Detection (YOLO, DETR, RT-DETR)', readTime: '~80 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="det-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Edge coordinates, as in Digital Images, Sampling, Color & Geometric Transforms; strides and receptive fields, as in Convolution, Pooling & Receptive Fields; cross-entropy and the focal factor, as in Loss Functions; precision, recall and average precision, as in Evaluation Metrics. Section 9 also uses queries, keys and values from Self-Attention & Multi-Head Attention.">Follow one network from its feature grid to a scored list of boxes, see why it reports the same spoon twice and how training can prevent that, and judge a detector by more than one number.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 4, 6, 7, 9 and 11, and do practices 1, 2, 4, 5 and 6. They are marked “core” because they need only these sections; one question in practice 1 is marked for later. Sections 5, 8 and 10 can wait. Sections 8 and 10 describe systems that change quickly, so their claims carry dates.</Prose>
<Prose>A camera above the till of a canteen looks straight down at a tray. A classifier could say that the picture contains a cup. The till needs more: every cup, plate and spoon, each once, and where it lies. On an empty tray the right answer is an empty list.</Prose>
<TrayFigure />
<Prose>One picture needs six rows, the other none. A network has a fixed number of outputs, and nobody tells it how many objects to expect. Everything in this lesson, from grids to suppression to object queries, is an answer to that mismatch.</Prose>

<H2>{"1. What a detector must output"}</H2>
<Prose>A detector returns a list of <strong>detections</strong>. Each has a class, a box, and a <strong>score</strong>: a number that says how strongly the network stands behind this row. The score is used for ranking and is not promised to be a probability. The labelled objects are called <strong>truths</strong>. Three things make the list unusual as a target for learning:</Prose>
<ul><li><strong>Its length varies.</strong> A tray may hold no object or eight.</li>
<li><strong>Its order means nothing.</strong> Writing the plate first or last is the same answer, so a training loss may not punish the order.</li>
<li><strong>Repeating a row is an error.</strong> Two boxes on one spoon make the till charge for two.</li></ul>
<Prose>It helps to see why the obvious designs fail. A network that fills eight numbered rows, trained to write objects from left to right, must change every row when one new cup appears at the left edge. A classifier that is run on every window of the picture needs no such order, but there are very many windows of every size and shape, and several neighbouring windows will all say “cup”. A classifier with one answer for the whole picture has nowhere to put the second cup.</Prose>
<Prose>Modern detectors keep the good part of the window idea. They ask many places of the picture at once, inside one network, and let nearly all of them answer “nothing here”. Two questions come first: how do we say that a box is right, and how does a place name a box?</Prose>

<H2>{"2. A box, and how much two boxes agree"}</H2>
<Prose>A box is four numbers. Here they are <M>{"[x_1, y_1, x_2, y_2]"}</M>, the left, top, right and bottom side in the edge coordinates of <a href={topic('digital-images-sampling-color-geometric-transforms', '#4-where-is-a-pixel-edge-and-index-coordinates')}>Digital Images</a>: x to the right, y down, (0, 0) at the outer corner of the first pixel. The cup of this section has the box [40, 24, 64, 48]. The same box is [40, 24, 24, 24] as corner and size, the format of COCO files, and [52, 36, 24, 24] as centre and size, the format of many networks. A box read in the wrong format is still four plausible numbers, so check the format before anything else.</Prose>
<Prose>How good is a guess that lies 8 pixels too far to the right? Count squares.</Prose>
<OverlapFigure />
<Prose><strong>Intersection over union</strong>, IoU, divides the area that two boxes share by the area they cover together:</Prose>
<Equation>{"\\text{IoU}(A,B)=\\frac{|A\\cap B|}{|A\\cup B|}=\\frac{384}{768}=0.5"}</Equation>
<Prose>It is 1 for equal boxes and 0 for boxes that do not touch. The area together is 576 + 576 − 384 = 768: the two areas count the shared part twice, so it is subtracted once. IoU has no unit: double every coordinate and it stays the same. That is also why it is strict with small and thin objects. A slip of 4 pixels leaves the cup at 0.714 and takes the upright spoon, 8 pixels wide, down to 0.333.</Prose>
<Prose>For boxes that do not touch, IoU is 0 whether they are 1 pixel apart or 100. <strong>Generalised IoU</strong> also looks at the smallest box <M>{"E"}</M> around both, and subtracts the share of it that belongs to neither:</Prose>
<Equation>{"\\text{GIoU}=\\text{IoU}-\\frac{|E|-|A\\cup B|}{|E|}"}</Equation>
<Prose>Its values run from −1 to 1. Move the guess 32 pixels, so that a gap of 8 opens. The box around both is 56 × 24 = 1,344, of which 192 belong to neither, so GIoU is 0 − 192/1,344 = −0.143. At a gap of 40 it falls to −0.455.</Prose>
<Prose><strong>What does IoU notice, and what does it miss?</strong> Try the same slips on the cup and on the spoon. Then push the guess so far that the boxes come apart, and watch which of the two numbers still moves.</Prose>
<OverlapLab />
<Prose>The program also converts the formats and compares its numbers with torchvision. The block about one step of gradient descent belongs to section 5. Two lines of the first table show something that GIoU cannot see either: a small box inside a large one scores 0.25 wherever it lies, because the box around both never changes.</Prose>
<Program file="boxes.py" />
<Output file="boxes.py output">{`one cup in three formats, all turned into corners [x1, y1, x2, y2]
  corner and size [40, 24, 24, 24] -> [40.0, 24.0, 64.0, 48.0]
  centre and size [52, 36, 24, 24] -> [40.0, 24.0, 64.0, 48.0]

                         IoU     GIoU    sum of side errors
  half shared               0.500   0.500     16
  cup, 4 px to the right    0.714   0.714      8
  spoon, 4 px to the right  0.333   0.333      8
  apart by 8                0.000  -0.143     64
  apart by 40               0.000  -0.455    128
  small box inside          0.250   0.250     24
  same, moved               0.250   0.250     24

which way one step of gradient descent moves the sides x1, y1, x2, y2 (times 1000)
  cup, 4 px to the right   1 - IoU  [-35.7, 0.0, -25.5, 0.0]
  cup, 4 px to the right   1 - GIoU [-35.7, 0.0, -25.5, 0.0]
  cup, 4 px to the right   L1 / 128 [-7.8, 0.0, -7.8, 0.0]
  apart by 8               1 - IoU  [0.0, 0.0, 0.0, 0.0]
  apart by 8               1 - GIoU [-17.9, 0.0, 2.6, 0.0]
  apart by 8               L1 / 128 [-7.8, 0.0, -7.8, 0.0]
  small box inside         1 - IoU  [-20.8, -20.8, 20.8, 20.8]
  small box inside         1 - GIoU [-20.8, -20.8, 20.8, 20.8]
  small box inside         L1 / 128 [-7.8, -7.8, 7.8, 7.8]

largest difference from torchvision over 200 x 200 random boxes: IoU 0.0e+00, GIoU 0.0e+00`}</Output>

<H2>{"3. An answer at every place"}</H2>
<Prose>The trays are pictures of 128 × 128 pixels. A few convolution layers with strides turn such a picture into a grid of 16 × 16 feature vectors, 64 numbers each. The <a href={topic('convolution-pooling-receptive-fields')}>convolution lesson</a> calls the distance between neighbouring outputs, measured in input pixels, the jump. Detector papers call it the <strong>stride</strong> of the grid. Here it is 128/16 = 8.</Prose>
<Prose>Each cell of this grid is a <strong>place</strong>. The place in row 4, column 6, counting from 0, has its centre at <M>{"x=(6+\\tfrac12)\\cdot 8=52"}</M> and <M>{"y=(4+\\tfrac12)\\cdot 8=36"}</M>. A small stack of convolutions, the same at every place, turns the features around it into seven numbers.</Prose>
<PlaceFigure />
<Prose>Three numbers are class scores. Each class has its own sigmoid, so “nothing here” needs no class of its own: all three are simply low. The other four are distances from the centre of the place to the left, top, right and bottom side, <M>{"l, t, r, b"}</M>. The box follows by adding and subtracting:</Prose>
<Equation>{"\\begin{aligned}{}[x_1,y_1,x_2,y_2]&=[52-l,\\;36-t,\\;52+r,\\;36+b]\\\\&=[41,\\;23,\\;66,\\;47]\\end{aligned}"}</Equation>
<Prose>Its IoU with the cup’s true box is 0.818. The network outputs the logarithm of each distance divided by a constant, so that the distances stay positive and one step means the same percentage for a cup and for a plate.</Prose>
<Prose>This is <strong>dense prediction</strong>: 256 places, 256 classified boxes, one pass through the network. A place sees more than its own cell, because its receptive field reaches further. That is how it can name the sides of a plate much larger than the 8 × 8 pixels it stands for.</Prose>
<FlowCheck prompt="A place lies just outside the plate. Could its four numbers name the plate’s box exactly?">
<Prose>No. Each distance is positive, so the left side always comes out to the left of the place and the right side to its right, and the same holds for top and bottom. Every box that a place can name contains the centre of that place.</Prose>
</FlowCheck>

<H2>{"4. Which place learns which object?"}</H2>
<Prose>For training, every place needs a target. The label file does not give one: it lists objects, not places. The missing link is a rule, the <strong>assignment</strong>, and much of the progress in detection has been progress in this rule. A place that is given an object is called a <strong>positive</strong>. It learns the object’s class and its four distances. Every other place learns that all three class scores should be low, and gets no box loss.</Prose>
<Prose>Here is one tray under three rules. It has a cup on a plate, a spoon at the bottom, and a pair of spoons at the top. The number beside each object counts the places that learn it.</Prose>
<AssignFigure />
<Prose>The simplest rule gives an object to the one place whose cell holds its centre. The first YOLO, a detector of 2015, worked like this. Very few places learn anything, and a neighbour one step away is told “nothing here” although it sees nearly the same picture.</Prose>
<Prose>The second rule accepts every place inside the box and within 1.5 strides of its centre. Now several places learn each object, which is called <strong>one-to-many</strong> assignment. When two objects want the same place, the smaller box takes it, on the grounds that the larger one has other places to spare. The cup does take places from the plate here, and the plate has enough left.</Prose>
<Prose>The third rule uses two grids. Small objects learn on the grid with stride 8, objects at least 30 pixels long on a coarser one with stride 16. A small cup and its plate then learn on different grids. The cup in the drawing is 31 pixels long with its handle, just long enough for the coarse grid, so here the two still share it. Large detectors have three to five such grids. In a <strong>feature pyramid</strong>, a top-down path carries what the coarse grids know back to the fine ones, so that the fine grid is not limited to shallow features.</Prose>
<Prose>Look at spoon 5. It gets no place under any rule: its neighbour’s box is a little smaller and takes them all. On 500 drawn trays, the third rule leaves 50 of 1,924 objects with no place at all. All 50 are spoons that lie beside another spoon, 5.5% of the spoons. Training never asks the network to find them. This number belongs to these trays and these small grids. The authors of FCOS, a detector of 2019 that uses the smallest-box rule, counted a related thing on COCO: positive places that lie in the boxes of objects of different classes. With several grids their share fell from 17.8% to 3.8%. A repair is easy: afterwards, give each forgotten object the nearest place that some other object can spare.</Prose>
<Prose><strong>Which places learn the cup, and what is left for the plate?</strong> Move the cup over the plate under each rule. With the centre rule, also move it by a pixel or two at a time.</Prose>
<AssignLab />
<Prose>With the centre cell, moving the cup inside one cell changes nothing, and crossing a border changes everything at once. When both centres share a cell, the plate disappears from training. With the second rule a cup near the plate’s centre takes every place that the plate could have, and again nothing is left. Two grids solve this case, but not two objects of the same size in one spot.</Prose>
<H3>{"Anchors, or no anchors"}</H3>
<Prose>Many detectors do not predict distances from nothing. They put a few preset boxes, <strong>anchors</strong>, at every place: a square, a wide one, a tall one, in several sizes. The network classifies each anchor and predicts how to shift and stretch it. Assignment then goes by overlap. In Faster R-CNN, a detector of 2015, an anchor is positive if its IoU with an object is above 0.7, or if it is the best anchor for that object.</Prose>
<Prose>With anchors a cup and a plate at the same place can go to different anchors, and a network starts from boxes of sensible shape. The price is a list of shapes to choose for each data set, and more outputs. The design of section 3 is <strong>anchor-free</strong>. The two differ less than their names suggest: when Zhang and colleagues gave an anchor detector and an anchor-free one the same rule for choosing positives, their scores on COCO became nearly equal. What counted was the assignment.</Prose>
<Prose>Assignment can also use the network’s current answers: among the places near an object, take those whose class score and box are already best. YOLOX (2021) and many later detectors do this. Section 8 puts these names in order. Section 9 takes the idea to its end.</Prose>
<H3>{"Almost every place is empty"}</H3>
<Prose>With both grids there are 256 + 64 = 320 places and 960 class scores per tray. On average 18.3 places learn an object under the third rule. The detectors for which focal loss was made face about 100,000 candidate places per picture. If every empty place adds a little loss, the empties outweigh the objects by their number alone. Three habits deal with that.</Prose>
<ul><li><strong>Focal loss</strong> multiplies the cross-entropy of an answer by <M>{"(1-p_t)^\\gamma"}</M>, where <M>{"p_t"}</M> is the probability given to the right answer. Easy empties fade. <a href={topic('loss-functions-ce-mse-focal-contrastive-triplet')}>Loss Functions</a> derives it; the detector here uses <M>{"\\gamma=2"}</M>.</li>
<li><strong>A low starting score.</strong> With a bias of 0 every score starts at 0.5, and with plain cross-entropy the empty outputs then pull on the network with a total force of 471 against 9 from the positive ones. If every score starts at <M>{"\\pi=0.01"}</M>, the forces are 9.4 and 18. The bias that does this is <M>{"-\\ln\\frac{1-\\pi}{\\pi}=-4.6"}</M>.</li>
<li><strong>Dividing by the number of positives</strong>, not by the number of places. The class loss then has about the same size for one object on a small grid as for one on a large grid.</li></ul>
<Prose>The program holds both rules used in this lesson: one-to-many, as above, and a second one for section 9.</Prose>
<Program file="assign.py" />
<Output file="assign.py output">{`a cost table: 3 objects, 4 slots
[[0.2 1.5 1.6 1.4]
 [1.8 0.3 0.4 1.5]
 [1.7 0.5 1.3 1.6]]
cheapest first: [(0, 0), (1, 1), (2, 2)] total 1.8
all 24 ways, three best: [(1.1, (0, 2, 1)), (1.8, (0, 1, 2)), (2.1, (0, 1, 3))]
SciPy: [(0, 0), (1, 2), (2, 1)] total 1.1

smallest box wins, repair=False: 18.3 of 320 places learn an object, 0 to 9 per object, mean 4.8
  objects without a place: 50 of 1924, of which spoons: 50 (5.5% of all spoons)

smallest box wins, repair=True: 18.3 of 320 places learn an object, 1 to 9 per object, mean 4.8
  objects without a place: 0 of 1924, of which spoons: 0 (0.0% of all spoons)
start at p=0.5: pull of empty outputs 470.8, of the others 9.2
start at p=0.01: pull of empty outputs 9.4, of the others 18.1

same pairs as the RT-DETR matcher in transformers: True`}</Output>

<H2>{"5. Losses for boxes"}</H2>
<Prose>A positive place has predicted a box and knows the true one. How should the error be measured? The sum of the four side errors, the <strong>L1</strong> distance, is the direct choice. But it gives the cup and the spoon of section 2 the same loss for the same slip, 8 pixels in total, although the spoon’s box is far worse as a detection. Dividing the errors by the picture’s size does not help, since both are divided by the same number.</Prose>
<Prose>One can also train on what will be judged and use <M>{"1-\\text{IoU}"}</M> as the loss. The drawing shows what each loss does to the sides of a wrong box.</Prose>
<PullFigure />
<Prose>L1 pulls every wrong side with the same force, near or far. <M>{"1-\\text{IoU}"}</M> pulls harder when the box is small, but not at all once the boxes are apart: IoU is 0 there and stays 0 for any small step. <M>{"1-\\text{GIoU}"}</M> still pulls. It brings the near side in, and at the same time it pushes the far side a little further out, with about a seventh of the force. The box first grows toward the object and shrinks once it overlaps.</Prose>
<Prose>In the last column the two IoU losses give the same arrows, because GIoU equals IoU when one box lies inside the other. They stretch all four sides, with no hint about which side is furthest off. For that reason detectors often add the losses. The one in this lesson uses</Prose>
<Equation>{"L_{\\text{box}}=2\\,(1-\\text{GIoU})+\\tfrac{1}{128}\\textstyle\\sum|\\text{side error}|"}</Equation>
<Prose>Later variants add a term for the distance between the centres or for the difference in shape. They follow the same plan: keep IoU as the measure, and add a pull where IoU has none.</Prose>

<H2>{"6. One object, many boxes"}</H2>
<Prose>One-to-many training asks several places to report the same cup, and at test time they do. The usual repair is <strong>non-maximum suppression</strong>, NMS: keep the best-scored box, delete every box of the same class that overlaps it by more than an <strong>IoU limit</strong> (libraries often call it the IoU threshold), and repeat with the best box that is left. The word means that whatever is not the local maximum is removed. The rule assumes that two boxes in nearly the same position show the same object. These two do not:</Prose>
<SpoonsFigure />
<Prose>The spoons barely touch, but each lies diagonally across its box, so the boxes are filled mostly with table and with each other. Now trace the rule by hand. Boxes P and Q come from one spoon, R and S from the other, and T is a cup.</Prose>
<FramesFigure />
<Prose>P has the highest score, 0.90, and stays. With an IoU limit of 0.5 it deletes Q, which is right, S, and also R, which was the best box of the second spoon. Raise the limit to 0.7 and R survives: its IoU with P is only 0.54. R then deletes S (0.91), and P deletes Q (0.88), so every object has exactly one box. At 0.95 all five boxes stay.</Prose>
<Prose>So the limit cuts both ways. Too low, and real neighbours vanish. Too high, and duplicates come back. A limit that suits spoons side by side may let two boxes stay on every lone cup.</Prose>
<Prose><strong>Which IoU limit reports every object once?</strong> The boxes in this lab come from the small detector of this lesson, trained with one-to-many assignment and shown with every box that scores at least 0.31. Search for a good limit on the first two trays, then see how much it matters on the third.</Prose>
<SuppressLab />
<Prose>No limit suits all three trays. On the first, 0.45 and 0.5 leave exactly one box per object. Lower limits delete the second of two close spoons, and at 0.85 there are five duplicates. On the second tray the overlapped spoon needs a limit of at least 0.85, just where the first tray fills with duplicates. Its other missing spoon has no box at any limit: none of the network’s boxes on it scored 0.31, and suppression can only delete. On the third tray nothing is close, and every limit up to 0.45 works.</Prose>
<Prose>Soft-NMS lowers the score of an overlapping box instead of deleting it, the more the greater the overlap. A second spoon then stays in the list with a lower score, and the hard choice moves to the <strong>score limit</strong>, the score from which a detection is reported at all. The conflict becomes milder without going away, since a duplicate and a neighbour can overlap the best box equally.</Prose>
<Program file="suppress.py" />
<Output file="suppress.py output, first part">{`two spoons lie head to tail; five raw boxes
  P spoon score 0.90  [20, 20, 52, 50]
  Q spoon score 0.70  [22, 19, 53, 50]
  R spoon score 0.85  [26, 16, 58, 46]
  S spoon score 0.60  [27, 17, 58, 47]
  T cup   score 0.80  [70, 60, 94, 84]
  IoU with P: {'Q': 0.88, 'R': 0.54, 'S': 0.56}  with R: {'Q': 0.61, 'S': 0.91}
  IoU limit 0.5: kept ['P', 'T']
  IoU limit 0.7: kept ['P', 'R', 'T']
  IoU limit 0.95: kept ['P', 'R', 'T', 'Q', 'S']
same boxes in the same order as torchvision, five limits: True`}</Output>
<Prose>The rest of the program chooses the limits for trained detectors. Its output is in section 9, because it needs a score for a whole set of pictures.</Prose>

<H2>{"7. Average precision from ranked boxes"}</H2>
<Prose>To compare two detectors we need one rule that turns boxes into right and wrong answers. <a href={topic('evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae')}>Evaluation Metrics</a> explains precision, the share of reported items that are right, recall, the share of true items that were found, and average precision, AP, for a ranked list. Detection adds the step before that. Take one class and one <strong>IoU level</strong>, say 0.5:</Prose>
<ol><li>Pool the detections of all pictures and rank them by score.</li>
<li>Go down the list. A detection is right if it reaches the level with a truth in its picture that no better-scored detection has used. If several are free, it takes the one it overlaps most.</li>
<li>Everything else is wrong: a box on the table, a box that fits badly, and a second box on an object that is already found.</li></ol>
<Prose>Suppose there are five objects and the detector returns six boxes, which turn out right, wrong, right, right, wrong, right.</Prose>
<CurveFigure />
<Prose>Each right box moves the curve to the right by 1/5, each wrong box moves it down. Adding precision times the step in recall at the four right boxes gives <M>{"(1+0.667+0.75+0.667)/5=0.617"}</M>, the plain AP. Detection benchmarks smooth the zigzag first. The <strong>envelope</strong> gives each recall the best precision reached there or further along, and the area under it is 0.633. COCO, the most used benchmark, reads the envelope at the 101 recalls 0, 0.01, …, 1 and takes the mean: 0.637. State which version you used before you compare two numbers.</Prose>
<Prose>The object that was never found costs a fifth of the area, whatever the scores are. A false box costs something only if it ranks above a right one. Add a wrong box at the end of the list and AP stays 0.637; put the same box at the top and it drops to 0.476. So AP judges the ranking and says nothing about which score limit to use.</Prose>
<H3>{"One level or ten"}</H3>
<Prose><strong>AP50</strong> uses the IoU level 0.5, and <strong>AP75</strong> the level 0.75. <strong>COCO AP</strong> is the mean over the ten levels 0.50, 0.55, …, 0.95 and then over the classes. A box that is 40 pixels wide and 4 pixels off has an IoU of 0.818. It is right at seven of the ten levels and wrong at three. AP50 cannot tell it from a perfect box, and COCO AP can. Tables usually give AP multiplied by 100.</Prose>
<Program file="ap.py" />
<Output file="ap.py output">{`rank  right  recall  precision  envelope
   1      1    0.20      1.000     1.000
   2      0    0.20      0.500     0.750
   3      1    0.40      0.667     0.750
   4      1    0.60      0.750     0.750
   5      0    0.60      0.600     0.667
   6      1    0.80      0.667     0.667
stepwise 0.617, under the envelope 0.633, 101 recall points 0.637
a wrong box added at the end: 0.637
the same box at the top: 0.476
4 px slip on a 40 px box: levels passed 7 of 10, AP 70
a perfect box and a copy: levels passed 10 of 10, AP 100`}</Output>
<Prose>This follows COCO’s published rule, but it was not checked against COCO’s own package, which is not installed here. The differences are small and known. When a box overlaps two free truths equally, COCO takes the last, the program the first. COCO keeps at most 100 detections per picture <em>and class</em>, the program 100 per picture. COCO marks crowds with a special box and ignores detections that fall on it; the trays have none. For its scores by size, COCO also ignores objects outside the size range and unmatched detections outside it. Section 11 avoids that question by scoring small objects on trays of their own.</Prose>
<FlowCheck prompt="The last line of the output shows a perfect box and a copy of it with a lower score, and AP is still 100. Does AP not punish duplicates?">
<Prose>It does, but only through the ranking. The copy ranks below the only object there is, so no right box comes after it. With many pictures in one list, the copies from an easy picture rank above the first boxes of harder pictures, and then they pull precision down. Count duplicates separately if they matter to you, as they do at a till.</Prose>
</FlowCheck>

<H2>{"8. Two stages, then one"}</H2>
<Prose>The detector so far decides everything in one pass. It was not the first idea that worked. The line that began with R-CNN in 2013 splits the task: find regions that may hold something, then look at each region closely.</Prose>
<StagesFigure />
<Prose>R-CNN ran a classifier on about 2,000 proposed regions per picture. Faster R-CNN (Ren and colleagues, 2015) let a small network propose the regions from the same features that the second stage uses. The second stage sees features cut out to fit the region, can correct the box, and rarely meets plain background, so class imbalance troubles it less. The price is work that grows with the number of regions.</Prose>
<Prose>One-stage detectors are often called YOLO, “you only look once”. The name does not belong to one group. Different teams have used it for detectors with different code, licences and test conditions, so a higher number after the name does not mean a successor. As a line of ideas it is easy to follow:</Prose>
<Table caption="Ideas that appeared under the name YOLO" headings={['When, and who', 'Idea', 'Where it is in this lesson']} rows={[
  ['2015, Redmon and colleagues (YOLO)', 'One pass. A 7 × 7 grid; the cell that holds the centre is responsible for the object. The authors name groups of small objects as a weakness.', 'Centre cell, section 4'],
  ['2016, Redmon and Farhadi (YOLOv2)', 'Anchors whose shapes are found by k-means on the boxes of the training set.', 'Anchors, section 4'],
  ['2018, Redmon and Farhadi (YOLOv3)', 'Predictions on three grids.', 'Two grids, section 4'],
  ['2021, Ge and colleagues at Megvii (YOLOX)', 'No anchors; separate branches for class and box; positives chosen by the network’s current answers.', 'Sections 3 and 4'],
  ['2024, Wang and colleagues at Tsinghua (YOLOv10)', 'Two heads trained together, one-to-many and one-to-one; only the second is used afterwards, without suppression.', 'Sections 9 and 10'],
  ['January 2026, Ultralytics (YOLO26; paper June 2026)', 'Two heads again. The documentation lets the user pick either one.', 'Section 10'],
]} />
<Prose>SSD (Liu and colleagues, 2015) belongs in the same line: anchors on several grids, one pass. Compare the entries by idea. Their published speeds were measured on different hardware, with different picture sizes and different work counted.</Prose>

<H2>{"9. DETR: a set of answers"}</H2>
<Prose>Suppression repairs after training what training asked for. Could training ask for one box per object in the first place? In 2020 Carion and colleagues at Facebook AI built a detector around that question, DETR, the detection transformer.</Prose>
<Prose>A backbone turns the picture into a grid of features, and a transformer encoder lets all places exchange information. Then comes the new part. A decoder starts from a fixed set of 100 learned vectors, the <strong>object queries</strong>. In each decoder layer the queries attend to one another and then to the picture’s features: <a href={topic('self-attention-multi-head-attention')}>self-attention</a>, then cross-attention. At the end every query yields one class and one box, or “no object”. Think of a query as a <strong>slot</strong> that may hold one answer. A slot is not tied to a place, and slot 7 does not stand for a class.</Prose>
<Prose>Which slot should learn which object? Give each pair a cost. It is low when the slot already gives the object’s class a high probability and its box is already close, measured with GIoU and with L1, the sum of the four side errors. Then choose the pairs so that every object gets exactly one slot and the <em>total</em> cost is lowest. Suppose a tray holds a cup and two spoons, and there are four slots:</Prose>
<Table caption="Cost of giving each object to each slot (made-up numbers)" headings={['Object', 'Slot 1', 'Slot 2', 'Slot 3', 'Slot 4']} rows={[['cup', '0.2', '1.5', '1.6', '1.4'], ['spoon B', '1.8', '0.3', '0.4', '1.5'], ['spoon C', '1.7', '0.5', '1.3', '1.6']]} />
<Prose>The tempting method takes the cheapest pair in the table, then the cheapest that is still possible, and so on.</Prose>
<SlotsFigure />
<Prose>Taking slot 2 for spoon B saves 0.1 on that spoon and then forces spoon C into slot 3, which costs 0.8 more. The lowest total gives slot 2 to spoon C. With 4 slots for 3 objects there are 4 · 3 · 2 = 24 ways, few enough to try them all. For 100 slots nobody does that: the Hungarian algorithm finds the best assignment in polynomial time, and <Id>{"linear_sum_assignment"}</Id> in SciPy solves this problem. <a href={topic('network-flow-minimum-cuts-bipartite-matching')}>Network Flow, Minimum Cuts & Bipartite Matching</a> treats the version without costs.</Prose>
<Equation>{"\\min_{\\text{one slot } s(j)\\text{ per object } j}\\;\\sum_j C_{s(j)\\,j}"}</Equation>
<Prose><strong>When does taking the cheapest pair first go wrong?</strong> Raise the cost of spoon B in slot 2, or of spoon C in the same slot, and find where the two ways agree again.</Prose>
<MatchingLab />
<Prose>They disagree only while both spoons want the same slot and the one that comes second loses more by giving way. Without competition the cheap way is already the best way.</Prose>
<Prose>After the matching, each chosen slot learns the class and box of its object. Every other slot learns “no object”, slot 4 here. This is <strong>one-to-one</strong> assignment, and it changes what a duplicate means. If two slots report the same spoon, only one is matched, and the other is told that it was wrong. Because the slots attend to one another, a slot can find out that its object is taken. In the authors’ study, suppression still helped after the first decoder layer and no longer after the later ones.</Prose>
<H3>{"Is it the matching?"}</H3>
<Prose>DETR changed many things at once, so its success does not show that the matching removes the duplicates. The small grid detector of this lesson can test that part alone. It has no queries and no attention. One version learns with one-to-many assignment, with the repair of section 4, so that no object is left out. The other computes a cost for every pair of place and object in each training step and gives each object the one place with the lowest total. Network, trays, steps and the rest of the loss are the same.</Prose>
<Program file="detector.py" />
<Prose>Fifteen models were trained: six for each rule, from two sets of 3,000 trays with three seeds each, and three more for a question below. The limits were chosen on 500 validation trays. The second part of <Id>{"suppress.py"}</Id> prints how AP depends on the IoU limit:</Prose>
<Output file="suppress.py output, second part">{`500 validation trays, on cpu. AP for each IoU limit, mean over the models of a rule
  no-class-cost (3 models): none 43.6, 0.3 57.7, 0.4 58.3, 0.5 59.1, 0.6 59.2, 0.7 57.9, 0.8 53.2, 0.9 46.3
    chosen: IoU limit 0.6, score limit 0.21 (at least 90% of objects found)
  one-to-many (6 models): none 22.5, 0.3 62.8, 0.4 63.3, 0.5 63.8, 0.6 64.1, 0.7 63.9, 0.8 62.2, 0.9 49.6
    chosen: IoU limit 0.6, score limit 0.31 (at least 90% of objects found)
  one-to-one (6 models): none 71.4, 0.3 68.5, 0.4 69.1, 0.5 70.1, 0.6 70.8, 0.7 71.0, 0.8 71.2, 0.9 71.4
    chosen: IoU limit 0.9, score limit 0.48 (at least 90% of objects found)`}</Output>
<Prose>Nobody would run a one-to-many detector without suppression. Its 22.5 AP is printed only to show how much its duplicates cost; any limit from 0.3 to 0.8 brings it above 62. One-to-one gains nothing from any limit. The test on 500 new trays, opened once after that, says the same:</Prose>
<Table caption="500 test trays: mean over the models of a rule, and the lowest to the highest model" headings={['Trained with', 'AP without suppression', 'AP with suppression', 'Boxes per object found, no suppression']} rows={[
  ['One-to-many (6 models)', '22.2 (20.8–23.9)', '62.9 (61.5–65.4)', '5.04 (4.90–5.14)'],
  ['One-to-one (6 models)', '70.4 (65.8–73.7)', '70.5 (65.8–73.8)', '1.02 (1.01–1.03)'],
  ['One-to-one, no class in the cost (3 models)', '41.8 (39.6–45.6)', '57.7 (55.1–59.8)', '3.72 (3.58–3.93)'],
]} />
<Prose>Suppression adds 40.7 AP more to one-to-many than to one-to-one. The 95% interval, from redrawing the test trays, is 39.6 to 41.4, and the six pairs of models lie between 38.8 and 42.4. With this small network on drawn trays, changing only the assignment removed almost all duplicates. Queries and attention were not needed for that.</Prose>
<Prose>The interval says how the result would change with other test trays, not with other trainings. The range of the pairs shows that, and it is given beside every interval here.</Prose>
<Prose>One-to-one also has the higher AP here, by 7.5 over one-to-many with suppression (interval 6.7 to 8.3; the six pairs lie between 3.7 and 11.3). Why was not tested. Both rules used the same loss weights and the same 2,000 steps, and neither was tuned, so this difference may not hold elsewhere.</Prose>
<Prose>Sun and colleagues reported in 2021, on photographs, that one-to-one assignment and a class term in the matching cost are both needed before suppression can be dropped. The last row of the table shows the second half of that here. If the cost looks only at the boxes and ignores the class score, each found object has 3.7 boxes again, and suppression adds 15.8 AP more than it does with the class term (interval 15.1 to 16.4; the three pairs lie between 14.1 and 18.4). A matching by position alone does not teach the network which of several good places should speak up.</Prose>
<Prose>This is a result about duplicates, with one small network on drawn trays. It does not say that DETR or any YOLO is the better detector, and it says nothing about photographs or speed.</Prose>

<H2>{"10. RT-DETR and detectors without suppression"}</H2>
<Prose>DETR removed anchors and suppression, but it paid for that. A run of 300 epochs took three days on 16 graphics cards, and DETR did worse on small objects than the authors’ Faster R-CNN baseline. Two reasons were pointed out by the work that followed, both with experiments. At the start every slot looks everywhere, and early in training the matching keeps changing, so that a slot is told one thing in one step and another in the next.</Prose>
<ul><li><strong>Deformable DETR</strong> (2020) lets each query read a few sampled places on several grids instead of all places. Its authors report a tenth of the training epochs and better results on small objects.</li>
<li><strong>DN-DETR</strong> (2022) adds slightly wrong copies of the true boxes as extra queries. The right answer for these is known without any matching.</li></ul>
<Prose>Speed was still a problem. <strong>RT-DETR</strong>, published by Zhao and colleagues at Baidu in 2023, aimed at real-time use.</Prose>
<RtDetrFigure />
<Prose>Follow a picture of 640 × 640 pixels. The backbone gives grids with strides 8, 16 and 32, so 6,400 + 1,600 + 400 = 8,400 places. Attention among all of them would compare 8,400 × 8,400 pairs. RT-DETR attends only within the coarsest grid, 400 × 400 pairs, which is 441 times fewer, and mixes the grids with convolutions. The next step replaces the learned starting vectors: 300 of the 8,400 places become the queries. Training prefers places where a high class score and a good box go together. Finally, every decoder layer can give answers, so a user can stop after an early layer and trade a little accuracy for time without training again.</Prose>
<Prose>The authors report 53.1 AP on COCO at 108 pictures per second with a ResNet-50 backbone, on a T4 graphics card with TensorRT at half precision. They also say that small objects remain behind strong real-time detectors.</Prose>
<H3>{"The other road to no suppression"}</H3>
<Prose>Grid detectors have borrowed the matching and left out the transformer. YOLOv10 trains two heads on the same features. The one-to-many head gives the backbone many positives to learn from, and the one-to-one head learns to answer once. After training only the second is kept. YOLO26, released in January 2026 with a paper in June, has two heads as well. Its documentation, read on 23 December 2026, uses the one-to-many head with suppression by default and offers the other as an option. For the largest model it gives 57.5 AP with suppression and 56.9 without. So suppression has not vanished. It has become a choice between a little accuracy and a simpler last step.</Prose>
<Prose>Transformers have moved on too. The authors of RF-DETR report 60.1 AP for their largest model and call it, to the best of their knowledge, the first real-time detector above 60. It starts from the pretrained DINOv2 backbone.</Prose>
<Prose>Read a claim of speed with four questions. On which chip and with which software was it measured? At what picture size and numerical precision? Is suppression inside the measured time? Is it the delay for one picture, or the rate for a batch? If two makers answer differently, their numbers do not belong in one ranking.</Prose>
<H3>{"Classes given as words"}</H3>
<Prose>The detectors above know the classes they were trained on. As of December 2026, a second family takes the classes as text. Grounding DINO (version of July 2024) receives a picture and a line such as “cup . plate . spoon .”, and returns boxes, each tied to a phrase of the line. Its authors report 52.5 AP on COCO without training on COCO, and mention false detections as a weakness. YOLOE-26, the text version of YOLO26, accepts words, example boxes or nothing at all. Nothing has to be trained for a new class, but the wording becomes a setting. “Cup”, “mug” and “coffee cup” may give different boxes, so choose the wording on validation pictures and test it like any other setting. <a href={topic('clip-language-supervised-visual-learning')}>CLIP & Language-Supervised Visual Learning</a> explains how pictures and words can share one space.</Prose>

<H2>{"11. What one number hides"}</H2>
<Prose>Two detectors with the same AP can fail on different objects. Before the drawn trays are used for a longer look, here is what they can show. They are generated by <Id>{"trays.py"}</Id>, with exact boxes. They can show how arithmetic works, which objects a rule loses, and how a result changes when one thing changes. They cannot show how well a detector works on photographs.</Prose>
<Prose>They also contain a shortcut. A plate’s box is always square, a cup’s is a little longer because of the handle, and a spoon’s is mostly long. So how much of a class result could come from the box alone? A random forest, many decision trees that vote, was given nothing but width and height. From the exact true boxes it names 92% of the objects on ordinary test trays, while always saying “spoon” gives 50%. The networks do not have exact boxes. Theirs are off by 1.1 to 1.4 pixels per side, and from the shape of these boxes the best of three forests gets 80% (one-to-many) and 83% (one-to-one). The networks name 96% and 99% of the same objects. They use more than the shape of the box. Whether that is the inside of the object or what lies around it, such as a plate under a cup, was not tested.</Prose>
<Prose>The test trays were drawn once, after all models were trained and all limits chosen on validation trays: 500 ordinary ones, and four groups of 300 that each change one thing. Beside the two networks stands a baseline that finds objects without learning: it joins pixels that differ from the table into blobs. Its pixel limits were set by hand and suit full-size objects. The blobs are named once by a hand-set rule on their size, and once by a forest that sees only their shape. That forest learned from true boxes whose sides were shifted at random, because blobs are not exact either. How far to shift is a choice, and it matters. The table gives the lowest and the highest AP over typical shifts of 0, 0.5, 1, 1.5 and 2 pixels.</Prose>
<Table caption="COCO AP on the test trays: networks as mean over six models and lowest to highest model, blobs named by forest as lowest to highest shift" headings={['Trays', 'One-to-many, with suppression', 'One-to-one, without', 'Blobs, named by hand rule', 'Blobs, named by forest']} rows={[
  ['Ordinary (500)', '62.9 (61.5–65.4)', '70.4 (65.8–73.7)', '22.5', '24.1–36.5'],
  ['Crowded, 10 to 16 objects (300)', '53.9 (52.3–55.8)', '62.6 (59.2–65.3)', '16.5', '17.4–27.6'],
  ['Half size (300)', '34.9 (31.5–37.6)', '35.9 (32.5–37.5)', '6.2', '11.0–23.4'],
  ['Checked cloth (300)', '16.7 (13.8–18.5)', '35.4 (30.8–40.4)', '0.3', '0.3–0.6'],
  ['Equal sizes, no drink (300)', '58.9 (56.7–63.3)', '67.2 (61.3–71.1)', '18.3', '22.1–33.5'],
]} />
<Prose>On every kind of tray even the weakest model of both rules lies above the best blob setting. But the first row alone would hide most of what follows. Halving the objects costs both detectors about half of their score, and the lead of one-to-one shrinks to 1.0: five of the six pairs keep it, by 0.9 to 2.4, and one turns it around, by 3.0. The cloth, which no training tray had, costs one-to-one about as much and one-to-many far more. The blobs find almost nothing there. The lead of one-to-one also changes from row to row.</Prose>
<Prose>Class results need the box-shape baseline in every group, and it must have a fair chance. On half-size trays the networks name 76% and 79% of the objects they have placed. The shape of their own boxes gives 61% and 64% to forests that have met only full-size objects. A forest that has met small ones gets 72% and 73%: it learns from four fifths of the half-size test trays and is scored on the last fifth, in turn, for all six models of a rule. The networks never saw such trays, and exact boxes would give 92%. So a somewhat sharper sense of the same shape could be enough to explain their numbers. At half size these trays do not show whether the networks use more than shape. On ordinary trays the same check gives 79% and 83% against 96% and 99%, and there the conclusion above holds.</Prose>
<Prose>The comparisons with the networks’ own boxes and the blobs named by a forest were added after the other results were known. Nothing else was changed.</Prose>
<Prose>Close neighbours vanish inside the average. The ordinary trays hold 63 pairs of same-class objects whose boxes overlap by 0.45 or more. After suppression both objects are found in 19 of them (12 to 24 over the models), and with one-to-one training in 44 (39 to 52). So one-to-one training loses fewer neighbours, but it does lose some.</Prose>
<Program file="groups.py" />
<Output file="groups.py output">{`on cpu; mean (lowest to highest) over the models of a rule

ordinary: 500 trays, 2035 objects
  no-learning blobs: AP 22.5
  no-class-cost (3 models)
    AP without suppression 41.8 (39.6 to 45.6), with 57.7 (55.1 to 59.8); AP50 with 94.0 (93.4 to 95.0)
    at the score limit: objects found 92.0 (86.3 to 96.1)%, boxes per object found 3.72 (3.58 to 3.93), after suppression 1.11 (1.09 to 1.13)
    right class when the place is right 96.1 (93.0 to 98.0)%;  AP with suppression by class cup 61.1, plate 65.5, spoon 46.3
    close pairs 63: both found 62.7 (62.0 to 63.0), after suppression 43.3 (38.0 to 53.0)
    boxes after suppression: {'right': 1837.7, 'duplicate': 195.3, 'wrong class': 32.0, 'poor place': 191.3, 'nothing there': 2.0, 'missed': 197.3}
  one-to-many (6 models)
    AP without suppression 22.2 (20.8 to 23.9), with 62.9 (61.5 to 65.4); AP50 with 93.1 (92.7 to 93.5)
    at the score limit: objects found 90.9 (88.8 to 92.7)%, boxes per object found 5.04 (4.90 to 5.14), after suppression 1.05 (1.04 to 1.06)
    right class when the place is right 96.4 (94.7 to 97.3)%;  AP with suppression by class cup 68.0, plate 74.7, spoon 46.1
    close pairs 63: both found 60.0 (57.0 to 63.0), after suppression 18.8 (12.0 to 24.0)
    boxes after suppression: {'right': 1773.3, 'duplicate': 84.0, 'wrong class': 76.3, 'poor place': 102.5, 'nothing there': 2.5, 'missed': 261.7}
  one-to-one (6 models)
    AP without suppression 70.4 (65.8 to 73.7), with 70.5 (65.8 to 73.8); AP50 with 97.7 (97.4 to 98.2)
    at the score limit: objects found 89.1 (86.6 to 92.3)%, boxes per object found 1.02 (1.01 to 1.03), after suppression 1.02 (1.01 to 1.03)
    right class when the place is right 99.2 (98.9 to 99.4)%;  AP with suppression by class cup 70.0, plate 81.8, spoon 59.7
    close pairs 63: both found 43.7 (39.0 to 52.0), after suppression 43.7 (39.0 to 52.0)
    boxes after suppression: {'right': 1814.0, 'duplicate': 28.7, 'wrong class': 6.2, 'poor place': 24.0, 'nothing there': 0.2, 'missed': 221.0}

crowded, 10 to 16 objects: 300 trays, 3882 objects
  no-learning blobs: AP 16.5
  no-class-cost (3 models)
    AP without suppression 35.3 (33.1 to 38.7), with 48.2 (46.6 to 50.2); AP50 with 87.1 (86.2 to 88.7)
    at the score limit: objects found 86.6 (82.5 to 89.4)%, boxes per object found 3.37 (3.24 to 3.55), after suppression 1.16 (1.14 to 1.19)
    right class when the place is right 95.2 (92.7 to 96.8)%;  AP with suppression by class cup 53.6, plate 57.9, spoon 33.1
    close pairs 112: both found 105.3 (100.0 to 111.0), after suppression 68.0 (61.0 to 79.0)
  one-to-many (6 models)
    AP without suppression 19.2 (17.6 to 20.6), with 53.9 (52.3 to 55.8); AP50 with 86.7 (85.8 to 87.7)
    at the score limit: objects found 83.3 (80.3 to 85.8)%, boxes per object found 4.79 (4.65 to 4.86), after suppression 1.07 (1.06 to 1.10)
    right class when the place is right 95.8 (94.5 to 96.8)%;  AP with suppression by class cup 62.7, plate 66.1, spoon 32.7
    close pairs 112: both found 105.2 (98.0 to 109.0), after suppression 42.8 (27.0 to 52.0)
  one-to-one (6 models)
    AP without suppression 62.6 (59.2 to 65.3), with 62.7 (59.2 to 65.3); AP50 with 94.8 (94.0 to 95.6)
    at the score limit: objects found 81.4 (77.3 to 85.0)%, boxes per object found 1.02 (1.01 to 1.04), after suppression 1.02 (1.00 to 1.04)
    right class when the place is right 98.6 (98.1 to 99.1)%;  AP with suppression by class cup 65.3, plate 75.3, spoon 47.4
    close pairs 112: both found 62.2 (50.0 to 74.0), after suppression 61.8 (50.0 to 73.0)

half size: 300 trays, 1279 objects
  no-learning blobs: AP 6.2
  no-class-cost (3 models)
    AP without suppression 19.6 (16.8 to 23.2), with 30.3 (27.1 to 34.1); AP50 with 60.2 (56.6 to 63.2)
    at the score limit: objects found 62.2 (56.1 to 67.2)%, boxes per object found 3.19 (3.03 to 3.33), after suppression 1.09 (1.08 to 1.10)
    right class when the place is right 75.0 (74.2 to 76.4)%;  AP with suppression by class cup 24.3, plate 46.0, spoon 20.7
    close pairs 34: both found 30.7 (29.0 to 32.0), after suppression 12.7 (9.0 to 18.0)
  one-to-many (6 models)
    AP without suppression 14.8 (13.5 to 16.2), with 34.9 (31.5 to 37.6); AP50 with 61.7 (57.4 to 63.3)
    at the score limit: objects found 65.1 (60.8 to 67.6)%, boxes per object found 4.35 (4.24 to 4.48), after suppression 1.03 (1.02 to 1.04)
    right class when the place is right 76.1 (71.4 to 78.2)%;  AP with suppression by class cup 29.1, plate 52.2, spoon 23.4
    close pairs 34: both found 29.0 (28.0 to 30.0), after suppression 2.7 (0.0 to 5.0)
  one-to-one (6 models)
    AP without suppression 35.9 (32.5 to 37.5), with 36.0 (32.7 to 37.5); AP50 with 62.6 (55.8 to 67.9)
    at the score limit: objects found 50.4 (43.4 to 53.5)%, boxes per object found 1.02 (1.00 to 1.03), after suppression 1.01 (1.00 to 1.03)
    right class when the place is right 79.0 (77.7 to 80.9)%;  AP with suppression by class cup 28.6, plate 48.1, spoon 31.5
    close pairs 34: both found 13.8 (10.0 to 18.0), after suppression 13.8 (10.0 to 18.0)

checked cloth: 300 trays, 1159 objects
  no-learning blobs: AP 0.3
  no-class-cost (3 models)
    AP without suppression 16.1 (14.2 to 17.9), with 19.0 (17.0 to 20.1); AP50 with 43.1 (39.5 to 45.6)
    at the score limit: objects found 73.6 (67.3 to 77.7)%, boxes per object found 3.57 (3.39 to 3.74), after suppression 1.23 (1.18 to 1.28)
    right class when the place is right 85.7 (81.9 to 88.7)%;  AP with suppression by class cup 26.5, plate 12.8, spoon 17.6
    close pairs 34: both found 30.0 (29.0 to 31.0), after suppression 22.0 (21.0 to 23.0)
  one-to-many (6 models)
    AP without suppression 8.3 (6.8 to 9.7), with 16.7 (13.8 to 18.5); AP50 with 31.5 (26.0 to 35.7)
    at the score limit: objects found 68.5 (63.7 to 73.2)%, boxes per object found 4.74 (4.63 to 4.85), after suppression 1.13 (1.12 to 1.17)
    right class when the place is right 89.6 (87.6 to 92.4)%;  AP with suppression by class cup 27.9, plate 8.4, spoon 13.7
    close pairs 34: both found 25.2 (22.0 to 29.0), after suppression 19.0 (17.0 to 22.0)
  one-to-one (6 models)
    AP without suppression 35.4 (30.8 to 40.4), with 35.4 (30.8 to 40.4); AP50 with 60.7 (53.8 to 67.4)
    at the score limit: objects found 70.2 (63.7 to 75.5)%, boxes per object found 1.03 (1.00 to 1.04), after suppression 1.02 (1.00 to 1.04)
    right class when the place is right 94.4 (92.3 to 96.1)%;  AP with suppression by class cup 49.4, plate 26.5, spoon 30.2
    close pairs 34: both found 15.2 (10.0 to 22.0), after suppression 15.2 (10.0 to 22.0)

equal sizes, no drink: 300 trays, 1267 objects
  no-learning blobs: AP 18.3
  no-class-cost (3 models)
    AP without suppression 40.9 (39.0 to 43.5), with 55.8 (53.2 to 57.2); AP50 with 92.4 (91.5 to 93.0)
    at the score limit: objects found 90.5 (86.1 to 93.6)%, boxes per object found 3.49 (3.34 to 3.65), after suppression 1.12 (1.10 to 1.16)
    right class when the place is right 94.5 (92.3 to 96.1)%;  AP with suppression by class cup 57.7, plate 64.8, spoon 45.0
    close pairs 46: both found 44.0 (44.0 to 44.0), after suppression 29.7 (27.0 to 33.0)
  one-to-many (6 models)
    AP without suppression 20.1 (18.9 to 22.7), with 58.9 (56.7 to 63.3); AP50 with 90.7 (88.4 to 92.4)
    at the score limit: objects found 86.5 (82.9 to 89.0)%, boxes per object found 4.58 (4.54 to 4.67), after suppression 1.04 (1.03 to 1.06)
    right class when the place is right 94.3 (92.2 to 96.4)%;  AP with suppression by class cup 57.3, plate 73.6, spoon 45.8
    close pairs 46: both found 42.5 (40.0 to 44.0), after suppression 10.8 (9.0 to 13.0)
  one-to-one (6 models)
    AP without suppression 67.2 (61.3 to 71.1), with 67.3 (61.3 to 71.2); AP50 with 95.1 (93.0 to 96.5)
    at the score limit: objects found 86.0 (83.0 to 88.7)%, boxes per object found 1.02 (1.01 to 1.04), after suppression 1.02 (1.01 to 1.03)
    right class when the place is right 97.6 (97.1 to 97.9)%;  AP with suppression by class cup 65.3, plate 79.5, spoon 57.1
    close pairs 46: both found 29.5 (23.0 to 40.0), after suppression 29.5 (23.0 to 40.0)

class from the true box alone (random forest on width, height, their ratio and difference)
  ordinary: 92%, with sides about 1 px off 80%, always the commonest class 50%
  crowded, 10 to 16 objects: 92%, with sides about 1 px off 80%, always the commonest class 57%
  half size: 92%, with sides about 1 px off 57%, always the commonest class 43%
  checked cloth: 91%, with sides about 1 px off 78%, always the commonest class 49%
  equal sizes, no drink: 89%, with sides about 1 px off 77%, always the commonest class 59%

added after the results above were known: class from the shape of the networks' own boxes, for the objects they placed
  best of three forests per model: trained on true boxes, on sides 1 px off, on the model's own boxes on validation trays
  ordinary, no-class-cost: shape of own box 79.4 (78.3 to 80.0)%, network 96.1 (93.0 to 98.0)%, sides off by 1.5 px
  ordinary, one-to-many: shape of own box 79.9 (78.9 to 80.4)%, network 96.4 (94.7 to 97.3)%, sides off by 1.4 px
  ordinary, one-to-one: shape of own box 82.8 (82.0 to 83.7)%, network 99.2 (98.9 to 99.4)%, sides off by 1.1 px
  crowded, 10 to 16 objects, no-class-cost: shape of own box 77.8 (76.3 to 79.0)%, network 95.2 (92.7 to 96.8)%, sides off by 1.8 px
  crowded, 10 to 16 objects, one-to-many: shape of own box 77.7 (76.6 to 78.7)%, network 95.8 (94.5 to 96.8)%, sides off by 1.7 px
  crowded, 10 to 16 objects, one-to-one: shape of own box 81.1 (80.5 to 81.7)%, network 98.6 (98.1 to 99.1)%, sides off by 1.3 px
  half size, no-class-cost: shape of own box 61.4 (60.9 to 61.6)%, network 75.0 (74.2 to 76.4)%, sides off by 1.2 px
  half size, one-to-many: shape of own box 61.4 (60.5 to 62.3)%, network 76.1 (71.4 to 78.2)%, sides off by 1.2 px
  half size, one-to-one: shape of own box 64.1 (63.4 to 65.7)%, network 79.0 (77.7 to 80.9)%, sides off by 1.0 px
  checked cloth, no-class-cost: shape of own box 68.6 (67.1 to 69.8)%, network 85.7 (81.9 to 88.7)%, sides off by 2.5 px
  checked cloth, one-to-many: shape of own box 67.9 (65.8 to 71.1)%, network 89.6 (87.6 to 92.4)%, sides off by 2.0 px
  checked cloth, one-to-one: shape of own box 74.0 (73.2 to 75.2)%, network 94.4 (92.3 to 96.1)%, sides off by 1.8 px
  equal sizes, no drink, no-class-cost: shape of own box 75.9 (75.0 to 76.3)%, network 94.5 (92.3 to 96.1)%, sides off by 1.6 px
  equal sizes, no drink, one-to-many: shape of own box 76.4 (74.4 to 77.3)%, network 94.3 (92.2 to 96.4)%, sides off by 1.6 px
  equal sizes, no drink, one-to-one: shape of own box 79.1 (78.4 to 79.7)%, network 97.6 (97.1 to 97.9)%, sides off by 1.1 px

added later as well: the same blobs, named by the forest for sides 1 px off
  ordinary: AP 36.0
  crowded, 10 to 16 objects: AP 25.9
  half size: AP 16.9
  checked cloth: AP 0.4
  equal sizes, no drink: AP 33.5

added after a second review: a forest that has met boxes of the same kind of tray
  shape of own box, five folds: tested on the trays n with n % 5 = fold, trained on the other test trays of the group
  ordinary, no-class-cost: 78.3 (77.3 to 79.6)%
  ordinary, one-to-many: 79.1 (77.5 to 80.4)%
  ordinary, one-to-one: 82.9 (81.8 to 83.6)%
  half size, no-class-cost: 69.9 (69.7 to 70.4)%
  half size, one-to-many: 71.7 (68.7 to 73.6)%
  half size, one-to-one: 72.7 (70.8 to 73.9)%

added after a second review: AP of the blobs, by how far (px) the sides were shifted when the forest was trained
  ordinary: 0 px 24.1, 0.5 px 36.5, 1 px 36.0, 1.5 px 29.4, 2 px 25.3
  crowded, 10 to 16 objects: 0 px 20.4, 0.5 px 27.6, 1 px 25.9, 1.5 px 19.7, 2 px 17.4
  half size: 0 px 23.4, 0.5 px 18.2, 1 px 16.9, 1.5 px 11.0, 2 px 12.5
  checked cloth: 0 px 0.3, 0.5 px 0.5, 1 px 0.4, 1.5 px 0.6, 2 px 0.4
  equal sizes, no drink: 0 px 24.7, 0.5 px 33.4, 1 px 33.5, 1.5 px 27.5, 2 px 22.1

paired comparisons on the ordinary test, 95% interval from 300 draws of 500 trays
  AP gained by suppression: one-to-many minus one-to-one = 40.7, interval 39.6 to 41.4; model by model [40.1, 41.5, 40.7, 38.8, 42.4, 40.6]
  AP gained by suppression: no-class-cost minus one-to-one = 15.8, interval 15.1 to 16.4; model by model [14.7, 14.1, 18.4]
  AP: one-to-many with suppression minus one-to-one without = -7.5, interval -8.3 to -6.7; model by model [-11.3, -8.3, -5.0, -11.3, -5.3, -3.7]`}</Output>
<Prose>The error counts show what a repair should aim at. At their score limits both detectors find about nine objects in ten. The one-to-many detector still reports 84 duplicates, 76 wrong classes and 103 badly placed boxes on the 500 trays, the one-to-one detector 29, 6 and 24. For both the largest count is missed objects, 262 and 221. By class, spoons have the lowest AP, 46 and 60, although AP50 over all classes is above 93. That fits section 2, where a small slip costs a thin box more IoU than a wide one.</Prose>
<Prose>Photographs show the same pattern at a larger scale. COCO has 7.7 labelled objects per picture, while CrowdHuman, collected for crowds, has 22.6 people per picture. Michaelis and colleagues damaged test pictures with noise, blur and weather, and detectors kept only 30% to 60% of their original score. A single AP on clean pictures shows neither.</Prose>
<H3>{"A detector you can defend"}</H3>
<Prose>Before a detector goes to work, write down what you know about it. For the till it could look like this.</Prose>
<Table caption="A one-page report" headings={['Question', 'What to write']} rows={[
  ['What counts as right?', 'The IoU level the job needs. A till only counts, so 0.5 is enough. A robot that grips the handle needs more.'],
  ['Which mistakes are there?', 'Missed, duplicate, wrong class, poor place, nothing there: counts for each at the score limit in use, not only AP.'],
  ['For whom does it fail?', 'Results by size, by crowding, by class, and by camera or place, with the number of objects in each group.'],
  ['How were the limits chosen?', 'Score limit and IoU limit from validation pictures, the test used once.'],
  ['Does the test look like the job?', 'Training and test pictures split by source: another canteen, camera or day, not neighbouring frames of one video.'],
  ['What does it cost?', 'Time per picture with chip, software, picture size and suppression named.'],
  ['What is not known?', 'Conditions that were never tested, such as evening light or paper cups.'],
]} />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"12. Practice"}</H2>
<Prose>Work on paper or with the programs, then open the solution.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Read a label, judge two guesses — core"}</H3>
<Prose>A COCO file gives a parcel as [100, 50, 60, 40]. One detector returns the corners [115, 60, 160, 90], another [170, 50, 230, 90]. Find IoU and GIoU for both. After section 5: for each guess, say whether <M>{"1-\\text{IoU}"}</M> would give training a direction.</Prose>
<details><summary>Hint</summary><Prose>Turn the label into corners first. For the second guess, find the empty strip in the box around both.</Prose></details>
<details><summary>Solution</summary><Prose>The label is [100, 50, 160, 90], with area 2,400. The first guess lies inside it, with area 45 · 30 = 1,350, so IoU = 1,350/2,400 = 0.5625. The box around both is the label itself, so GIoU is the same. For the question after section 5: here IoU gives a direction, since every side that falls short is pulled outward. The second guess shares nothing, so IoU = 0 and <M>{"1-\\text{IoU}"}</M> gives no direction. The box around both is 130 × 40 = 5,200, the two boxes cover 4,800, and GIoU = −400/5,200 = −0.077. If you compared the label’s four numbers directly with the corners, you treated 60 and 40 as the right and bottom side, a box with negative width.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. From a place to a box and back — core"}</H3>
<Prose>A detector for 80 classes reads pictures 640 wide and 480 high. On its grid with stride 16, the place in row 9, column 20 gives the distances l, t, r, b = 40, 24, 60, 56. Which box is that? Which place has the box’s centre in its cell? Would the rule “inside the box and within 1.5 strides of the centre” make the first place a positive for an object with exactly this box? How many numbers does the network return on this grid?</Prose>
<details><summary>Hint</summary><Prose>The centre of a place is (column + ½, row + ½) times the stride. Rows go with y.</Prose></details>
<details><summary>Solution</summary><Prose>The centre of the place is (328, 152), and the box is [288, 128, 388, 208]. Its centre is (338, 168). 338/16 = 21.1 and 168/16 = 10.5, so it lies in column 21 and row 10. The first place is 10 pixels away across and 16 down. Both are below 24, and the place lies inside the box, so it is a positive. The grid has 40 × 30 = 1,200 places with 80 + 4 numbers each, 100,800 in total.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Two bottles in a crate"}</H3>
<Prose>Two bottles stand close together, with boxes A = [185, 55, 215, 145] and B = [196, 74, 224, 162]. The detector has one grid with stride 32. Which places learn A under the centre-cell rule and under the near-centre rule, if the smaller box wins? Does a stride of 16 help? Would a second anchor shape?</Prose>
<details><summary>Hint</summary><Prose>List the centres of the places that lie inside each box. With stride 32 they are at 16, 48, 80, 112, 144, …</Prose></details>
<details><summary>Solution</summary><Prose>The centres are (200, 100) and (210, 118). Both fall into column 6, row 3. B is smaller (2,464 against 2,700), so A gets nothing under the centre-cell rule. Under the near-centre rule, only the column with x = 208 lies inside either box, with y = 80, 112 and 144. All three also belong to B, so A again gets nothing. With stride 16, the places inside A and within 24 pixels of its centre are x = 200 with y = 88, 104 and 120. B takes the last two and leaves (200, 88), so A has one place. A second anchor shape does not help much: both bottles have nearly the same shape and would want the same anchor. A finer grid, a repair step or one-to-one assignment would.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Suppress by hand — core"}</H3>
<Prose>A shelf camera returns A: bottle 0.95 [10, 10, 30, 70]; B: bottle 0.90 [16, 10, 36, 70]; C: bottle 0.60 [12, 12, 32, 72]; D: can 0.88 [12, 10, 32, 50]; E: can 0.50 [14, 14, 34, 54]. Suppress per class with the IoU limits 0.5, 0.6 and 0.75. There are two bottles and one can. Which limit gives the right list?</Prose>
<details><summary>Hint</summary><Prose>You need four overlaps: A with B, A with C, B with C, and D with E.</Prose></details>
<details><summary>Solution</summary><Prose>A and B share 14 · 60 = 840 of 1,560, IoU 0.538. A and C: 1,044 of 1,356, 0.770. B and C: 928 of 1,472, 0.630. D and E: 648 of 952, 0.681. At 0.5, A deletes B and C, D deletes E: the list A, D has lost a bottle. At 0.6, B survives A, C goes, E goes: A, B, D, the right list. At 0.75, C still goes because of A, but E survives beside D: A, B, D, E has a duplicate can. Any limit from 0.538 up to 0.681 works on this shelf. That is a narrow window, and one picture is no basis for choosing it.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Score a ranked list — core"}</H3>
<Prose>Drone pictures hold six sheep. A detector returns eight boxes, best first: right, wrong, right, right, right, duplicate, wrong, right. Compute the plain AP and the area under the envelope. What does the envelope area become if suppression removes the duplicate?</Prose>
<details><summary>Hint</summary><Prose>Only right boxes move recall, by 1/6 each. For the envelope, look to the right from each of them.</Prose></details>
<details><summary>Solution</summary><Prose>Precision at the right boxes is 1, 2/3, 3/4, 4/5 and 5/8. Plain AP is their sum divided by 6: 3.842/6 = 0.640. Under the envelope the second and third rise to 4/5: (1 + 0.8 + 0.8 + 0.8 + 0.625)/6 = 0.671. Without the duplicate the last right box has rank 7 and precision 5/7, so the area is (3.4 + 0.714)/6 = 0.686. The gain is small, because only one right box ranks below the duplicate. The sixth sheep limits the score to 5/6 in every case.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Match three to three — core"}</H3>
<Prose>The rows are objects and the columns are slots: [1, 2, 6], [2, 4, 7], [5, 6, 8]. What does taking the cheapest pair first give, and what is the lowest total? Then add 3 to every cost of the third object. Does the best matching change? And if there were a fourth, unused slot and you added 3 to every cost of one slot?</Prose>
<details><summary>Hint</summary><Prose>There are only six ways. For the second part, ask how often each row, and each column, is used in a matching.</Prose></details>
<details><summary>Solution</summary><Prose>Cheapest first takes 1, then 4, then 8: total 13. The lowest total is 2 + 2 + 8 = 12, with object 1 in slot 2 and object 2 in slot 1. Every matching uses the third row exactly once, so adding 3 there raises all totals by 3 and changes nothing. A slot can stay empty when there are more slots than objects. Adding 3 to its column raises only the matchings that use it, so the best matching can change.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Choose for the job"}</H3>
<Prose>Pick one: pallets in a warehouse seen from a forklift; cattle seen from a drone, about 20 pixels long in a 4,000-pixel picture; packed supermarket shelves with hundreds of touching products. Choose picture size and grids, suppression or not, the IoU level that matters and one group to report separately. Give a reason for each.</Prose>
<details><summary>Hint</summary><Prose>Start from the smallest object in pixels after resizing, and from the largest overlap between two real neighbours of one class.</Prose></details>
<details><summary>Solution</summary><Prose>Any choice needs these arguments. <strong>Cattle:</strong> resized to 640 pixels, a cow is 3 pixels long, less than one cell of stride 8. Cut the picture into tiles at full size and merge the detections near the tile borders. The animals hardly overlap, so suppression with a low limit is safe. Counting needs only a low IoU level. Report small animals and shaded ground separately. <strong>Shelves:</strong> with boxes that stand upright, neighbours touch but overlap little, so suppression works. A tilted camera changes that; measure the overlaps between true boxes first. The number of outputs matters: a detector with 100 or 300 slots cannot report 400 products. Report by crowding. <strong>Pallets:</strong> few and large, coarse grids are enough. If the fork has to enter the pallet, a loose box is useless, so report a high IoU level and the error in centimetres. Report half-hidden pallets separately, and use other warehouses for the test.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Suppress across classes — build"}</H3>
<Prose>Some systems suppress without looking at the class. Before you run anything, say which pairs of objects on the trays would suffer and which kind of mistake would disappear. Then change <Id>{"suppress"}</Id> and measure both on the validation trays with the one-to-many model, at the IoU limit in <Id>{"limits.json"}</Id>.</Prose>
<details><summary>Hint</summary><Prose>Compute the largest IoU between a cup and its plate. For the mistakes, think of a network that is unsure whether one object is a cup or a plate.</Prose></details>
<details><summary>Solution</summary><CodeBlock language="python" filename="classblind.py">{`import json
import numpy as np
from ap import ap_table, judge, summary
from detector import cached, detect, load
from groups import error_kinds
from suppress import KEEP, suppress
from trays import NAMES, overlaps

pictures, truth, kinds = cached("validation", 500, 2)
chosen = json.load(open("limits.json"))["one-to-many"]
limit, score_limit = chosen["iou_limit"], chosen["score_limit"]
raw = detect(load("models/one-to-many-A-0.pt"), pictures)

pairs, cup_and_plate = {}, 0.
for b, k in zip(truth, kinds):
    o = overlaps(b, b) if len(b) else np.zeros((0, 0))
    for i, j in zip(*np.triu_indices(len(b), 1)):
        if {k[i], k[j]} == {0, 1}:
            cup_and_plate = max(cup_and_plate, o[i, j])
        if o[i, j] > limit:
            name = " and ".join(sorted([NAMES[k[i]], NAMES[k[j]]]))
            pairs[name] = pairs.get(name, 0) + 1
print(f"true boxes that overlap by more than {limit}:", pairs)
print(f"largest IoU of a cup and a plate: {cup_and_plate:.2f}")

for name in ("by class", "across classes"):
    out = []
    for s, k, b in raw:
        i = suppress(s, k if name == "by class" else np.zeros_like(k), b, limit)[:KEEP]
        out.append((s[i], k[i], b[i]))
    table = ap_table(judge(out, truth, kinds))
    print(f"{name}: AP {summary(table)['AP']:.1f}, " +
          ", ".join(f"{n} {100 * v:.1f}" for n, v in zip(NAMES, table.mean(1))))
    print("  at the score limit:", error_kinds(out, truth, kinds, score_limit))`}</CodeBlock>
<Output file="classblind output">{`true boxes that overlap by more than 0.6: {'spoon and spoon': 2}
largest IoU of a cup and a plate: 0.45
by class: AP 62.8, cup 67.7, plate 74.6, spoon 46.2
  at the score limit: {'right': 1646, 'duplicate': 52, 'wrong class': 68, 'poor place': 83, 'nothing there': 1, 'missed': 278}
across classes: AP 61.6, cup 67.6, plate 70.9, spoon 46.3
  at the score limit: {'right': 1619, 'duplicate': 49, 'wrong class': 25, 'poor place': 77, 'nothing there': 1, 'missed': 305}`}</Output>
<Prose>A cup on its plate looks like the pair in danger, but the two boxes never overlap by more than 0.45, so a limit of 0.6 spares them. The mistake that disappears is one object reported under two names. Wrong-class boxes fall from 68 to 25. The price is 27 right boxes, and AP drops from 62.8 to 61.6, mostly on plates. Two things cost right boxes. If the wrong name has the higher score, the right one is deleted. And predicted boxes are looser than true ones, so a cup’s box can overlap the plate’s by more than 0.6 although the true boxes do not. At a till that must not charge one cup as a cup and a plate, the trade may still be worth it. This is one trained network, so treat the size of the difference with care.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://visionbook.mit.edu/">Torralba, Isola and Freeman, Foundations of Computer Vision</a>, free online. The chapter on object recognition builds a detector from sliding windows to region proposals; read it after section 4.</li>
<li><a href="https://d2l.ai/chapter_computer-vision/index.html">Zhang and colleagues, Dive into Deep Learning, Computer Vision</a>. Anchors, multiscale detection, SSD and the R-CNN family, with code for each step.</li>
<li><a href="https://arxiv.org/abs/2005.12872">Carion and colleagues, End-to-End Object Detection with Transformers</a>. Short and readable. Section 4.2 studies what each decoder layer does to duplicates.</li>
<li><a href="https://arxiv.org/abs/2008.08115">Bolya and colleagues, TIDE</a>. How to split a detector’s errors into kinds and say what each costs in AP; goes with section 11.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Papers and documentation were read at the passages used here, on 23 December 2026, the YOLO26 release on 24 December.</Prose>
<ul><li><a href="https://arxiv.org/abs/1311.2524">Girshick and colleagues, R-CNN</a>; <a href="https://arxiv.org/abs/1506.01497">Ren and colleagues, Faster R-CNN</a>: regions, anchors, the 0.7 rule.</li>
<li><a href="https://arxiv.org/abs/1612.03144">Lin and colleagues, Feature Pyramid Networks</a>; <a href="https://arxiv.org/abs/1708.02002">Focal Loss for Dense Object Detection</a>: about 100,000 candidate places, the low starting score, dividing by the assigned anchors.</li>
<li><a href="https://arxiv.org/abs/1904.01355">Tian and colleagues, FCOS</a>: four distances, the smallest box wins. <a href="https://arxiv.org/abs/1912.02424">Zhang and colleagues, ATSS</a>: anchors and no anchors under one assignment.</li>
<li><a href="https://arxiv.org/abs/1902.09630">Rezatofighi and colleagues, Generalized IoU</a>; <a href="https://arxiv.org/abs/1704.04503">Bodla and colleagues, Soft-NMS</a>.</li>
<li><a href="https://github.com/cocodataset/cocoapi/blob/master/PythonAPI/pycocotools/cocoeval.py">COCO, cocoeval.py</a>: the scoring rule in code. <a href="https://arxiv.org/abs/1405.0312">Lin and colleagues, Microsoft COCO</a>; <a href="https://arxiv.org/abs/1805.00123">Shao and colleagues, CrowdHuman</a>: objects per picture.</li>
<li>The YOLO table: <a href="https://arxiv.org/abs/1506.02640">YOLO</a>, <a href="https://arxiv.org/abs/1612.08242">YOLOv2</a>, <a href="https://arxiv.org/abs/1804.02767">YOLOv3</a>, <a href="https://arxiv.org/abs/2107.08430">YOLOX</a>, <a href="https://arxiv.org/abs/2405.14458">YOLOv10</a>, <a href="https://arxiv.org/abs/2606.03748">YOLO26</a> with its <a href="https://github.com/ultralytics/ultralytics/releases/tag/v8.4.0">release of 14 January 2026</a> and <a href="https://docs.ultralytics.com/models/yolo26/">documentation</a>; <a href="https://arxiv.org/abs/1512.02325">SSD</a>.</li>
<li><a href="https://arxiv.org/abs/2012.05780">Sun and colleagues, What Makes for End-to-End Object Detection?</a> (abstract): one-to-one assignment and the class term.</li>
<li><a href="https://arxiv.org/abs/2010.04159">Deformable DETR</a>, <a href="https://arxiv.org/abs/2203.01305">DN-DETR</a> (abstract), <a href="https://arxiv.org/abs/2304.08069">RT-DETR</a>, <a href="https://arxiv.org/abs/2511.09554">RF-DETR</a>, <a href="https://arxiv.org/abs/2303.05499">Grounding DINO</a>.</li>
<li><a href="https://arxiv.org/abs/1907.07484">Michaelis and colleagues, Benchmarking Robustness in Object Detection</a>: damaged pictures.</li>
<li>The trays are drawn by <Id>{"trays.py"}</Id>; <a href={files + 'data-provenance.md'}>about the data and the trained models</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say what a detector must return and why the unknown number of objects is hard; compute IoU and GIoU; follow one place from its features to a box and from a label to its targets; predict which objects an assignment rule or a suppression limit will lose; build average precision from ranked boxes; match objects to slots at the lowest total cost; and ask what a published number leaves out.</Prose>
<Prose>Related lessons: <a href={topic('digital-images-sampling-color-geometric-transforms')}>Digital Images</a> moves boxes through resizing and back. <a href={topic('vision-transformers-vit-deit-swin-dinov2')}>Vision Transformers</a> explains the backbones of section 10. <a href={topic('imbalanced-learning-smote-cost-sensitive-learning')}>Imbalanced Learning</a> treats rare classes outside detection. <a href={topic('medical-imaging-segmentation-detection-classification', '#5-score-what-matters-to-the-patient')}>Medical Imaging</a> counts the places found against the false marks per scan.</Prose>
<Prose>These lessons continue from here: which pixels belong to each object, in <a href={topic('semantic-instance-panoptic-segmentation')}>Semantic, Instance & Panoptic Segmentation</a>; an outline from a click or a box, in <a href={topic('foundation-models-for-segmentation-sam-sam-2')}>Foundation Models for Segmentation (SAM, SAM 2)</a>; text on the objects, in <a href={topic('ocr-document-understanding')}>OCR & Document Understanding</a>; and how far away an object is, in <a href={topic('depth-estimation-monocular-3d-understanding')}>Depth Estimation & Monocular 3D Understanding</a>. <a href={topic('image-classification')}>Image Classification</a> covers splits, augmentation and shortcuts for pictures with one label. Two more tasks: joints instead of boxes, in <a href={topic('pose-estimation-action-recognition')}>Pose Estimation & Action Recognition</a>, and only a handful of labelled examples, in <a href={topic('few-shot-object-detection-segmentation')}>Few-Shot Object Detection & Segmentation</a> (planned).</Prose>
</section>
</div> };
