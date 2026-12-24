import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { BallTubeFigure, CertainFigure, CurveFigure, LadderFigure, MarksFigure, OpeningFigure, ReadersFigure, ScaleFigure, ScannersFigure, UnitsFigure, VoxelFigure } from '../../components/lesson-labs/medical-imaging-reading-flow/MedFigures.jsx';
import { LimitLab, SliceLab, WindowLab } from '../../components/lesson-labs/medical-imaging-reading-flow/MedLabs.jsx';
import { Table } from '../../components/lesson-labs/medical-imaging-reading-flow/MedShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/medical-imaging/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-what-the-numbers-in-a-scan-mean", "1. What the numbers in a scan mean"], ["2-slices-voxels-millimetres", "2. Slices, voxels, millimetres"], ["3-one-patient-many-pictures", "3. One patient, many pictures"], ["4-where-the-truth-comes-from", "4. Where the truth comes from"], ["5-score-what-matters-to-the-patient", "5. Score what matters to the patient"], ["6-few-patients-with-the-finding", "6. Few patients with the finding"], ["7-another-hospital-another-machine", "7. Another hospital, another machine"], ["8-from-a-score-to-care", "8. From a score to care"], ["9-practice", "9. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Medical Imaging (Segmentation, Detection, Classification)', readTime: '~70 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="med-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Masks, mask IoU and Dice, as in Semantic, Instance & Panoptic Segmentation; splitting by source and testing once, as in Image Classification; sensitivity (recall), specificity and AUC, as in Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE). No medical knowledge is needed.">Learn what changes when a picture comes from a patient: the numbers have units, one person fills hundreds of pictures, the truth is somebody’s judgement, and a good score is still far from better care.</LessonIntro>

<Prose>A program outlines suspicious spots in chest scans. In one scan there are three: 30, 12 and 6 millimetres wide. The program draws the two larger ones perfectly and does not mark the smallest. Its Dice score for this scan is 0.996 out of 1.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 5, the first part of 6, the first part of 7, and section 8, and use the three labs in sections 1, 2 and 5. Parts for a second reading are marked where they begin.</Prose>
<OpeningFigure />
<Prose>That is no mistake in the arithmetic. Dice compares volumes, and the three balls hold 14.137, 0.905 and 0.113 millilitres. The missed one is less than 1% of the total. Had we scored each spot alone and averaged, the result would be 0.667: two of three. Which number matters to the person who was scanned? The small spot may be the only one that can still be treated easily, or it may be harmless. The score 0.996 does not even tell them that it was missed.</Prose>
<Prose>This lesson is about programs and how to test them. It is not medical advice. If a scan of your own worries you, ask the doctor who ordered it.</Prose>
<Prose>All pictures of bodies here are drawn by a program, and so are the patients behind every result of our own. No real person’s scan is shown: for none of the free pictures at hand did we find a record that the patient had agreed. Results of studies with real patients are quoted beside ours, with their sources.</Prose>

<H2>{"1. What the numbers in a scan mean"}</H2>
<Prose>A photograph records how much light came from each direction. Medical machines record other things, and what a number means depends on the machine.</Prose>
<Table caption="Six kinds of picture" headings={['Kind', 'What one number tells you', 'Unit']} rows={[
  ['X-ray', 'how much of the ray got through everything in its way: a shadow, with front and back on top of each other', 'no'],
  ['CT', 'how strongly the tissue at one place weakens X-rays, computed from many shadows', 'yes, the Hounsfield unit'],
  ['MRI', 'the radio signal of hydrogen at one place; the settings of the machine decide which tissues look bright', 'no: the same tissue has other numbers in the next scan'],
  ['Ultrasound', 'the strength of an echo', 'no'],
  ['Microscope slide', 'the colour of a stained, very thin cut of tissue', 'no: stain and slide scanner differ between laboratories'],
  ['Photograph of skin or eye', 'light, as in any photograph', 'no'],
]} />
<Prose><strong>CT</strong>, computed tomography, is the one with a real scale, so we follow it through this lesson. Let <M>{"\\mu"}</M> say how strongly a tissue weakens X-rays. The <strong>Hounsfield unit</strong> (HU) compares it with water:</Prose>
<Equation>{"\\text{HU}=1000\\cdot\\frac{\\mu-\\mu_{\\text{water}}}{\\mu_{\\text{water}}}"}</Equation>
<Prose>Water is 0 by definition. Air weakens the rays almost not at all, which gives −1000. Fat lies a little below water, muscle a little above, bone far above.</Prose>
<ScaleFigure />
<Prose>Files rarely store HU directly. They store whole numbers and, in the <strong>header</strong>, the two values that turn them back: a slope and an intercept.</Prose>
<Equation>{"\\text{HU}=\\text{slope}\\cdot\\text{stored number}+\\text{intercept}"}</Equation>
<Prose>With slope 1 and intercept −1024, a stored 1064 is 40 HU. Read the same file without its header, and every tissue is off by a thousand.</Prose>
<Prose>A CT scan has a few thousand different values, and a screen shows 256 greys. If all values share the greys, a small spot (40 HU) and muscle (45 HU) land on nearly the same one. So people look through a <strong>window</strong>: they choose a centre <M>{"c"}</M> and a width <M>{"w"}</M>, spread the greys over that part of the scale, and give up the rest.</Prose>
<Equation>{"\\text{grey}=255\\cdot\\Big(\\frac{\\text{HU}-c}{w}+\\frac12\\Big)"}</Equation>
<Prose>Results below 0 become 0, black, and results above 255 become 255, white. For the lung window, <M>{"c=-600"}</M> and <M>{"w=1500"}</M>, a spot of 40 HU gets 255 · (640/1500 + 0.5) = 236. Lung at −850 HU gets 85, so the spot stands out. <strong>Which tissues does a window make look the same?</strong> Move the centre to 40 and the width to 400, the usual window for soft tissue, and look at the lungs.</Prose>
<WindowLab />
<Prose>In the soft-tissue window the lung is as black as the air around the body. Nothing was deleted from the scan; it is only out of view. At the full width of 4000 the opposite happens: every tissue is on the screen, and spot and muscle cannot be told apart.</Prose>
<Prose>A program has the same problem in another form. It can use the HU themselves, but only if somebody turned the stored numbers into HU, and it often gets them clipped to a range. What was clipped away is gone for the program too. nnU-Net, a widely used tool for medical segmentation, treats the two cases differently: CT is clipped and scaled in the same way for the whole collection, because the numbers mean the same thing everywhere, while MRI is scaled patient by patient, because they do not.</Prose>
<Program file="hu_window.py" />
<Output file="hu_window.py output">{`tissue   stored     HU   lung window   soft-tissue window   very wide window
                         c -600 w 1500        c 40 w 400         c 0 w 4000
air         24  -1000            60                    0                 64
lung       174   -850            85                    0                 73
fat        924   -100           212                   38                121
water     1024      0           230                  102                128
nodule    1064     40           236                  128                130
muscle    1069     45           237                  131                130
bone      1724    700           255                  255                172

219 voxels with the spacing of the header:   0.268 ml
219 voxels if pixels are taken as 1 mm:    0.547 ml
219 voxels if slices are also taken as 5 mm: 1.095 ml`}</Output>
<Prose>Two remarks on the values. The lung at −850 HU is our choice for a chest that is full of air. In a study of 36 healthy non-smokers who had breathed in, the upper limit of normal for the average lung was −837.58 HU; a common textbook gives −600 to −400 without naming the breath. And only air and water are fixed by the definition. For other tissues the HU depend a little on the machine and its settings.</Prose>
<Prose>The last three lines of the output are not about brightness at all. They are about size, which comes next.</Prose>

<H2>{"2. Slices, voxels, millimetres"}</H2>
<Prose>A CT scan is not one picture but a stack of them, called <strong>slices</strong>. A pixel of a slice stands for a small block of the body, a <strong>voxel</strong>. The voxels of a game are cubes. These usually are not.</Prose>
<VoxelFigure />
<Prose>The header gives the distance between rows, the distance between columns, the thickness of a slice, and in many files the distance between slices. The last two are different things. Slices may overlap or leave gaps, so for a volume you need the distance between them:</Prose>
<Equation>{"\\text{volume in ml}=\\frac{n\\cdot a\\cdot b\\cdot d}{1000}"}</Equation>
<Prose>Here <M>{"n"}</M> is the number of voxels, <M>{"a"}</M> and <M>{"b"}</M> are the distances between rows and between columns, and <M>{"d"}</M> is the distance between slices, all in mm. One millilitre is 1000 cubic millimetres. A ball 8 mm wide has 0.268 ml, or 219 voxels of 0.7 × 0.7 × 2.5 mm. If a program assumes pixels of 1 mm, the same 219 voxels become 0.547 ml. Nothing warns you: the outline is still perfect, and Dice too. If last year’s scan was read correctly, this one now says that the spot has doubled. A true doubling, by the way, looks small on the screen. The width grows by only 26%, since 1.26³ = 2.</Prose>
<Prose>The third direction also carries information. We call a small round spot in the lung a <strong>nodule</strong>. Blood vessels have about the same HU, and a vessel that runs through a slice leaves a round spot as well.</Prose>
<BallTubeFigure />
<Prose>In the middle slice you can hardly tell them apart. The neighbours settle it.</Prose>
<Prose>Thick slices blur this evidence. A voxel stores one number for everything inside it, so a voxel that is half nodule and half lung gets a value in between. This is the <strong>partial volume effect</strong>. Take the middle of a small ball in a slice 5 mm thick, with 40 HU in the ball and −850 around it:</Prose>
<Equation>{"\\begin{aligned}\\text{4 mm: }&\\tfrac{4\\cdot40+1\\cdot(-850)}{5}=-138\\\\[4pt]\\text{3 mm: }&\\tfrac{3\\cdot40+2\\cdot(-850)}{5}=-316\\end{aligned}"}</Equation>
<Prose>A program that looks for everything above −300 HU sees the first and cannot see the second. (The lab below shows −325 for the 3 mm ball, because its voxels also have a width, and their edges take in a little more lung.) <strong>Ball or tube, and how large?</strong> Move through the slices, then make them thicker.</Prose>
<SliceLab />
<Prose>The small ball is 3 mm wide. With slices of 2.5 mm it is there; with 5 mm no voxel of it passes −300 HU, although the scan covered the place. The larger ball survives, but counting voxels above a limit gives it a slightly wrong volume, and a wrong pixel size a very wrong one.</Prose>
<FlowCheck prompt="Two scans of one person show the same nodule with 300 voxels each. Has it stayed the same size?"><Prose>You cannot say yet. Compare the spacing in the two headers first. The same number of voxels is the same volume only if the voxels are equally large.</Prose></FlowCheck>
<Prose>One scan gives 40 slices here, and hundreds in a hospital. That sounds like plenty of training examples.</Prose>

<H2>{"3. One patient, many pictures"}</H2>
<Prose>Medical data come in layers. A <strong>patient</strong> may have several <strong>studies</strong>, one for each visit to the scanner. A study has many slices. A slice may show no <strong>lesion</strong>, one or several; lesion is the general word for a place where the tissue is not normal.</Prose>
<UnitsFigure />
<Prose>Slices of one patient show the same body. If some of them are used for training and others for testing, the program can recognise the person instead of the disease. <a href={topic('image-classification')}>Image Classification</a> shows this with mugs and calls the remedy a split by source. Here the source is the patient, with all studies and all slices.</Prose>
<Prose>How much does it matter with real scans? A study from 2021 gave people in a collection of brain scans random labels, “ill” or “healthy”, by a coin toss. There was nothing to learn. Split by slice, the networks still reached about 96% accuracy on the test slices. Split by person, they reached 50%, which is what a coin deserves. With the true labels, splitting by slice raised the accuracy by 29 to 55 points in four collections.</Prose>
<Prose>The layers also decide what a score means. Suppose a program judges single slices and is right on 99% of those without a lesion. A patient without any lesion has 100 slices. If the mistakes were independent, the chance of getting through without a false alarm would be</Prose>
<Equation>{"0.99^{100}=0.366"}</Equation>
<Prose>So about two of three healthy people would be called back by a program that is “99% right”. To let 95% of them through, it would have to be right on 99.95% of slices. Real mistakes are not independent, because neighbouring slices show the same vessel, so the true number differs. But it has to be counted per patient. It cannot be read off the score per slice.</Prose>
<Prose>Three rules follow. Split by patient. Say for every number whether it counts slices, lesions, studies or patients. And when you compute an interval, draw patients at random, not slices.</Prose>
<Prose>Each of these numbers compares the program with “the truth”. Who wrote that down?</Prose>

<H2>{"4. Where the truth comes from"}</H2>
<Prose>In a drawing we know where every nodule is. In a patient, somebody has to decide, and the method they use is called the <strong>reference standard</strong>, here simply the reference. Common ones are:</Prose>
<ul>
<li><strong>A tissue sample</strong> (biopsy), examined under a microscope. The strongest answer, but only people with a suspicious place get one.</li>
<li><strong>Follow-up.</strong> If nothing has grown after a year or two, the spot was probably harmless. It takes time, and some people do not come back.</li>
<li><strong>A panel of readers.</strong> Several radiologists mark the same scans. They agree less than one might hope.</li>
<li><strong>Words in old reports</strong>, collected by a program. Cheap, and wrong whenever the report or the program is.</li>
</ul>
<ReadersFigure />
<Prose>These are real scans. If one reader of four is enough, the collection has 2,290 nodules. If all four must agree, it has 777. The makers of LUNA16 decided that three count as true and that marks on the remaining spots are neither right nor wrong. With another rule, the same program would get another score. A score therefore measures agreement with a reference. If readers differ on a third of the cases, no program can agree with all of them.</Prose>
<CertainFigure />
<Prose>There is a second trap: the certain answer exists mostly for people who looked suspicious in the first place. The others go home, and whether something was missed remains unknown. Sensitivity computed only from people with a tissue sample is then too high, because the missed ones are not in the count. This is <strong>verification bias</strong>. <a href={topic('ml-problem-formulation-baselines-data-leakage')}>ML Problem Formulation</a> meets the same gap with factory parts that nobody inspected.</Prose>
<Prose>Before you trust a score, ask: who or what decided, for whom, and did they already know the program’s answer?</Prose>

<H2>{"5. Score what matters to the patient"}</H2>
<Prose>Back to the opening. Dice looked at three spots together and gave 0.996. For care, three other questions come first. Which lesions were found? How often did the program point at something harmless? And which patients were called because of it? None of these needs a perfect outline, so we ask the program for <strong>marks</strong>. A mark is a place with a score. It is a point, not a box, so no box IoU is needed.</Prose>
<Prose>The rules must be fixed before counting. Ours follow LUNA16, a public contest for finding lung nodules:</Prose>
<ul>
<li>A mark hits a nodule if its centre lies within the nodule’s radius. One mark hits at most one nodule, the nearest.</li>
<li>If two marks lie on one nodule, the one with the higher score counts, and the other is neither right nor wrong.</li>
<li>Every other mark is a <strong>false mark</strong>.</li>
</ul>
<Prose>Two numbers sum it up. <strong>Lesion sensitivity</strong> is the share of all nodules that are hit. <strong>False marks per scan</strong> is the number of false marks divided by the number of all scans, those without a nodule included. Both depend on the <strong>score limit</strong>: marks below it are thrown away. A low limit finds more and errs more.</Prose>
<MarksFigure />
<Prose>This is a drawn patient from our test. The network found the nodule of 16.9 mm and missed the one of 5.1 mm, with no false mark. Dice for the scan is 0.928. Of all test scans in which this network found some nodules and missed others, it is the one with the best Dice.</Prose>
<H3>{"A test on 200 drawn patients"}</H3>
<Prose>We drew chests with vessels (tubes) and nodules (balls of 5 to 18 mm) of the same brightness. Half of the patients have one to three nodules. The others got extra tubes of the same volume, so that brightness and size alone say nothing; we checked that on 400 further patients. (Three small clues are left. 23 of the 207 test nodules are wider than every vessel of the same patient. And patients with a nodule have fewer vessels, and fewer vessel ends, but a program can count these only after it has learned to tell tubes from balls.) A third of the nodules were meant to touch a vessel. Three methods look for the nodules:</Prose>
<ul>
<li><strong>A network</strong>, a small encoder and decoder as in the <a href={topic('semantic-instance-panoptic-segmentation')}>segmentation lesson</a>. It sees a slice with two neighbours on each side.</li>
<li><strong>A 3D rule.</strong> It joins bright voxels across slices and scores how round each part is: its volume divided by that of a ball with the same length.</li>
<li><strong>A one-slice rule.</strong> The same, but it judges only the slice in which the part is largest.</li>
</ul>
<Prose>Each method was trained or tuned three times, on three sets of 60 patients. Its settings and its score limit were chosen on 60 other patients: the lowest limit with at most one false mark per scan. Then the 200 test patients were scored once.</Prose>
<H3>{"A first test that we threw away"}</H3>
<Prose>These are not our first 200 test patients. The first test was spoiled by <strong>tied scores</strong>. A mark needs one score, and for the networks we had taken the highest probability inside it. In the network of training set 2, 765 of 824 marks had exactly the same highest probability, 0.5610847. A limit cannot cut inside a tie, so it threw all of them away, and our table said that this network finds nothing. In truth it had marked 128 of 196 nodules.</Prose>
<Prose>We could have seen it earlier. On the validation patients, 243 of its 275 marks shared one score, but we had looked only at the network of set 1. There we had even repaired a fault of the same kind: scores rounded to four digits. (In that first repair we also tried a second score, the mean probability, and kept the highest.)</Prose>
<Prose>The old test patients could not be used again, because we had seen their results, with all three scores that we name below. So we wrote a new plan, fixed everything on validation, and drew 200 new patients. The trained networks and the rules stayed as they were. Only the score of the networks’ marks changed. We compared the highest, the mean and the summed probability, by one rule for all three networks: no score with more than 5% tied marks, and of the others the one that finds most on average. The sum won. We multiply it by the volume of a voxel, so it says roughly how many millilitres of nodule the network believes in. Look for ties in your own marks: <Id>{"choose.py"}</Id> prints the largest group of equal scores and warns you (<a href={files + 'choose.py.stdout.txt'}>its output</a>).</Prose>
<H3>{"What the second test says"}</H3>
<CurveFigure />
<Prose>A drawing like this, with sensitivity against false marks per scan, is called a <strong>FROC curve</strong>. With few false marks the one-slice rule finds almost nothing, as it must: we built vessels that look round in a slice. Only at eight false marks per scan does it find as many as the others. The 3D rule beats our network. Averaged over the seven points it finds 0.619 of the nodules and the network 0.425. The difference, taken before rounding, is 0.193, with an interval from 0.147 to 0.246 over patients. The three pairs of trainings gave 0.156, 0.191 and 0.233. Giving the rule’s parts in random order, as a floor, finds 0.132. The rules made 1.38 to 1.44 false marks per scan on the test patients, more than the one we allowed on validation: a limit chosen on 60 patients is uncertain too.</Prose>
<Prose>Do not read this as “rules beat networks”. In our drawings a nodule <em>is</em> a round thing. The rule was told so, and the network had to learn it from 60 patients in about a minute of training. On the real scans of LUNA16, the best combination of networks found over 95% of the nodules with fewer than one false mark per scan.</Prose>
<H3>{"Never trust a total you have not split"}</H3>
<Prose>The rule’s line is strangely flat. It starts at 0.58 and ends at 0.64, however many false marks we allow. Here are the same nodules in two groups, at the chosen score limits:</Prose>
<Table caption="Nodules found on scanner A, by place" headings={['Method', 'Free, of 129', 'Touching a vessel, of 78']} rows={[['Network, sets 1, 2, 3', '81, 72, 66', '9, 9, 13'], ['3D rule, sets 1, 2, 3', '129, 128, 128', '1, 0, 0']]} />
<Prose>The rule finds the free nodules, all or all but one, and of those that touch a vessel a single one or none. It joins everything bright that touches, so nodule and vessel become one long part, and a long part is not round. Another score limit hardly helps. The total of 0.62 mostly tells you how many of our nodules happened to be free. The network finds a few of the touching ones.</Prose>
<Prose>The network has a blind spot of its own. Split its nodules by width, and count them twice: marked with any score, and marked with a score that reaches the limit. We made this split after the test, from the saved marks.</Prose>
<Table caption="Nodules marked by the network on scanner A, sets 1, 2, 3" headings={['Width of the nodule', 'Marked, any score', 'Found at the limit']} rows={[['5 to 8 mm, 75 nodules', '41, 48, 25', '7, 6, 2'], ['8 to 12 mm, 56 nodules', '38, 35, 36', '33, 31, 29'], ['12 to 18 mm, 76 nodules', '56, 50, 51', '50, 44, 48']]} />
<Prose>Most of the small nodules that the network marked are thrown away: 99 of 114 over the three sets. Part of that is the price of our score. It grows with the volume of the mark, so a small nodule cannot score high, however sure the network is. The limit of set 1 is 0.174, and a ball must be 6.9 mm wide to hold 0.174 ml. But the score is only a part. With the mean probability as the score, the same networks still lose 73 of the 114. They keep 13, 13 and 15 small nodules, and find fewer in all: 84, 66 and 74 instead of 90, 81 and 79 (<a href={files + 'score_check.py.stdout.txt'}>all numbers</a>, also computed after the test). The sum won because we asked for the average over all nodules. If the small ones matter most, choose the score by the small ones. At its limits the 3D rule finds 50, 49 and 49 of the 75.</Prose>
<H3>{"From marks to patients"}</H3>
<Prose>In the end a person is called back or not. We call a patient if at least one mark reaches the limit. Then count three outcomes for the patients who have a nodule, not two:</Prose>
<Table caption="Patients called at the chosen limit, training set 1" headings={['Method', 'Called, a nodule hit', 'Called, only false marks', 'Not called', 'Without a nodule, called']} rows={[['Network', '71 of 100', '23 of 100', '6 of 100', '67 of 100'], ['3D rule', '83 of 100', '11 of 100', '6 of 100', '66 of 100']]} />
<Prose>“The rule calls 94 of 100 patients with a nodule” is true, and it hides that 11 of them were called without a hit: no mark had its centre on a nodule. If the doctor then looks only at the marks, the nodule may stay missed. <strong>What does moving the score limit cost?</strong></Prose>
<LimitLab />
<Prose>The last control answers another question: if you are called, how likely is it that you have a nodule? <a href={topic('evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae')}>Evaluation Metrics</a> calls this precision, and it falls with the share of people who have one. False marks per scan are not free of that share either, because scans with and without a nodule can draw different numbers of them.</Prose>
<Prose>When does an outline matter, then? When you need the size. The right measure is the volume in millilitres, lesion by lesion. Do the three measures at least agree on the better method? The 3D rule finds more nodules with every training set. Here are the other two (half of the hits are off by more than the middle one):</Prose>
<Table caption="Outlines at the chosen limit, scanner A, sets 1, 2, 3" headings={['Method', 'Mean Dice, 100 scans with a nodule', 'Error of the volume, middle hit']} rows={[['Network', '0.428, 0.381, 0.326', '18%, 15%, 20%'], ['3D rule', '0.353, 0.512, 0.512', '49%, 16%, 16%']]} />
<Prose>By Dice the order turns round in one set of three, set 1. By volume the network is far better in set 1, about equal in set 2 and a little worse in set 3. Each volume error is taken over the nodules that the method itself found; over those that both found, the order is the same. The rule of set 1 has a lower brightness limit and a lower smallest volume than the other two; which of these spoils its outlines, we did not test. Had we shown only set 1, you would have read that the network draws better. So report every training, and choose the measure by the decision it serves. (A scan without any nodule has no useful Dice. We left those out of the average and counted their false marks instead; the segmentation lesson discusses such absent classes.)</Prose>
<Prose>The counting itself is short. <Id>{"marks.py"}</Id> turns bright parts into marks and marks into all the counts above. Run alone, it scores four tiny scans that you can check by hand.</Prose>
<Program file="marks.py" />
<Prose><Id>{"report.py"}</Id> reads the saved marks of the test and prints every table; this is its beginning. The <a href={files + 'report.py.stdout.txt'}>whole output</a> also has the results by size, the outlines and the other scanners. The networks were trained on a graphics card, an RTX 2060.</Prose>
<Output file="report.py output, first part">{`200 drawn test patients: 100 with a nodule, 100 without; 207 nodules
Largest group of marks with one and the same score: network 1%, rule 2%, one-slice rule 4%

Share of nodules found, average over the seven rates of false marks per scan
network         0.425 [0.379, 0.471]   sets 1, 2, 3: 0.467 0.426 0.384
rule            0.619 [0.557, 0.683]   sets 1, 2, 3: 0.622 0.617 0.617
one-slice rule  0.251 [0.223, 0.288]   sets 1, 2, 3: 0.251 0.251 0.251
random order    0.132 [0.106, 0.158]
network minus rule        -0.193 [-0.246, -0.147]
rule minus one-slice rule 0.368 [0.319, 0.411]

false marks per scan   0.125   0.25    0.5      1      2      4      8
network                 0.22   0.27   0.33   0.40   0.54   0.61   0.61
rule                    0.58   0.61   0.62   0.62   0.62   0.63   0.64
one-slice rule          0.00   0.00   0.03   0.14   0.35   0.57   0.66
random order            0.00   0.00   0.03   0.05   0.11   0.26   0.46

At the fixed score limit, scanner A
method           set  limit     found  false/scan  without a nodule  hit  only false  not called  | without: called  not called | on nodule, no hit
network          1   0.173771    90       0.99             1.11    71         23          6  |             67          33 |         0
network          2   0.122637    81       0.98             0.93    65         19         16  |             59          41 |         2
network          3   0.206042    79       1.16             1.13    62         23         15  |             68          32 |         0
rule             1   0.140711   130       1.38             1.30    83         11          6  |             66          34 |         6
rule             2   0.179050   128       1.44             1.45    83         13          4  |             71          29 |         2
rule             3   0.179050   128       1.44             1.45    83         13          4  |             71          29 |         2
one-slice rule   1   0.977278    27       0.96             1.05    25         46         29  |             64          36 |         0
one-slice rule   2   0.977278    27       0.96             1.05    25         46         29  |             64          36 |         0
one-slice rule   3   0.977278    27       0.96             1.05    25         46         29  |             64          36 |         0`}</Output>
<FlowCheck prompt="A program reports a mean Dice of 0.95 over 300 scans, each with one large lesion and often a few small ones. What would you ask for before using it to look for new small lesions?"><Prose>Ask for the share of small lesions it found, with their number, and for its false marks per scan. The large lesions decide the Dice here, so 0.95 fits a program that finds small ones and also one that finds none.</Prose></FlowCheck>
<Prose>Our counts rest on 100 patients with a nodule. Is that many?</Prose>

<H2>{"6. Few patients with the finding"}</H2>
<Prose>Suppose a hospital tests a program on 10,000 scans. Twenty people have the finding, and the program catches 19. The report says “sensitivity 95%, tested on 10,000 scans”. How sure is the 95%?</Prose>
<Prose>For sensitivity, only the people <em>with</em> the finding count. The test had 20 of them. The 95% Wilson interval, as in <a href={topic('hypothesis-testing-confidence-intervals')}>Hypothesis Testing & Confidence Intervals</a>, runs from 0.76 to 0.99. One more miss, and the headline would say 90%. With 190 of 200 found, the same 95% has an interval from 0.91 to 0.97.</Prose>
<Prose>The other 9,980 scans are not wasted. They tell you about false alarms. And they too can mislead: no false alarm in 30 people without the finding sounds perfect, yet a true rate of up to 0.11 fits it. So write both counts beside every score: how many with, how many without.</Prose>
<FlowCheck prompt="A test set has 60 patients with a nodule and 150 nodules in all. For the interval of “nodules found”, are these 150 independent trials?"><Prose>No. Nodules of one patient were seen in the same scan, with the same noise and often the same kind of tissue. Draw the 60 patients at random, each with all their nodules, and recompute the share each time.</Prose></FlowCheck>
<H3>{"For a second reading: enriched tests, balanced training"}</H3>
<Prose>Waiting for 200 people with a rare disease takes long, so test sets are often <strong>enriched</strong>: half of the people have it, by design. That is fair for sensitivity and for specificity, as long as the people were not picked for being easy. It is not fair for the question “I was called, do I have it?”. With sensitivity and specificity both 0.9, 90% of those called have the finding if half of all people do, and 8.3% if one in a hundred does. <a href={topic('evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae')}>Evaluation Metrics</a> works this out. An enriched test must therefore state the share in real use and give the second number too.</Prose>
<Prose>Training sets are often balanced for another reason: a network that hardly ever sees a lesion learns to answer “nothing”. Our network got a slice with a nodule in half of every batch. That is fine, and it has a price. Its scores no longer say how likely a nodule is among ordinary slices. <a href={topic('imbalanced-learning-smote-cost-sensitive-learning')}>Imbalanced Learning</a> shows how to correct them, and <a href={topic('calibration-conformal-prediction')}>Calibration & Conformal Prediction</a> how to check them.</Prose>
<Prose>Counting carefully is not enough if every patient in the count came from one hospital.</Prose>

<H2>{"7. Another hospital, another machine"}</H2>
<Prose>Our network was trained, and our rules were tuned, on drawn scans from one machine, scanner A. A hospital with scanner B differs in four ways at once: it stores numbers with another intercept, its pixels are smaller (1.5 instead of 2 mm), its slices are thicker (5 instead of 2.5 mm), and its pictures are noisier (noise of 40 instead of 25 HU). We drew the same 200 test patients as each of them would see them, with the same noise pattern. Nothing was trained or tuned again.</Prose>
<Prose>A program that ignores the header gets the first two wrong. One that reads it can turn the stored numbers into the right HU, average the pixels to 2 mm, and fill in the missing slices by a straight line between neighbours. Averaging also lowers the noise a little. Nothing brings back what a thick slice has mixed.</Prose>
<ScannersFigure />
<Prose>Read it row by row:</Prose>
<ul>
<li><strong>Number scale.</strong> Every HU is 1,024 too low, and nothing is found by any method. This is the harmless kind of failure, because it is easy to notice. One line of code can check that the air around the body lies near −1000.</li>
<li><strong>Pixel size.</strong> We expected a loss. The networks found <em>more</em>: 135 instead of 90 with training set 1, 94 instead of 81 and 90 instead of 79 with the others. They also made more false marks, 2.90 per scan instead of 0.99 with set 1. One reason lies in our score. The same nodule covers 1.78 times as many pixels, the ratio of the pixel areas, so its sum grows and passes the limit more easily. We tested this after the test: with limits 1.78 times as high, the networks find 112, 61 and 58. That takes away about half of the gain in set 1, and in sets 2 and 3 it leaves a loss. And every volume is wrong by the same factor of 1.78. A program can look better on a new machine and measure wrongly.</li>
<li><strong>Thick slices.</strong> The networks fall from 90, 81 and 79 nodules to 76, 49 and 53. The rules fall from 130, 128 and 128 to 126, 111 and 111.</li>
<li><strong>Noise.</strong> The number of nodules found hardly changes. But the rule of set 1 now makes 21.8 false marks per scan, the rules of sets 2 and 3 make 1.46.</li>
</ul>
<Prose>The last line deserves a second look. On scanner A these rules were nearly equal: 0.622 and 0.617 on average over the seven rates. They differ in two settings, the brightness limit (−750 HU for set 1, −300 for the others) and the smallest volume a part must have (0.02 ml, and 0.04 for the others). After the first test (section 5) we changed one at a time on 12 validation patients with more noise; this changed no result. The rule of set 1 made 42.7 false marks per scan. With the larger volume it made 2.9, and with the higher brightness limit 5.2. Only the two loose settings together let the specks of noise through (<a href={files + 'noise_check.py.stdout.txt'}>all numbers</a>). On scanner A nothing warned us.</Prose>
<Prose>With the header fully read (“B, all read”), the zeros are gone, but not the losses. Compared with scanner A, the network’s share of found nodules is lower by 0.101 (interval 0.068 to 0.137) and the rule’s by 0.085 (0.051 to 0.122), averaged over the three sets. In our drawings, then, reading the header repaired the number scale and the size, and did not repair thickness and noise.</Prose>
<Prose>For thick slices, two losses must be kept apart. A nodule cannot be <em>seen</em> by a rule that looks above −300 HU if none of its voxels gets there. We can compute that from the drawing, without noise: with slices of 2.5 mm all 207 nodules pass −300 HU, and with 5 mm 14 of them do not, the widest being 6.2 mm. But the network of set 1 lost 18 nodules that it had found before, and gained 4. Every one of the 18 passes −300 HU. They can still be seen, but they are no longer <em>recognised</em>: 9 have no mark at all any more, and 9 have one with too low a score.</Prose>
<Prose>Our test is kind in one respect. The program was given the outline of the lungs. A real one would have to find the lungs first, and with a wrong number scale it would lose them too.</Prose>
<Prose>How much a real program loses is a question for real scans. In a study from 2026, a commercial program found 31.4% of 105 nodules under 10 mm in slices of 5 mm. After another program had computed thin slices from the thick ones, it found 61.0%. But of the 80 nodules it reported there, 16 did not exist in the real thin scan. The authors call them hallucinated. LUNA16 avoided the problem and left out all scans with slices over 3 mm.</Prose>
<FlowCheck prompt="A new hospital sends scans, and the program finds far fewer nodules than usual. Which two things in the file would you compare first, and what would you do if both are right?"><Prose>The conversion to HU (slope and intercept, with air near −1000) and the spacing. If both are right, look at slice thickness and noise. They cannot be repaired by reading, so test the program on scans of that hospital with a known reference, and choose limits or train again on others of its scans.</Prose></FlowCheck>
<H3>{"For a second reading: when the machine gives the answer away"}</H3>
<Prose>So far the new hospital made the program worse. Mixing hospitals can also make it look better than it is. Suppose hospital A has the finding in 40 of 100 people and hospital B in 2 of 100. A program recognises only the hospital, from a letter in the corner or the noise, and gives all people of A the higher score.</Prose>
<Program file="pooled_auc.py" />
<Output file="pooled_auc.py output">{`hospital A: 40 of 100 have the finding, AUC inside the hospital 0.500
hospital B: 2 of 100 have the finding, AUC inside the hospital 0.500
both together: 42 of 200, pooled AUC 0.786`}</Output>
<Prose>It happened with real X-rays. In a study of three American hospital systems, pneumonia was present in 34.2% of the pictures of one system and in 1.2% of another. Sorting the pictures by hospital alone gave an AUC of 0.861. <a href={topic('image-classification')}>Image Classification</a> tells what the network of that study did with it. The hospitals differed in their patients too, not only in their machines, so a study like this cannot say how much comes from which.</Prose>
<Prose>The remedy is the same in both cases: report each hospital, and each machine, alone, and keep at least one hospital out of training altogether.</Prose>

<H2>{"8. From a score to care"}</H2>
<Prose>Suppose the program finds what it should, on every machine. Is anybody better off? That is a different question, and it needs a different kind of study.</Prose>
<LadderFigure />
<Prose>Each step answers its own question and leaves the next one open. A <strong>retrospective</strong> study runs the program on stored scans. A <strong>reader study</strong> asks radiologists to judge chosen scans with and without it. A <strong>prospective</strong> study uses it on people who arrive from now on. In a <strong>randomised trial</strong>, chance decides who is examined with it, so that the two groups differ in nothing else on average. Here is one example for each, as read on 24 December 2026.</Prose>
<Table caption="Four studies and what they measured" headings={['Study', 'Result', 'What it leaves open']} rows={[
  ['Commercial nodule program on stored scans of 96 people with bowel cancer (2026)', 'found 31.4% of 105 nodules under 10 mm in slices of 5 mm', 'what a radiologist would have done with the marks'],
  ['Reader study with mammograms, X-ray pictures of the breast (2019, abstract read): 14 radiologists, 240 examinations, 100 of them with cancer', 'AUC 0.89 with the program, 0.87 without', 'daily work, where far fewer than 100 in 240 have cancer'],
  ['PRAIM (2025): breast screening in Germany, 463,094 women, radiologists chose when to use the program', '6.7 cancers found per 1,000 women with it, 5.7 without; 37.4 and 38.3 per 1,000 called back', 'nobody was assigned by chance, so the groups may have differed for other reasons, as the authors say'],
  ['MASAI (2026, abstract read): breast screening in Sweden, 105,934 women assigned by chance', 'cancers that appeared between two screenings: 1.55 per 1,000 with the program, 1.76 without; ratio 0.88, interval 0.65 to 1.18. So: not worse by the trial’s own limit of 20%, and not shown to be lower. Sensitivity was 80.5% with the program and 73.8% without', 'the abstract reports no deaths'],
]} />
<Prose>A gain at one step can disappear at the next. In the LungIMPACT trial, a program marked suspicious chest X-rays so that they would be read first. Five hospital groups in England took part, chance decided day by day, and 93,326 X-rays were analysed. The reports did come sooner: after 34.1 hours instead of 47 in the middle case. But the CT scan that follows came after 53 days in both groups, and lung cancer was diagnosed after 44 and 46 days, a ratio of 0.98 with an interval from 0.83 to 1.16. The program was fast. The waiting was elsewhere. (Both groups had the program’s findings; only the sorting was tested.)</Prose>
<H3>{"Cleared is not proven to help"}</H3>
<Prose>A program that is sold for medical use has usually passed a regulator. In the United States many go through a route called 510(k): the maker shows that the product is as safe and effective as one that is already on the market, and the agency <strong>clears</strong> it for sale. That is a real check, but its question is not “do patients live longer or better?”. In Europe the mark is called CE. Of 173 radiology programs with a CE mark in 2023, 66% had at least one scientific paper with peer review, and 31% had one about more than accuracy, such as decisions, patients or costs.</Prose>
<Prose>History gives a warning. An older kind of software that marks spots in mammograms was approved in 1998 and spread widely. A study of 2015 compared 495,818 mammograms read with it and 129,807 read without. Sensitivity was 85.3% with and 87.3% without, and the authors found no improvement in any measure.</Prose>
<H3>{"How a program can do harm"}</H3>
<ul>
<li><strong>People follow it when it is wrong.</strong> In an experiment, 27 radiologists rated 50 mammograms with suggestions said to come from a program. Very experienced readers were right in 82.3% of cases when the suggestion was right, and in 45.5% when it was wrong. Inexperienced readers: 79.7% and 19.8%.</li>
<li><strong>Some people are missing from the data.</strong> On a collection with light and dark skin, two skin programs recognised malignant spots much less often on dark skin: sensitivity 0.12 against 0.41, and 0.23 against 0.69. With 371,858 chest X-rays, programs overlooked findings more often in women, in people under 20, in Black and Hispanic patients, and in people with public insurance for low incomes. An average over everybody shows none of this.</li>
<li><strong>It finds too much.</strong> The US National Cancer Institute defines <strong>overdiagnosis</strong> as a diagnosis of something that would never have become important if screening had not found it. For lung screening with CT it says, on a page updated in April 2025, that this seems to happen for some cancers and that its size is not clear. For such a person, finding it is not a success: they get treatment they did not need.</li>
<li><strong>It adds what is not there.</strong> Programs that sharpen or complete scans can invent detail, as <a href={topic('super-resolution-image-restoration')}>Super-Resolution & Image Restoration</a> explains. A picture that is consistent with the input need not be true to the scene.</li>
<li><strong>It can expose people.</strong> Scans are made for care. Using them to build a program is another purpose, and it needs consent or another legal ground, and usually the approval of an ethics committee, which often waives consent for stored scans. Deleting the name is not enough. The header holds more about the person, text may be burned into the picture, and from a scan of the head a face can be rebuilt. So do not upload a scan to an outside service just to try a program. That is one more reason why this lesson uses drawn patients.</li>
</ul>
<H3>{"A report on one page"}</H3>
<Prose>These are the lines I would want to see before using any such program:</Prose>
<ol>
<li>The decision it supports, and who makes it.</li>
<li>Patients: how many, how many with the finding, from which hospitals, machines and years, who is missing, and on what consent or approval the scans were used.</li>
<li>The split, by patient, and the reference, with who decided and who never got an answer.</li>
<li>Results per lesion and per patient at the score limit in use, with intervals over patients, by size, machine and group of people.</li>
<li>What happens to a scan the program cannot read, such as wrong spacing or missing slices.</li>
<li>The strongest kind of study so far, and what it did not measure.</li>
</ol>
<Prose>For our own program the last line is short: a test on drawings. It says nothing about patients.</Prose>

<H2>{"9. Practice"}</H2>
<Prose>Work on paper or with the programs, then open the solution.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Two headers · core"}</H3>
<Prose>File P has slope 2 and intercept −2048. Four of its stored numbers are 524, 984, 1024 and 1424. Turn them into HU and say which tissue each could be. File Q has slope 1 and intercept −1024, and one of its stored numbers is also 984. Is it the same tissue?</Prose>
<details><summary>Hint</summary><Prose>Multiply first, then add. Compare with the scale in section 1.</Prose></details>
<details><summary>Solution</summary><Prose>−1000 (air), −80 (fat), 0 (water) and 800 (bone). In file Q the number 984 means −40 HU, between fat and water, for instance a voxel that holds some of both. Stored numbers can be compared only after each went through its own header.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. A window for a small difference · core"}</H3>
<Prose>Two tissues have 30 and 60 HU. You want them at least 60 grey steps apart, and otherwise to see as much of the scale as possible. How wide may the window be, and where can its centre lie? With the centre in the middle of the two, what do fat at −100 HU and water look like?</Prose>
<details><summary>Hint</summary><Prose>Inside the window, a difference of 30 HU becomes 255 · 30/w greys. Both tissues must lie inside.</Prose></details>
<details><summary>Solution</summary><Prose>255 · 30/w ≥ 60 gives w ≤ 127.5 HU. Both ends must hold the tissues, so the centre may lie from −3.75 to 93.75 HU. With the centre at 45 the window shows −18.75 to 108.75. Fat is black, as black as lung and air. Water gets 255 · (−45/127.5 + 0.5) = 37.5, a very dark grey. The price of seeing a small difference is that fat, lung and air become one.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Did it grow? · core"}</H3>
<Prose>In January a nodule had 0.550 ml. In June its mask has 640 voxels, and the header says 0.8 × 0.8 mm pixels and 1.5 mm between slices. A script uses the spacing of another scan by mistake, 0.6 × 0.6 mm and 3.0 mm. What does the script report, what is right, and what growth would each give?</Prose>
<details><summary>Hint</summary><Prose>Work out the volume of one voxel in each case.</Prose></details>
<details><summary>Solution</summary><Prose>Right: 640 × 0.96 mm³ = 614.4 mm³ = 0.614 ml, growth 11.7%. The script: 640 × 1.08 mm³ = 0.691 ml, growth 25.7%. The two errors, pixels too small and slices too far apart, nearly cancel, and that makes the mistake harder to notice. A program should refuse a scan whose spacing does not come from its own header.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Repair a split · core"}</H3>
<Table caption="A proposed split" headings={['Study', 'Patient number', 'Note', 'Used for']} rows={[['1', '17', 'March', 'training'], ['2', '17', 'May', 'validation'], ['3', '22', 'none', 'training'], ['4', '35', 'none', 'test'], ['5', '41', 'moved here from another hospital, number there: 22', 'test'], ['6', '50', 'slices 1 to 40', 'training'], ['6', '50', 'slices 41 to 80', 'test']]} />
<Prose>Find every person who is on two sides. Propose a repair that keeps all studies, and say how many independent patients the table has.</Prose>
<details><summary>Hint</summary><Prose>One person can have two numbers. One study can be cut in two.</Prose></details>
<details><summary>Solution</summary><Prose>Three people are on two sides: 17 (training and validation), 22 who is also 41 (training and test), and 50 (one study cut between training and test). There are four people: 17, 22/41, 35 and 50. One repair: 17 and 50 to training, 22/41 to validation, 35 to test. Others are right as long as each person is on one side; with four people the test says almost nothing in any case. In practice, join numbers that belong to one person before you split, and let a check stop the program if a person occurs twice.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Four scans, two limits · core"}</H3>
<Prose>Scan S1 has nodules a and b, scan S2 has nodule c, S3 and S4 have none. Marks: in S1, 0.92 on a, 0.55 on a vessel, 0.35 on b. In S2, 0.80 on a vessel, 0.30 on c. In S3, 0.60 on a vessel. In S4, 0.20 on a vessel. For the score limits 0.5 and 0.25, give the nodules found, the false marks per scan, and for each patient whether they are called and why. Which limit would you take?</Prose>
<details><summary>Hint</summary><Prose>Write down the marks that remain at each limit, scan by scan. For S2, ask which mark does the calling.</Prose></details>
<details><summary>Solution</summary><Prose>At 0.5: one of three nodules found; three false marks in four scans, 0.75 per scan. S1 is called with a hit. S2 is called only through a vessel, while its nodule is missed. S3 is called wrongly, S4 is not called. At 0.25: all three nodules found and still 0.75 false marks per scan. The same patients are called, S2 now for the right reason. On these scans 0.25 is better in everything. Counting patients alone, 2 of 2 and 1 of 2, would show no difference between the limits. Four scans are far too few to choose from, of course; a limit is chosen on validation patients.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. A headline · diagnose"}</H3>
<Prose>“Program detects the disease with 96% certainty, shows a study with 5,000 scans.” The paper says: 25 people had the disease, 24 were found; of 4,975 others, 398 were called. Compute the 95% Wilson interval for the sensitivity and the share of called people who have the disease. Rewrite the headline.</Prose>
<details><summary>Hint</summary><Prose>How many people does the 96% rest on? And how many were called in all? For a share <M>{"\\hat p"}</M> of <M>{"n"}</M> people and <M>{"z=1.96"}</M>, the Wilson interval is</Prose><Equation>{"\\frac{\\hat p+\\frac{z^2}{2n}\\pm z\\sqrt{\\frac{\\hat p(1-\\hat p)}{n}+\\frac{z^2}{4n^2}}}{1+\\frac{z^2}{n}}"}</Equation></details>
<details><summary>Solution</summary><Prose>24 of 25 gives 0.80 to 0.99. Called: 24 + 398 = 422, of whom 24, or 5.7%, have the disease. “96% certainty” is wrong twice: it is the share of ill people who were found, it rests on 25 of them, and a person who is called most likely does not have the disease. Better: “In stored scans, a program found 24 of 25 people with the disease and also called 398 of 4,975 without it. Whether patients benefit was not studied.”</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Two hospitals in one score · second reading"}</H3>
<Prose>In hospital C, 30 of 50 people have the finding, in hospital D 5 of 100. A program can recognise the hospital and nothing else, and gives everybody in C the higher score. What is its AUC over both hospitals together, and inside each? Which table would you ask the authors for?</Prose>
<details><summary>Hint</summary><Prose>Compare every person with the finding to every person without. Count half for two people from the same hospital.</Prose></details>
<details><summary>Solution</summary><Prose>There are 35 × 115 = 4,025 pairs. C with against D without: 30 × 95 = 2,850 won. Same hospital: (30 × 20 + 5 × 95)/2 = 537.5. AUC = 3,387.5/4,025 = 0.842. Inside each hospital it is 0.5. Ask for the results of each hospital alone, with the number of people with and without the finding, and for a hospital that was not in the training data.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. A stricter counter · code"}</H3>
<Prose>Write a function on top of <Id>{"at_limit"}</Id> from <Id>{"marks.py"}</Id> that takes, for each scan, its marks, its number of nodules, the name of the scanner and the spacing in mm. It should give the counts per scanner and refuse any scan whose spacing is missing, not three numbers, or not above zero.</Prose>
<details><summary>Hint</summary><Prose>Check everything before you count anything, so that no half-finished table comes out. A missing spacing must raise an error, not become 1 mm.</Prose></details>
<details><summary>Solution</summary><CodeBlock language="python">{`import math
from marks import at_limit


def by_scanner(scans, limit):
    """scans: dicts with marks, nodules, scanner, spacing (three lengths in mm)."""
    for i, s in enumerate(scans):
        mm = s.get('spacing')
        good = isinstance(mm, (list, tuple)) and len(mm) == 3 and all(
            isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) and v > 0 for v in mm)
        if not good:
            raise ValueError(f'scan {i}: spacing {mm!r} is not three lengths in mm')
    table = {}
    for name in sorted({s['scanner'] for s in scans}):
        own = [s for s in scans if s['scanner'] == name]
        table[name] = at_limit([s['marks'] for s in own], [s['nodules'] for s in own], limit)
    return table`}</CodeBlock>
<Prose>The check does not protect you from a spacing that is present and wrong, such as 1 × 1 × 1 mm filled in by some earlier tool. For that, compare with other scans of the same machine, or measure something of known size.</Prose></details></div>

<section className="lesson-ending lesson-ending--learning" data-lesson-ending="learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://link.springer.com/book/10.1007/978-3-319-96520-8">Maier, Steidl, Christlein and Hornegger (editors), Medical Imaging Systems</a>, free online. How X-ray, CT, MRI, ultrasound and microscopes make their pictures. Chapters 7 and 8 go with sections 1 and 2.</li>
<li><a href="https://arxiv.org/abs/2206.01653">Maier-Hein, Reinke and colleagues, Metrics Reloaded</a>. A guided choice of measures for medical pictures. Read it after section 5.</li>
<li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC9005663/">Varoquaux and Cheplygina (2022), Machine learning for medical imaging: methodological failures and recommendations for the future</a>. Short and readable, on data, tests and publishing. After section 7.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>All read on 24 December 2026. “Abstract” means that only the summary could be read.</Prose>
<ul><li>Units and files: Medical Imaging Systems, sections 3.2.1, 6.1.2 and 8.2 to 8.5; the DICOM standard on <a href="https://dicom.nema.org/medical/dicom/current/output/chtml/part03/sect_C.11.2.html">windows</a> and on <a href="https://dicom.nema.org/medical/dicom/current/output/chtml/part03/sect_C.7.6.2.html">spacing and thickness</a>. DICOM’s usual window formula differs from ours by half a unit at the centre and one unit in the width. Lung values: <a href="https://doi.org/10.3348/jksr.2012.67.5.341">Oh and colleagues (2012)</a>, abstract.</li>
<li><a href="https://arxiv.org/abs/1809.10486">Isensee and colleagues (2018), nnU-Net</a>: clipping, scaling and resampling.</li>
<li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8604922/">Yagis and colleagues (2021)</a>: split by slice against split by person, random labels.</li>
<li><a href="https://arxiv.org/abs/1612.08012">Setio and colleagues (2017), LUNA16</a>: agreement of readers, the rule for a hit, the seven rates of false marks, no scans with slices over 3 mm.</li>
<li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6219764/">Zech and colleagues (2018)</a>: pneumonia in three hospital systems.</li>
<li><a href="https://doi.org/10.21037/qims-2026-0880">Impact of CT slice thickness reduction algorithm on AI-based lung nodule detection in chest CTs of colorectal cancer patients (2026)</a>, abstract and methods.</li>
<li>Studies with readers and patients: <a href="https://doi.org/10.1148/radiol.2018181371">Rodriguez-Ruiz and colleagues (2019)</a>, abstract; <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11922743/">PRAIM (2025)</a>; <a href="https://doi.org/10.1016/S0140-6736(25)02464-X">MASAI (2026)</a>, abstract; <a href="https://doi.org/10.1038/s41591-026-04253-5">LungIMPACT (2026)</a>; <a href="https://doi.org/10.1001/jamainternmed.2015.5231">Lehman and colleagues (2015)</a>, abstract; <a href="https://doi.org/10.1148/radiol.222176">Dratsch and colleagues (2023)</a>, abstract.</li>
<li>Who is missing: <a href="https://doi.org/10.1126/sciadv.abq6147">Daneshjou and colleagues (2022)</a>; <a href="https://doi.org/10.1038/s41591-021-01595-0">Seyyed-Kalantari and colleagues (2021)</a>.</li>
<li>Consent and privacy: <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7104701/">Willemink and colleagues (2020), Preparing Medical Imaging Data for Machine Learning</a>.</li>
<li>Rules and evidence: <a href="https://www.fda.gov/medical-devices/premarket-submissions-selecting-and-preparing-correct-submission/premarket-notification-510k">FDA on 510(k)</a>; <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12711992/">Antonissen and colleagues (2026), 173 products</a>; <a href="https://www.cancer.gov/types/lung/hp/lung-screening-pdq">National Cancer Institute, Lung Cancer Screening for health professionals</a>, updated 17 April 2025.</li>
<li>Drawings, programs and results: <a href={files + 'README.md'}>how to run the programs</a>, <a href={files + 'data-provenance.md'}>about the data</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now turn stored numbers into HU and voxels into millilitres, and say what a window or a thick slice hides; split by patient and name the unit behind every score; ask who made the reference; report nodules found, false marks per scan and patients called for the right reason; count the people a sensitivity rests on; test one scanner difference at a time; and place a study on the ladder from stored scans to a trial.</Prose>
<Prose>Seven questions fit on a card. What unit? What spacing? How many patients? Who decided? Which lesions were missed? Which machines? What kind of study?</Prose>
<Prose>Related lessons: <a href={topic('semantic-instance-panoptic-segmentation')}>Semantic, Instance & Panoptic Segmentation</a> has the networks and mask scores, <a href={topic('object-detection-yolo-detr-rt-detr')}>Object Detection</a> has boxes and their scores. <a href={topic('causal-inference-do-calculus')}>Causal Inference & Do-Calculus</a> explains why assigning by chance answers a question that watching cannot. <a href={topic('model-monitoring-drift-detection')}>Model Monitoring & Drift Detection</a> (planned) is about what to watch after a program is in use. Not covered here: how CT and MRI pictures are computed, lining up two scans of one person, radiation dose, and programs that write reports.</Prose>
</section>
</div> };
