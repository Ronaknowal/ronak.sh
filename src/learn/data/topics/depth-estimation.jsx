import { Prose, H2, H3 } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { Table } from '../../components/lesson-labs/depth-estimation-reading-flow/DepthShared.jsx';
import { BoxFigure, CuesFigure, EdgeFigure, FourPixelsFigure, LearnFigure, MovingFigure, RealPairFigure, RelativeFigure, RoadResultsFigure, RulersFigure, TwoStreetsFigure, WarpFigure } from '../../components/lesson-labs/depth-estimation-reading-flow/DepthFigures.jsx';
import { FrameLab, LiftLab, RoadLab, RulerLab } from '../../components/lesson-labs/depth-estimation-reading-flow/DepthLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/depth-estimation/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file }) => <RemoteCodeBlock source={files + file + '.stdout.txt'} filename={file + '.stdout.txt'} language="output" />;
const Equation = ({ children, label = 'Equation' }) => <div className="neural-equation" tabIndex={0} role="region" aria-label={label}><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, module, hash = '') => `/learn/path/full-curriculum/${id}?module=${module}${hash}`;
const vision = (id, hash = '') => lesson(id, 'nlp-cv-multimodal', hash);
const deep = (id, hash = '') => lesson(id, 'deep-learning-fundamentals', hash);
const camera = hash => vision('camera-geometry-calibration-stereo-vision', hash);
const PairCredit = () => <p className="de-caption-note">Photograph and measured disparity: D. Scharstein and colleagues, High-Resolution Stereo Datasets with Subpixel-Accurate Ground Truth, GCPR 2014, shown with the permission given on the <a href="https://vision.middlebury.edu/stereo/data/">Middlebury data page</a>.</p>;

export default { title: 'Depth Estimation & Monocular 3D Understanding', readTime: '~95 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="de-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="How a camera turns a 3D point into a pixel and a pixel back into a ray, stereo depth, convolutional networks, logarithms, means and variances, and fitting a line by least squares. No earlier work with depth networks is assumed.">A stereo pair measures distance. Yet you can close one eye and still park a car, and a network can look at a single holiday photo and return a distance for every pixel. One picture is often all there is: a robot with one cheap camera, an old photograph, a video already recorded. Where does the knowledge come from, when is it in metres, and how would you notice that it is wrong? This lesson answers those three questions, from one pixel to a 3D box around a car.</LessonIntro>
<Prose opening="exploration">The four labs compute in your browser. The networks in sections 7 and 9 are small ones that we trained on drawn roads, where every depth is known exactly. One real photograph pair with measured depth shows what drawings hide.</Prose>
<Prose opening="route">First pass: every section, without the parts marked “deeper”, and practice 1 to 5. Practice 6 and 7 go with the deeper parts.</Prose>

<H2>{"1. Two streets, one photograph"}</H2>
<Prose><a href={camera('#1-a-photograph-loses-distance')}>Camera Geometry</a> began with two parcels that look identical. The same happens to a whole street. In street A the camera is 1.5 m above the road and a car stands 10 m away. In street B everything is twice as large, the camera’s height included.</Prose>
<TwoStreetsFigure />
<Prose>A pixel depends only on ratios, <M>{"u=f\\,X/Z+c_x"}</M> and <M>{"v=f\\,Y/Z+c_y"}</M>. Multiply <M>{"X"}</M>, <M>{"Y"}</M> and <M>{"Z"}</M> by the same number and nothing changes. So the picture is the same to the last pixel, and every depth is different. This is <strong>scale ambiguity</strong>. No network, however large, can compute the scale of a scene from the pixels alone, because the two inputs are the same input.</Prose>
<Prose>There is a second family of equal pictures. Double the focal length <M>{"f"}</M> and double every <M>{"Z"}</M>, but leave <M>{"X"}</M> and <M>{"Y"}</M> as they were. Again the ratios stay. This time the world was not enlarged but <em>stretched</em> along the viewing direction: a square room becomes a long corridor. That matters later. A stretched world often looks odd, so a picture does contain hints about its focal length, though no proof.</Prose>
<Prose>The program draws a street with a road, a few boxes and a sky, then draws both partners and compares all pixels. The last line is a control: the same world through a longer lens is a different picture.</Prose>
<Program file="road_scenes.py" />
<Output file="road_scenes.py" />
<Prose>So why do people and networks do so well? Because they do not start from nothing. Streets twice as large as ours do not exist.</Prose>

<H2>{"2. What makes a good guess possible"}</H2>
<Prose>Two cues give a number. Look at the same car twice, at 10 m and at 30 m. The camera has <M>{"f=800"}</M> px, stands <M>{"h_c=1.5"}</M> m above a flat road and looks straight ahead.</Prose>
<CuesFigure />
<Prose><strong>Where it touches the ground.</strong> A road point is <M>{"h_c"}</M> metres below the camera, so it appears <M>{"f\\,h_c/Z"}</M> rows below the horizon. Turn that round:</Prose>
<Equation label="Depth from the contact row">{"Z=\\frac{f\\,h_c}{\\text{rows below the horizon}}=\\frac{800\\times1.5}{120}=10\\ \\text{m}."}</Equation>
<Prose>For the far car, <M>{"1200/40=30"}</M> m. <strong>How large it looks.</strong> A car of real height <M>{"S_{\\text{real}}=1.4"}</M> m covers <M>{"f\\,S_{\\text{real}}/Z"}</M> rows, so <M>{"Z=800\\times1.4/112=10"}</M> m, and <M>{"1120/37.3=30"}</M> m.</Prose>
<Prose>Each cue borrows a fact that the picture does not contain: the camera’s height for one, the size of cars for the other, and the focal length for both. In street B both facts are wrong by a factor of two, and so is the answer. A trained network has absorbed such facts from its training pictures. It does not measure distance; it recognises what is usual.</Prose>
<Prose>Other cues give an order or a shape but no metres. A thing that covers another is nearer. Texture gets finer with distance, parallel lines converge, far hills turn pale, shading bends round a surface. Together they explain why the <em>shape</em> of a guess is usually better than its scale.</Prose>
<Prose>Which cues does a network really use? Van Dijk and de Croon (2019) moved and resized cars in the pictures given to one network trained on the KITTI driving data. It followed the row where the car met the road and largely ignored how big the car looked. An object of a kind it had not seen in training could be missed altogether. That is one network on one data set, but the question is worth asking of any model, and section 7 asks it of ours.</Prose>
<FlowCheck prompt="A drone photographs a car park straight down from an unknown height. Which of the two cues still gives metres?"><Prose>Only size. Every car touches the ground, but there is no horizon to count rows from, and the camera’s height is the very thing we want. Cars of known length give <M>{"Z=f\\,S_{\\text{real}}/\\text{pixels}"}</M>.</Prose></FlowCheck>

<H2>{"3. Three ways to say how far"}</H2>
<Prose>“Distance” in a file can mean at least three things. Before any network, settle which one it is.</Prose>
<RulersFigure />
<Prose><strong>Depth <M>{"Z"}</M></strong> is measured along the camera’s axis. Every point of a flat wall that faces the camera has the same depth. The <strong>distance along the ray</strong> is longer, <M>{"Z\\sqrt{1+x_n^2+y_n^2}"}</M> with <M>{"x_n=(u-c_x)/f"}</M> and <M>{"y_n=(v-c_y)/f"}</M>. For the point 3 m to the side, <M>{"4\\sqrt{1+0.75^2}=5"}</M> m. A laser scanner reports this one. Train on one and lift with the other, and flat walls come out curved.</Prose>
<Prose><strong>Inverse depth <M>{"\\rho=1/Z"}</M></strong>, per metre, spreads the near range and squeezes the far one. A step from 2 to 4 m is as large as all the way from 4 m to infinity. The sky becomes an ordinary number, 0. For a calibrated stereo pair the disparity is <M>{"d=f\\,b\\,\\rho"}</M>, so inverse depth is what stereo measures up to a constant. Many papers therefore call a network’s output “disparity”. Unless there really is a pair with a known baseline <M>{"b"}</M>, it is only inverse depth on some unknown scale.</Prose>
<Prose><strong>Log depth</strong> turns factors into differences: 2 to 4 m is the same step as 8 to 16 m. That suits a cue such as size, where a 10% error in the assumed car length gives a 10% error at any distance.</Prose>
<Prose>In a stored map, 0 or a very large number often means “no measurement”, and in a map of inverse depth large means <em>near</em>. Look at one pixel whose distance you know before using a file.</Prose>

<H2>{"4. Learn from measured depth"}</H2>
<Prose>The plainest plan: collect pictures with known depth and train a network to predict it. The output needs one number for each pixel, so the usual shape is an encoder that shrinks the picture to gather context, a decoder that returns to full size, and links that carry fine detail across.</Prose>
<LearnFigure />
<Prose>Context is needed because one car door looks like another; to judge its distance the network must see the car, the road and the horizon. That is a question of <a href={deep('convolution-pooling-receptive-fields', '#6-receptive-fields-where-can-this-number-get-information')}>receptive field</a>. The links are needed because the small block has lost the exact outline. A <a href={deep('vision-transformers-vit-deit-swin-dinov2')}>vision transformer</a> can take the encoder’s place: its patch features are arranged back into a grid and enlarged in the same way.</Prose>
<Prose>The right half of the drawing causes more trouble than the network. Every source of labels has holes, and they are not scattered by chance.</Prose>
<Table caption="Where depth labels come from, and what is typically missing" headings={['Source', 'Gives', 'Typical gaps']} rows={[
  ['Laser scanner (LiDAR) on a car', 'metres along rays, far range', 'very few pixels; glass, dark and wet surfaces; points seen from a slightly different place than the camera'],
  ['Depth camera indoors', 'metres, a dense map', 'beyond a few metres, sunlight, mirrors, black or shiny surfaces, a strip beside each edge'],
  ['Stereo pair', 'metres, if calibrated', 'plain walls, repeated patterns, places only one camera sees'],
  ['Many photographs of one place', 'shape without metres', 'anything that moved; plain surfaces'],
  ['Rendered scenes', 'exact, no gaps', 'the look of real light, lenses and clutter'],
]} />
<Prose>In the KITTI driving data one laser sweep covers about 4% of the image pixels. Adding ten neighbouring sweeps raised that to 30%, and removing the points that disagreed with a stereo match left 16% (Uhrig and colleagues, 2017). So the loss is computed only where a label exists:</Prose>
<Equation label="Loss over labelled pixels only">{"\\text{loss}=\\frac{1}{n}\\sum_{i\\ \\text{labelled}}\\ell\\bigl(\\hat Z_i,Z_i\\bigr),\\qquad n=\\text{number of labelled pixels}."}</Equation>
<Prose>A hat marks a guess. Two traps follow. If a hole is stored as 0 and nobody masks it, the network learns that windows are extremely near. And if it is masked, the network is never told that it is wrong there, and nor is the test score, which is computed on the same labelled pixels. A model can be hopeless on glass with an excellent score.</Prose>

<H2>{"5. Score a guess, and forgive a common factor"}</H2>
<Prose>Four pixels are enough to see what each score notices. The truth is <M>{"(2,2,4,8)"}</M> m and the guess <M>{"(2.2,1.8,4.8,6)"}</M> m.</Prose>
<ul><li><strong>Absolute relative error</strong> (AbsRel): the mean of <M>{"|\\hat Z-Z|/Z"}</M>. Here <M>{"(0.1+0.1+0.2+0.25)/4=0.1625"}</M>, so “off by 16% on average”.</li>
<li><strong>RMSE</strong>, in metres: <M>{"\\sqrt{(0.2^2+0.2^2+0.8^2+2^2)/4}=1.09"}</M> m. The one far pixel supplies 85% of the sum. RMSE mostly reports the far range.</li>
<li><strong>Accuracy within a factor</strong>, <M>{"\\delta_1"}</M>: the share of pixels where the larger of <M>{"\\hat Z/Z"}</M> and <M>{"Z/\\hat Z"}</M> is below 1.25. Here <M>{"8/6=1.33"}</M> fails, so <M>{"\\delta_1=0.75"}</M>. The thresholds <M>{"1.25^2"}</M> and <M>{"1.25^3"}</M> give <M>{"\\delta_2"}</M> and <M>{"\\delta_3"}</M>.</li></ul>
<Prose>AbsRel is lopsided. A guess of half the depth costs 0.5 and a guess of zero costs 1, which is the most that “too near” can ever cost. Twice the depth already costs 1, and “too far” has no limit. Compare models at the same maximum depth and the same averaging too: the mean over all pixels of all pictures differs from the mean of one score per picture.</Prose>
<Prose>Now halve every guess, as if a careful painter had used the wrong map scale. The shape is as good as before, yet all three scores collapse. If scale is ambiguous anyway, perhaps the training should not punish it so hard. Work with log errors, where a common factor is a common <em>shift</em>:</Prose>
<Equation label="Log error of one pixel">{"g_i=\\log\\hat Z_i-\\log Z_i."}</Equation>
<FourPixelsFigure />
<Prose>In the lower half every error is negative. One factor <M>{"s"}</M> on all guesses adds <M>{"\\log s"}</M> to every <M>{"g_i"}</M>. The best choice removes their mean <M>{"\\bar g"}</M>, because the mean is the number with the smallest squared distances. What stays is the spread around the mean, a variance:</Prose>
<Equation label="Scale-invariant loss">{"\\begin{aligned}\\min_s\\ \\frac1n\\sum_i(g_i+\\log s)^2&=\\frac1n\\sum_i(g_i-\\bar g)^2\\\\ &=\\frac1n\\sum_i g_i^2-\\bar g^{\\,2}.\\end{aligned}"}</Equation>
<Prose>This is the <strong>scale-invariant</strong> error of Eigen, Puhrsch and Fergus (2014). For training they subtract only part of the mean:</Prose>
<Equation label="Loss with lambda">{"L_{\\text{SI}}(\\lambda)=\\frac1n\\sum_i g_i^2-\\lambda\\,\\bar g^{\\,2},\\qquad 0\\le\\lambda\\le1."}</Equation>
<Prose>With <M>{"\\lambda=0"}</M> a wrong scale costs its full price; with <M>{"\\lambda=1"}</M> nothing at all. In between, the shape matters most and the scale still counts a little. They used 0.5; a later model, BTS, 0.85. The program checks both ends with our four pixels. For the exact truth cut in half, the loss is 0.48 at <M>{"\\lambda=0"}</M>, 0.24 at 0.5 and 0 at 1. (Its last two blocks belong to section 6.)</Prose>
<Program file="depth_scores.py" />
<Output file="depth_scores.py" />
<H3>{"The same loss as a statement about pairs (deeper)"}</H3>
<Prose>The variance can be written without a mean. Half the average squared difference over all ordered pairs gives the same number:</Prose>
<Equation label="Pairwise form">{"\\frac{1}{2n^2}\\sum_{i,j}(g_i-g_j)^2=\\frac1n\\sum_i g_i^2-\\bar g^{\\,2}."}</Equation>
<Prose>Expand the square: the two squared terms give <M>{"2n\\sum g_i^2"}</M>, the cross terms give <M>{"-2(\\sum g_i)^2"}</M>; divide by <M>{"2n^2"}</M>. And <M>{"g_i-g_j"}</M> is the log of <M>{"(\\hat Z_i/\\hat Z_j)\\,/\\,(Z_i/Z_j)"}</M>. So the loss asks, for every pair of pixels: is the <em>ratio</em> of their depths right? Its square root at <M>{"\\lambda=1"}</M> appears in result tables as SILog, often multiplied by 100.</Prose>
<Prose>The slope of the loss shows how it teaches. Up to the factor <M>{"2/n"}</M>, pixel <M>{"i"}</M> is pushed by <M>{"g_i-\\lambda\\bar g"}</M>. At <M>{"\\lambda=1"}</M> these pushes add up to zero: the network may move pixels against each other but never the whole picture.</Prose>

<H2>{"6. Relative depth, and a fair ruler"}</H2>
<Prose>Some models give up on metres altogether. They return <strong>relative depth</strong>, a map that is right up to numbers nobody knows, whereas <strong>metric depth</strong> is in metres. A common kind is right up to a scale <em>and</em> a shift in inverse depth. Call the raw output <M>{"o"}</M>; then there are two numbers with</Prose>
<Equation label="Relative output">{"\\frac1Z\\approx\\alpha\\,o+\\beta."}</Equation>
<Prose>Suppose our four pixels get <M>{"o=(6,6,3.5,2.25)"}</M>. That happens to be exactly <M>{"10/Z+1"}</M>, a perfect relative answer. Large means near.</Prose>
<RelativeFigure />
<Prose>To score such a map, first find <M>{"\\alpha"}</M> and <M>{"\\beta"}</M> by <a href={lesson('linear-logistic-regression', 'classical-ml')}>least squares</a> against the true <M>{"1/Z"}</M>. This is <strong>alignment</strong>. Here <M>{"\\alpha=0.1"}</M>, <M>{"\\beta=-0.1"}</M>, and the first pixel gives <M>{"1/(0.6-0.1)=2"}</M> m, as it should. Fit the same output straight to <M>{"Z"}</M> and a perfect map scores AbsRel 0.167. Turn it over, <M>{"1/o"}</M>, and allow one factor only: 0.132. The model did not change; the ruler did. So read what a model’s output means, and align in <em>that</em> space. Some models are relative in <M>{"Z"}</M> itself, and then <M>{"Z"}</M> is the right space.</Prose>
<Prose>The simplest alignment uses one number: multiply by the median true depth over the median guess. It can remove a factor but no shift. Which mistakes does each alignment forgive?</Prose>
<RulerLab />
<Prose>A factor is forgiven by both, a shift in <M>{"1/Z"}</M> only by the second. One misplaced car is not forgiven, and it even spoils the ruler: it moves the median, and every other guess with it.</Prose>
<Prose>The last mistake is the surprise. The order is completely backwards, and yet scale and shift bring AbsRel down to 0.31. The best <M>{"\\alpha"}</M> is <M>{"-0.98"}</M>, and a negative scale turns the map over: near and far are right again, and the score praises a map that was backwards. So <strong>look at the sign of <M>{"\\alpha"}</M></strong> before you believe an aligned score. If <M>{"\\alpha"}</M> may not be negative, the best the fit can do here is one depth for all five places, 5.7 m, and AbsRel is 0.53.</Prose>
<H3>{"What alignment gives away"}</H3>
<Prose>Alignment uses the answer. So a good aligned score may owe more to the ruler than to the model. Test it with a “model” that never looks at the photograph: a ramp, <M>{"o"}</M> equal to the row number, larger towards the bottom. We score it on the Motorcycle photograph from Camera Geometry, whose 343,274 measured pixels lie between 2.1 and 5.0 m.</Prose>
<Table caption="Rules that never look at the photograph, scored on Motorcycle" headings={['Rule', 'True depths it was given', 'AbsRel']} rows={[
  ['Row ramp, scale and shift', 'all 343,274', '0.141'],
  ['Row ramp, scale and shift', '10 random ones (median of 200 draws)', '0.151'],
  ['One number for all pixels', 'the median', '0.212'],
  ['Fixed ramp 1/(0.2 + row), one factor; row from 0 at the top to 1', 'the median', '0.320'],
]} />
<Prose>The ramp’s 0.141 comes after fitting its two numbers to every true depth. It is not a bad score, because floors are low in a picture and near. An aligned score therefore answers a narrow question: <em>is the shape right, once somebody supplies two true numbers?</em> When you report one, say how it was aligned, and print a rule like the ramp beside it with the same alignment. (Photograph and measurements: Scharstein and colleagues, 2014; full credit in section 9.)</Prose>
<FlowCheck prompt="A paper reports AbsRel 0.06 “after median scaling, per picture”. Your robot needs metres. What does the number promise you?"><Prose>Only that the ratios of depths inside one picture are good. Each picture was multiplied by its own correct factor, taken from the truth. The factor may jump from picture to picture, and your robot has nobody to supply it.</Prose></FlowCheck>

<H2>{"7. Metres need the focal length"}</H2>
<Prose>Now ask for metres. Section 1 warned that doubling <M>{"f"}</M> and stretching the world gives the same picture. Imagine training on photographs from two cameras:</Prose>
<Table caption="The same picture, taken by two cameras" headings={['Camera', 'Depth of the car', 'Label at f₀ = 90']} rows={[['f = 90 px', '10 m', '10 × 90/90 = 10 m'], ['f = 180 px', '20 m', '20 × 90/180 = 10 m']]} />
<Prose>If the network is not told <M>{"f"}</M>, it sees one input with two right answers and can only compromise, or hunt for the hints that section 1 mentioned. The repair is simple. Pick one imaginary camera with focal length <M>{"f_0"}</M>, the <strong>canonical</strong> camera. Before training, translate every label to it; after prediction, translate back:</Prose>
<Equation label="Canonical depth">{"Z_0=Z\\,\\frac{f_0}{f},\\qquad\\hat Z=\\hat Z_0\\,\\frac{f}{f_0}."}</Equation>
<Prose>Now equal pictures have equal labels. Metric3D uses this rule, and later models multiply by the focal length in some form as well. Note what it costs: you must know <M>{"f"}</M> in pixels <em>of the picture that enters the network</em>. Shrink a photograph to half its size and its <M>{"f"}</M> halves too. The rule also repairs one unknown only. If the camera hangs higher than those in the training data, or the cars are toys, metres stay wrong.</Prose>
<H3>{"Our own network, on roads we drew"}</H3>
<Prose>The program trains a small encoder-decoder on 1,600 drawn streets of 96 × 64 pixels, with the loss of section 5 and <M>{"\\lambda=0.5"}</M>. The sky and everything beyond 80 m have no label. Before reading any score, find the cheap rule. All our cameras are level and 1.5 m high, so the <em>row</em> of a pixel fixes the depth of empty road exactly. A rule that memorises the median depth of each row is perfect there without looking at the picture. So we score road pixels and box pixels apart; the boxes are the real test. Two simple rules stand beside the networks there:</Prose>
<ul><li>The <strong>box-row rule</strong> is told which pixels are boxes. It answers with the median training depth of box pixels in that row.</li>
<li>The <strong>contact row</strong> of section 2 is told which pixels are boxes, the focal length and the camera’s height. In each column it takes the lower edge of the lowest box pixel as the place where the box meets the road.</li></ul>
<Prose>The networks get none of this, only the picture. With canonical labels, <M>{"f"}</M> is used once more, to translate the answer back.</Prose>
<Table caption="Rules on box pixels: AbsRel in metres, no alignment, 200 test streets" headings={['Test f', 'Box-row rule fitted to labels at f = 90 / metric, 60 to 120 / canonical, 60 to 120', 'Contact row, right f', 'Contact row, f taken as 90']} rows={[
  ['60', '0.32 / 0.32 / 0.36', '0.04', '0.50'],
  ['90', '0.31 / 0.31 / 0.31', '0.03', '0.03'],
  ['120', '0.33 / 0.33 / 0.41', '0.08', '0.21'],
  ['180', '0.38 / 0.37 / 0.72', '0.30', '0.36'],
]} />
<Prose>At 180 the contact row does badly because the frame cuts off the foot of many boxes, so the lowest visible pixel is not the contact. Where the foot is in view, its error is 0.02.</Prose>
<Program file="train_depth.py" />
<Prose>Now the networks. All scores are again in metres, <em>without any alignment</em>, averaged inside each picture and then over the pictures. The three values are three training runs, with random seeds 1, 2 and 3. The number of steps was chosen on separate validation pictures with one run of the mixed cameras. Early trial networks had been scored on an older test set, so we drew a new one for these results.</Prose>
<Table limit={16} caption="The same 200 streets through four lenses: metres, no alignment; the first three runs each, 2,800 steps. The first four rows are the contact-row rule, which is told the boxes, f and the camera’s height" headings={['Trained on', 'Test f', 'Boxes, AbsRel', 'Boxes, median reading / truth', 'Road, median reading / truth']} rows={[
  ['contact-row rule', '60', '0.04', '1.00', '1.00'],
  ['contact-row rule', '90', '0.03', '1.01', '1.00'],
  ['contact-row rule', '120', '0.08', '1.02', '1.00'],
  ['contact-row rule', '180', '0.30', '1.33', '1.00'],
  ['f = 90 only', '60', '0.54, 0.51, 0.52', '1.48, 1.49, 1.50', '1.47, 1.49, 1.49'],
  ['f = 90 only', '90', '0.10, 0.05, 0.05', '1.00, 1.00, 1.00', '1.00, 1.00, 1.00'],
  ['f = 90 only', '120', '0.21, 0.21, 0.20', '0.82, 0.79, 0.79', '0.75, 0.75, 0.75'],
  ['f = 90 only', '180', '0.36, 0.36, 0.36', '0.70, 0.68, 0.67', '0.50, 0.50, 0.50'],
  ['60 to 120, metric labels', '60', '0.09, 0.09, 0.08', '1.03, 1.04, 1.03', '1.02, 1.02, 1.02'],
  ['60 to 120, metric labels', '90', '0.06, 0.06, 0.06', '1.01, 1.01, 1.01', '1.00, 1.00, 1.00'],
  ['60 to 120, metric labels', '120', '0.09, 0.09, 0.08', '0.97, 0.95, 0.96', '0.97, 0.98, 0.97'],
  ['60 to 120, metric labels', '180', '0.23, 0.25, 0.25', '0.81, 0.77, 0.78', '0.74, 0.72, 0.71'],
  ['60 to 120, canonical labels', '60', '0.08, 0.10, 0.07', '1.00, 1.00, 1.00', '1.00, 1.00, 1.00'],
  ['60 to 120, canonical labels', '90', '0.07, 0.08, 0.06', '1.00, 0.99, 1.00', '1.00, 1.00, 1.00'],
  ['60 to 120, canonical labels', '120', '0.08, 0.10, 0.08', '1.03, 1.03, 1.02', '1.00, 1.00, 1.00'],
  ['60 to 120, canonical labels', '180', '0.27, 0.29, 0.26', '1.23, 1.25, 1.20', '0.99, 0.99, 1.00'],
]} />
<Prose>At <M>{"f=90"}</M> the first network does look at the picture: its box error, 0.05 to 0.10, is at most a third of the box-row rule’s. Still, the contact row reaches 0.03. A known rule that is told where the boxes are, and how the camera hangs, beats every network here. What is a network still for? The rule needs somebody to mark the objects, a level camera of known height and a flat road, and it is silent about a lamp on a wall. A network needs only the picture, gives every pixel a depth, and can learn other cues if its training pictures ask for them. On a flat road with a fixed camera, use the rule.</Prose>
<Prose>Now look at the first network through other lenses. <em>On the road</em> it reads about <M>{"90/f"}</M> times the truth. That comes from the way we drew the roads: the row alone fixes their depth, so a memorised row makes exactly this mistake. Boxes follow less closely, with 1.48 to 1.50, 0.79 to 0.82 and 0.67 to 0.70 where <M>{"90/f"}</M> is 1.5, 0.75 and 0.5. In the twelve test streets whose guesses we saved, boxes at least 8 m away do read half the truth at <M>{"f=180"}</M>, and nearer ones about three quarters. Half of a distance below 8 m would be less than 4 m, and no box in training stood that near.</Prose>
<RoadResultsFigure />
<Prose>Look at the sky as well, which is black in the true depth. It had no label in training, so nothing corrected the network there, and it paints much of the sky as near.</Prose>
<Prose>The other two networks saw focal lengths from 60 to 120 px, one with plain metric labels and one with canonical ones. Nobody trained at 180.</Prose>
<ul><li>Canonical labels keep the <em>road</em> right at 180. That proves less than it seems: multiplying the blind row rule by <M>{"f/f_0"}</M> repairs it just as well, since our cameras all hang at one height.</li>
<li>For <em>boxes</em> at 180 the two kinds of labels look alike in the table, near 0.25. That average hides two opposite results, shown below.</li>
<li>Between 60 and 120 the network with plain metric labels copes too, although it is never told <M>{"f"}</M>. Our drawings probably give the lens away: the road’s pattern has a fixed size in metres, and the boxes have usual sizes. So this experiment does not show that a network <em>needs</em> canonical labels, nor that mixing cameras is harmless with real photographs.</li></ul>
<Prose>How near did the boxes stand in training? In canonical metres, the nearest one stood at 3.08 m. Twice the focal length halves the canonical depth, so at 180 everything nearer than 6.15 m looks nearer than any box in that training. That is 46% of the box pixels. Score the two groups apart:</Prose>
<Table caption="Boxes at f = 180, never trained: AbsRel in metres, no alignment; seeds 1, 2, 3" headings={['60 to 120 px, trained with', 'All boxes, first run', 'All boxes, second run', 'Second run, 6.15 m and beyond', 'Second run, nearer']} rows={[
  ['metric labels', '0.23, 0.25, 0.25', '0.25, 0.26, 0.25', '0.29, 0.32, 0.30', '0.20, 0.18, 0.19'],
  ['canonical labels', '0.27, 0.29, 0.26', '0.25, 0.27, 0.27', '0.12, 0.13, 0.13', '0.64, 0.64, 0.66'],
]} />
<Prose>Inside the range of canonical depths seen in training, canonical labels do repair boxes: 0.12 to 0.13 against 0.29 to 0.32. Nearer than that they fail, and do worse than plain labels, because the network answers too far, about 1.5 times the truth. Why? This split cannot say. Every box in the nearer group also has its foot below the picture, so the new nearness and the missing foot come together. Nor does the error jump at the line. For near boxes the network’s typical answer stays at about 3.7 canonical metres, even at <M>{"f=120"}</M>, so the error grows gradually as boxes come nearer.</Prose>
<Prose>The second run was made after we had seen the first, because the first had not kept its guesses for all streets. Settings and seeds are the same, and a graphics card does not repeat a training exactly. The dividing line was fixed beforehand from the training labels. The output is the second run with canonical labels, seed 1.</Prose>
<Output file="train_depth.py" />
<H3>{"Do our networks follow the row?"}</H3>
<Prose>Section 2 asked which cue a network uses. Turn the camera 3° down or up at <M>{"f=90"}</M>. All contact rows move by about five pixels, and so does the horizon, in plain view. If a network goes by the row, we can compute its mistake in advance. One that went by size alone, or by the distance from the horizon, would stay at 1.00. We take box pixels 5 to 12 m away.</Prose>
<Table caption="Median reading / truth on boxes 5 to 12 m away; the first three runs of each network" headings={['Method', 'Camera 3° down', 'Camera 3° up']} rows={[
  ['What the row alone predicts', '1.30', '0.81'],
  ['Trained level, f = 90', '1.14, 1.22, 1.20', '0.84, 0.83, 0.81'],
  ['Trained level, 60 to 120, canonical labels', '1.21, 1.21, 1.24', '0.80, 0.79, 0.80'],
  ['Trained level, 60 to 120, metric labels', '0.88, 0.99, 0.84', '1.18, 1.04, 1.11'],
  ['Trained at f = 90 with tilts up to 3°', '1.01, 1.01, 1.02', '0.97, 0.99, 0.97'],
]} />
<Prose>Two of the networks trained level make the predicted mistake: about half of it or more when the camera looks down, and nearly all of it when it looks up. So they use the height in the picture, though this test cannot say whether they look for the contact itself. No training picture had a tilted camera, so the row had always been a safe guide. The network with metric labels from many lenses errs the <em>other</em> way. It has learned something else, and we did not study what. The one that saw tilts stays within 3%.</Prose>
<Prose>These are small networks on drawn roads, but the advice travels. A network can learn any shortcut that its training pictures allow, and you cannot guess which from its score. Test for it, and vary in training what will vary in use.</Prose>
<FlowCheck prompt={<>A metric network was trained at <M>{"f=700"}</M> px. You feed it photographs from a camera with <M>{"f=1050"}</M> px, uncorrected. Suppose it behaves like ours did on the road and on far boxes, and that its training had cars from 5 to 80 m. What does it say about a car at 30 m, and how do you correct it?</>}><Prose>About <M>{"30\\times700/1050=20"}</M> m, which is still a distance it knows from training. A car at 6 m would have to read 4 m, and there the rule may fail. Multiply its answers by <M>{"1050/700=1.5"}</M>, or shrink the photographs to two thirds before the network, which makes their focal length 700. A test on a few measured distances must confirm it.</Prose></FlowCheck>

<H2>{"8. Lift the map to points"}</H2>
<Prose>A depth map becomes a 3D shape when every pixel is pushed out along its ray, as in <a href={camera('#3-from-the-image-plane-to-a-pixel-and-back-to-a-ray')}>Camera Geometry</a>:</Prose>
<Equation label="Lifting a pixel">{"X=\\frac{u-c_x}{f}Z,\\qquad Y=\\frac{v-c_y}{f}Z."}</Equation>
<Prose>Scores hide what this step reveals. Take a room corner, two straight walls at a right angle, 5 m ahead, seen from above. Make one error at a time. Which errors change the shape of the room?</Prose>
<LiftLab />
<ul><li><strong>A factor on depth</strong> gives a perfect model of the room at the wrong size.</li>
<li><strong>A wrong focal length</strong> squeezes the room sideways. The walls stay straight but the angle is wrong.</li>
<li><strong>Metres added to <M>{"Z"}</M></strong> bend straight walls.</li>
<li><strong>A number added to <M>{"1/Z"}</M></strong>, the unknown <M>{"\\beta"}</M> of a relative map, keeps every wall flat and turns it.</li></ul>
<Prose>So a relative map is not a 3D shape until its shift is known. It can sort objects by distance, or blur a background, but any angle or length measured in it is arbitrary. The last two facts have short proofs. A flat wall satisfies <M>{"aX+bY+cZ=1"}</M>. Divide by <M>{"Z"}</M>: <M>{"1/Z"}</M> is a linear function of the pixel position. Add a constant and it is still linear, so still a flat wall, only a different one. Do the same with <M>{"Z+1"}</M> and the straight-line rule is lost.</Prose>
<H3>{"Soft edges become ghosts"}</H3>
<Prose>Networks and resizing both like to average. At the border between a near box and a far wall, the average of 2 m and 4 m is 3 m, where there is nothing.</Prose>
<EdgeFigure />
<Program file="lift_points.py" />
<Output file="lift_points.py" />
<Prose>The second block blurs the measured Motorcycle depth over 5 × 5 pixels. AbsRel is 0.005, a score any model would be proud of. Still, 8,255 lifted points hang more than 10 cm from every measured surface near them. A robot that plans its path around points will dodge ghosts. Resize depth maps by taking the nearest value rather than an average, drop points beside large jumps, and look at the lifted points, not only at the coloured map.</Prose>

<H2>{"9. Learn from the next picture, and from everything"}</H2>
<Prose>Labels are costly, but video is everywhere. Can a second picture replace the label? Yes, by turning depth into a prediction about pixels.</Prose>
<WarpFigure />
<ol><li><strong>Guess and lift.</strong> For pixel <M>{"p"}</M> of picture 1, take the guessed depth and lift it to a point.</li>
<li><strong>Move.</strong> Write the point in camera 2’s frame with the rigid motion <M>{"T_{21}"}</M>, read “from 1 to 2”.</li>
<li><strong>Project.</strong> Find the pixel of picture 2 where that point should appear.</li>
<li><strong>Compare.</strong> Read the colour there and compare it with the colour of <M>{"p"}</M>.</li></ol>
<Equation label="Where to look in picture 2">{"\\tilde p_2\\ \\propto\\ K\\,T_{21}\\,\\hat Z\\,K^{-1}\\tilde p."}</Equation>
<Prose>If the depth is right, the colours agree. If not, the difference tells which way to move, because reading between pixels is a smooth operation that gradients can pass through. This is the <strong>photometric loss</strong>. The network still sees one picture when it guesses; the second is needed only to mark the guess. Reading one picture at computed places is called warping, and <a href={vision('optical-flow-video-understanding')}>Optical Flow</a> uses it as well.</Prose>
<Prose>One colour is a weak witness, so the comparison usually mixes the plain difference with SSIM, a similarity of small windows by brightness, contrast and pattern. A common mixture is <M>{"0.85\\,(1-\\text{SSIM})/2+0.15\\,|I_1-I_2|"}</M>. A small extra term asks neighbouring depths to agree wherever the picture itself is even.</Prose>
<H3>{"Who knows the motion, and who knows the metre?"}</H3>
<Prose>With a stereo pair the motion is known: it is the calibrated baseline. With ordinary video it is not. A second network can guess the camera’s motion from the same picture error; <a href={vision('visual-slam-visual-odometry')}>Visual SLAM & Visual Odometry</a> finds it from matched points instead. With one ordinary camera, neither can tell you metres. Multiply every depth and the camera’s shift <M>{"t"}</M> by any number <M>{"k"}</M>:</Prose>
<Equation label="Why video alone has no metre">{"k\\hat Z\\,RK^{-1}\\tilde p+k\\,t=k\\,(\\hat Z\\,RK^{-1}\\tilde p+t)."}</Equation>
<Prose>The point is <M>{"k"}</M> times as far along the same ray, so it lands on the same pixel, and the loss cannot notice. A known length must come from outside: a stereo baseline, a wheel sensor, a measured speed. Without it, results from video training are scored after median scaling, with all that section 6 said about that.</Prose>
<H3>{"Our network without depth labels"}</H3>
<Prose>Take the network of section 7 and remove every depth label from its training. Instead it gets a second picture of each street, taken either 0.5 m to the right or 1 m further forward. The motion is <em>given</em> to it, and so is <M>{"f"}</M>. That is easier than learning from ordinary video, and it is the only reason why its answers come out in metres. The rules of section 7 stand beside it again, and the output shows their scores on these streets.</Prose>
<Program file="learn_from_views.py" />
<Prose><Id>python learn_from_views.py --rules</Id> prints:</Prose>
<Output file="learn_from_views.py" />
<Table caption="AbsRel on 200 test streets, in metres without any alignment; 2,000 steps. Each pair is boxes / road. The first two rows are rules, which learn nothing from pictures" headings={['Trained with', 'Seed', 'First run', 'Run with the longer report', 'Its road error: place in picture 2 / outside']} rows={[
  ['contact-row rule', 'none', '0.03 / 0.00', 'the same', 'no second picture'],
  ['box-row rule', 'none', '0.31 / 0.36', 'the same', 'no second picture'],
  ['0.5 m to the right', '1', '0.13 / 0.22', '0.12 / 0.18', '0.15 / 0.55'],
  ['0.5 m to the right', '2', '0.12 / 0.22', '0.12 / 0.13', '0.12 / 0.25'],
  ['0.5 m to the right', '3', 'not made', '0.14 / 0.31', '0.17 / 1.96'],
  ['1 m forward', '1', '0.16 / 1.79', '0.16 / 0.23', '0.17 / 0.32'],
  ['1 m forward', '2', '0.20 / 1.83', '0.21 / 2.02', '0.19 / 5.56'],
  ['1 m forward', '3', 'not made', '0.16 / 1.77', '0.17 / 4.86'],
  ['depth labels', '1', '0.07 / 0.01', '0.06 / 0.01', 'no second picture'],
  ['depth labels', '2', '0.08 / 0.02', '0.06 / 0.01', 'no second picture'],
  ['depth labels', '3', 'not made', '0.07 / 0.01', 'no second picture'],
]} />
<Prose>Why two runs? The first results of seeds 1 and 2 showed a huge road error in the forward case. We wanted to know where it lies, but had not saved the networks. So <em>after seeing those results</em> we trained seeds 1 and 2 of all three kinds again, with the same settings and a report that splits the road; seed 3 was trained once, with that report. A graphics card does not repeat a training exactly, so the numbers differ.</Prose>
<Prose>On boxes, every run without depth labels, first or second, stays well below the box-row rule: 0.12 to 0.21 against 0.31. So the network does read depth from the picture, and on drawn streets with a known motion a second picture can stand in for depth labels to this degree. The contact row, which is told the boxes, <M>{"f"}</M> and the camera’s height, reaches 0.03 and beats them all, the networks with labels included. The step to the right had the lower box error in every pair of runs. Three seeds on one kind of street do not make that a general ranking.</Prose>
<Prose>The last column shows what the loss cannot do. For some road pixels near the edge of the picture, the place falls outside picture 2: for 7% of them after the step to the right, and for 34% after moving forward. There is nothing to compare there, only the weak wish for smoothness, so the network may say almost anything. It did: in the forward case with seed 1, the road error was 1.79 in one run and 0.23 in the other.</Prose>
<H3>{"What the pictures believe"}</H3>
<Prose>The loss trusts three assumptions: nothing moved but the camera, both cameras see the place, and it looks the same from both. A car that drives ahead of us breaks the first.</Prose>
<MovingFigure />
<Prose>A parked car whose edge appears where these two rays pass would have to stand where they meet. If the camera moves <M>{"m_{\\text{cam}}"}</M> metres forward per picture and the car <M>{"m_{\\text{obj}}"}</M>, a car at depth <M>{"Z"}</M> in the first picture looks like a parked one at</Prose>
<Equation label="Depth of a moving object">{"Z'=Z\\,\\frac{m_{\\text{cam}}}{m_{\\text{cam}}-m_{\\text{obj}}}."}</Equation>
<Prose>The drawing has <M>{"4\\times1/(1-0.5)=8"}</M> m. In the lab the car is 20 m ahead and the camera drives 1 m per picture. The curve shows the picture error for every depth the network might guess. What does it believe?</Prose>
<FrameLab />
<Prose>With the car at our own speed the error is lowest at infinity: the car never grows, just like the horizon. Networks trained on traffic video with this loss alone can show such cars as holes of infinite depth. On the plain surface nothing decides. Real training patches both: Monodepth2 ignores pixels that hardly change between frames, and compares with two neighbouring frames but keeps only the better match, for places that one of them cannot see. Such masks remove bad teaching; they do not supply the right depth.</Prose>
<Prose>Now a real pair. Suppose the network could choose, for each pixel of the Motorcycle photograph, the shift with the lowest picture error. How often would that be right?</Prose>
<RealPairFigure />
<PairCredit />
<Program file="next_frame.py" />
<Output file="next_frame.py" />
<Prose>Among pixels that both cameras see, 17% go wrong, and 41% in their least textured tenth. Of the pixels hidden from the right camera, 95% do. For 16% of the visible pixels a wrong depth fits <em>better</em> than the measured one, so no amount of training on this loss alone would fix them. A network does better than this pixel-by-pixel choice because it must be consistent: it has one set of weights for all pictures, and the smoothness term helps.</Prose>
<H3>{"Mix everything"}</H3>
<Prose>Each source of depth sees a different part of the world, so current models train on many. The labels do not fit together: laser metres, stereo with unknown baseline, films made for 3D glasses with unknown scale and shift. MiDaS (2019) made them compatible with the tools you have: predict inverse depth, align each picture’s guess and label by scale and shift inside the loss, and compare what is left. To judge the result, it was tested on data sets it had never trained on.</Prose>
<Prose>A second step answers the holes of section 4. Train a teacher on rendered scenes, whose labels are sharp and complete, let it label tens of millions of real photographs, and train the final model on those. For metres, add a focal length as in section 7. The table lists examples as of 23 December 2026, each from its own paper or repository. We ran none of them, their tests differ, and the order is by date, not quality.</Prose>
<Table caption="Examples of current depth models, as their authors describe them" headings={['Model', 'What comes out', 'Worth knowing']} rows={[
  [<>Metric3D v2, March 2024</>, 'metres, given f', 'canonical camera; over 16 million pictures from 16 public data sets'],
  [<>Depth Anything V2, June 2024</>, 'inverse depth up to scale and shift; separate metric versions', 'teacher trained on 595,000 rendered pictures, students on about 62 million real ones that it labelled'],
  [<>Depth Pro, October 2024</>, 'metres; can estimate f itself', 'names see-through surfaces and scattering, such as fog, as limits'],
  [<>MoGe-2, July 2025</>, '3D points up to scale and shift, plus one metric scale', 'predicts points, not only depth'],
  [<>Depth Anything 3, November 2025</>, 'depth and rays from one or more pictures', 'its metric model needs f: metres = f × output / 300. Its one-picture teacher is relative in Z, not in 1/Z. Licences differ: base, small, metric and single-picture models Apache 2.0; large and giant multi-picture models non-commercial'],
  [<>MetricAnything, January 2026</>, 'metres', 'about 20 million pairs from over 10,000 cameras'],
  [<>Depth Pro 2, November 2026</>, 'inverse depth divided by f', 'f read from the photo file or estimated by a separate network'],
]} />
<Prose>Two versions of one family are relative in different spaces, so section 6 is not a detail. Here is how a call looks. This file was <strong>not run</strong>: the weights are not on the computer that made this page, so there is no output to show. We checked only that the library has these functions (Transformers 5.5.4). The model named there returns inverse depth up to scale and shift, so the code aligns in <M>{"1/Z"}</M> with places you measure yourself.</Prose>
<Program file="use_a_depth_model.py" />

<H2>{"10. A 3D box from one picture"}</H2>
<Prose>A depth map is not yet an object. A driver wants to know: there is a car, 12 m ahead, 4 m long, driving away. On a road seven numbers are enough: the centre <M>{"(X,Y,Z)"}</M>, width, height and length, and the angle <M>{"\\theta"}</M> around the vertical.</Prose>
<BoxFigure />
<Prose>We take the 2D box as given. A detector supplies it; <a href={vision('object-detection-yolo-detr-rt-detr')}>Object Detection</a> explains how. It is stored as <M>{"[x_1,y_1,x_2,y_2]"}</M> in <a href={vision('digital-images-sampling-color-geometric-transforms')}>edge coordinates</a>, while <M>{"K"}</M> works with pixel centres, so <M>{"v=y-0.5"}</M>. Take our camera, <M>{"f=800"}</M>, <M>{"c=(319.5,239.5)"}</M>, 1.5 m above a flat road, and a car straight ahead with 2D box <M>{"[248,\\,245.7,\\,392,\\,360]"}</M>.</Prose>
<ol><li><strong>Contact row.</strong> <M>{"v=359.5"}</M>, which is 120 rows below the horizon: <M>{"800\\times1.5/120=10"}</M> m.</li>
<li><strong>Size.</strong> The box is 114.3 rows high. If cars are 1.4 m high, <M>{"800\\times1.4/114.3=9.8"}</M> m; assume 1.5 m and it is 10.5 m.</li>
<li><strong>Centre.</strong> Both routes found the <em>near face</em>. The car is 4 m long and points away from us, so its centre is at 12 m. A box drawn around “10 m” would be half a car too near.</li></ol>
<Prose>The size route is not quite exact even with the right height, because the top edge of the 2D box belongs to the <em>far</em> end of the car’s roof, which lies below the camera and so rises towards the horizon. And the middle of the 2D box is not the middle of the car, as the two marks in the drawing show. A detector that needs the 3D centre must predict that point separately.</Prose>
<Prose>The contact row also needs care. The lowest edge of the 2D box belongs to the nearest <em>corner</em>. Turn the car, and that corner moves: the program finds 10.12 m for a car turned by 35°, while its centre is still at 12 m.</Prose>
<H3>{"The angle you see is not the angle it has"}</H3>
<Prose>Both cars in the lower drawing drive straight away, so both have the same <M>{"\\theta"}</M>. Yet we see the right side of one and the left side of the other. A network that looks at a cut-out of the car can only judge how the car is turned <em>relative to the line of sight</em>, the observation angle:</Prose>
<Equation label="Observation angle">{"\\theta_{\\text{obs}}=\\theta-\\theta_{\\text{ray}},\\qquad\\theta_{\\text{ray}}=\\operatorname{atan2}(X,Z)."}</Equation>
<Prose>We use the convention of the KITTI data: <M>{"\\theta=0"}</M> faces the camera’s right, and <M>{"-90^\\circ"}</M> drives away. (KITTI’s files call the observation angle “alpha”.) A car that drives away exactly along the line of sight has <M>{"\\theta_{\\text{obs}}=-90^\\circ"}</M> wherever it stands. One that keeps <M>{"\\theta=-90^\\circ"}</M> at 6 m to the right and 12 m ahead has <M>{"-90^\\circ-26.6^\\circ=-116.6^\\circ"}</M>. Predict <M>{"\\theta_{\\text{obs}}"}</M> from the cut-out, then add the ray’s angle.</Prose>
<H3>{"How far can the shortcut be trusted?"}</H3>
<Prose>The contact row is quick and in metres, and it leans on three facts: the camera’s height, a level camera and a flat road. When a car brakes, its nose dips and the camera tilts with it. From a level camera, the ray to a contact point sinks by the angle <M>{"\\arctan(h_c/Z)"}</M>. If the camera looks down by an angle <M>{"\\tau"}</M> (tau) and nobody knows, the point appears that much higher, and the formula reads</Prose>
<Equation label="Reading of a tilted camera">{"Z_{\\text{read}}=\\frac{h_c}{\\tan\\bigl(\\arctan(h_c/Z)-\\tau\\bigr)}."}</Equation>
<Prose>Looking down reads too far. Looking up is a negative <M>{"\\tau"}</M> and reads too near. In the lab nobody notices the tilt.</Prose>
<RoadLab />
<Prose>Half a degree is harmless at 10 m, where the reading stays between 9.4 and 10.6. At 40 m it gives anything from 32 to 52 m. Far away a few rows decide everything, so real systems keep measuring the horizon, or the road itself, as they drive. A hill does the same damage: the formula finds where the ray would hit the <em>flat</em> road.</Prose>
<Program file="boxes_on_ground.py" />
<Output file="boxes_on_ground.py" />
<H3>{"Scoring a 3D box"}</H3>
<Prose><a href={vision('object-detection-yolo-detr-rt-detr')}>Intersection over union</a> (IoU) scores two flat boxes by the area they share, divided by the area they cover together. For 3D boxes, use volumes: multiply the shared lengths in the three directions, and divide by the volume that both boxes cover together. If two equal car boxes, 4 m long, differ only by 1 m along their length, then width and height cancel. They share 3 m of the 5 m that they cover, so the 3D IoU is 0.6. At 2 m it is 0.33. So a depth error of 1 m at 30 m, which is AbsRel 0.03 and an excellent depth score, already misses the common threshold of 0.7 for cars. This is why depth dominates the errors of one-picture 3D detectors, and why the Omni3D benchmark scores them at looser thresholds, from 0.05 to 0.50.</Prose>
<Prose>Learned detectors predict these same seven numbers from the picture, usually together with a depth for the centre. One classic addition is a consistency check: the projected 3D box must fit tightly inside the 2D box, which gives four equations for the position once size and angle are known (Mousavian and colleagues, 2017). Omni3D trains across cameras with a “virtual depth”, the idea of section 7 with the picture’s height included.</Prose>

<H2>{"11. Before you trust a depth map"}</H2>
<Prose>A sharp, colourful map looks like a measurement. These are the places where it most often is not.</Prose>
<Table caption="Where one-picture depth fails, and what to do" headings={['Case', 'What goes wrong', 'What to do']} rows={[
  ['Edges', 'averaged depth, ghost points between surfaces', 'score pixels near edges apart; drop points beside jumps'],
  ['Glass and mirrors', 'two depths are true, the pane and what is behind or reflected; sensors skip them or measure the wrong one', 'decide which depth your task needs and test it on purpose'],
  ['Sky', 'no finite depth and no label; the network still prints a number', 'mask it, or work in 1/Z, where the sky is 0'],
  ['Pictures of scenes', 'a poster of a street gets the depth of a street', 'use a second view or a sensor when it matters'],
  ['Another camera', 'metres scale with f; a resize changes f, and so does a crop that is enlarged again', 'pass the f of the picture that enters the network'],
  ['Another height or tilt', 'a learned ground rule reads the wrong row', 'test with the camera mounted as it will be used'],
  ['Unusual size or place', 'toys, giants, new objects', 'look for training pictures like yours'],
]} />
<Prose>Glass can be measured. Zama Ramirez and colleagues (Booster, 2022) painted transparent and mirroring objects for a moment to get true depth, then tested two-camera matchers on the unpainted scenes. At quarter size, RAFT-Stereo, a leading matcher then, had 8% bad pixels on ordinary surfaces and 60% on the most transparent and mirror-like class. Nobody sees this in a benchmark whose sensor left those pixels empty.</Prose>
<Prose>So test a model on your own ground, in this order:</Prose>
<ol><li>Find out what the output means: <M>{"Z"}</M> or <M>{"1/Z"}</M>, metres or relative, and for which <M>{"f"}</M>.</li>
<li>Print a rule that never looks at the picture beside every score, with the same alignment.</li>
<li>Split the score: near and far, edges, glass, the objects you care about.</li>
<li>Lift the map and look at the points from the side.</li>
<li>Measure one distance with a tape. The ramp of section 6 scored 0.141 without seeing the photograph, but only because it was handed the answers. Ask it how far away the motorcycle stands, and it has nothing to say.</li></ol>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Two models, two robots — core"}</H3>
<Prose>Five pixels have true depths <M>{"(1,\\,1.25,\\,2,\\,2.5,\\,5)"}</M> m. Model A says <M>{"(1.2,\\,1.5,\\,2.4,\\,3,\\,6)"}</M>, model B <M>{"(1,\\,1.3,\\,2.3,\\,2.4,\\,4)"}</M>. (a) Compute AbsRel and <M>{"\\delta_1"}</M> for both. (b) Compute AbsRel again after median scaling. (c) One robot can measure a single distance with a laser spot in every picture; a drone cannot. Which model for which?</Prose>
<details><summary>Hint</summary><Prose>Divide each guess by its truth first. What do A’s five ratios have in common?</Prose></details>
<details><summary>Solution</summary><Prose>(a) A is 1.2 times the truth everywhere: AbsRel 0.20, all ratios below 1.25, so <M>{"\\delta_1=1"}</M>. B: <M>{"(0+0.04+0.15+0.04+0.2)/5=0.086"}</M>. Its last ratio is <M>{"5/4=1.25"}</M>, not below 1.25, so <M>{"\\delta_1=0.8"}</M>. The two scores disagree about which is better. (b) A becomes 0. For B the factor is <M>{"2/2.3=0.87"}</M>, and AbsRel <em>rises</em> to 0.139: the median pixel was the unlucky one. (c) The robot takes A: one measured distance fixes its factor. The drone takes B, whose metres are closer as they come.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. The app that shrinks its pictures — core"}</H3>
<Prose>A phone has <M>{"f=1500"}</M> px at full size. An app shrinks each photograph to a third of its width and height before a network with canonical depth, then converts with <M>{"\\hat Z=\\hat Z_0f/f_0"}</M> and lifts the points. It uses the small picture’s own centre, but 1500 for <M>{"f"}</M> in both steps. The network itself is perfect. A door 0.9 m wide stands 3 m away, facing the camera. (a) Which depth and width does the app report? (b) What happens to the right angle of a room corner whose two walls run at 45° to the camera’s axis? (c) What is the smallest repair?</Prose>
<details><summary>Hint</summary><Prose>What is the focal length of the small picture? Follow it through both formulas.</Prose></details>
<details><summary>Solution</summary><Prose>(a) The small picture has <M>{"f=500"}</M>. The conversion multiplies by 1500 instead of 500, so depth is 9 m. Lifting divides by 1500 instead of 500 but multiplies by three times the depth; the two errors cancel, and the width is 0.9 m. A check that measures only the door’s width would miss the bug. (b) The world is stretched along the viewing direction by 3. Each wall now makes the angle <M>{"\\arctan(1/3)=18.4^\\circ"}</M> with the axis, so the corner measures 37°. (c) Give both steps the focal length of the picture that enters the network, 500.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Everything is a quarter too far — core"}</H3>
<Prose>A delivery robot reads distances from contact rows with <M>{"f=750"}</M> px and <M>{"h_c=1.2"}</M> m. After its camera was replaced, a kerb at 4 m reads 5 m and a kerb at 12 m reads 15 m. (a) Could a tilted camera explain both? (b) Which two causes remain, and which value would each imply? (c) Name one more test that decides between them.</Prose>
<details><summary>Hint</summary><Prose>Find the tilt that explains the first reading. What would it do at 12 m?</Prose></details>
<details><summary>Solution</summary><Prose>(a) No. To turn 4 m into 5 m the camera would have to look down by <M>{"\\arctan(0.3)-\\arctan(0.24)=3.2^\\circ"}</M>, and then 12 m would read 27 m. A tilt error grows with distance; this one is a constant factor of 1.25. (b) The formula contains <M>{"f\\,h_c"}</M>, so either <M>{"f"}</M> is really <M>{"750/1.25=600"}</M> px, or the camera now hangs at <M>{"1.2/1.25=0.96"}</M> m. (c) Use a cue with <M>{"f"}</M> but without <M>{"h_c"}</M>: photograph a sign of known height at a known distance. If its size gives 1.25 times the distance too, <M>{"f"}</M> is wrong; if it reads correctly, the height is. Measuring the height with a tape works as well.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. What the loss will teach — core"}</H3>
<Prose>A network learns from a camera that moves 0.8 m forward per picture, with the photometric loss and no masks. For (a) and (b), which depth will the loss reward? (a) A cyclist 12 m ahead who rides the same way, 0.5 m per picture. (b) A runner 12 m ahead who comes towards the camera, 0.2 m per picture. (c) In another clip the camera stands still and only turns. The pictures are sharp and textured, nothing moves, and the turn is known. Why does the loss still teach no depth? Answer with <M>{"t"}</M>. (d) A second network guesses <M>{"t"}</M> twice too long throughout training. What happens to depth, and to the loss?</Prose>
<details><summary>Hint</summary><Prose>For (c), write the point in camera 2’s frame and set the shift to zero.</Prose></details>
<details><summary>Solution</summary><Prose>(a) <M>{"12\\times0.8/(0.8-0.5)=32"}</M> m. (b) The runner’s motion counts as negative: <M>{"12\\times0.8/(0.8+0.2)=9.6"}</M> m. (c) With <M>{"t=0"}</M> the point in camera 2 is <M>{"\\hat Z\\,RK^{-1}\\tilde p"}</M>. Depth is only a factor in front, and it cancels when we project. Every guess reads the same pixel, so the error has no slope. (d) Depth comes out twice too large everywhere and the loss is as low as before.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Place the van — core"}</H3>
<Prose>A level camera with <M>{"f=1000"}</M> px, <M>{"c=(639.5,359.5)"}</M> hangs 1.6 m above a flat road. A van that drives straight away (<M>{"\\theta=-90^\\circ"}</M>) has the 2D box <M>{"[697.1,\\,322.5,\\,840,\\,460]"}</M>. Assume it is 2 m wide and 5 m long. (a) How far are its near face and its centre? (b) Find the sideways position <M>{"X"}</M> of its centre from the box’s right edge. (c) The tilt is known to ±0.3°. Give the range for the near face. (d) In truth the road rises, and the van stands 0.4 m above the level under the camera. How far away is it? (e) Back on the flat road, which observation angle should a network see?</Prose>
<details><summary>Hint</summary><Prose>The right edge of the box belongs to the near right corner. For (d), how far does the ray sink per metre?</Prose></details>
<details><summary>Solution</summary><Prose>(a) <M>{"v=459.5"}</M>, 100 rows below the horizon: <M>{"1000\\times1.6/100=16"}</M> m; the centre is at 18.5 m. (b) <M>{"(840-640)/1000\\times16=3.2"}</M> m is the right side, so <M>{"X=2.2"}</M> m. The middle of the 2D box would mislead, since its left edge comes from the far corner. (c) The ray sinks at <M>{"\\arctan(0.1)=5.71^\\circ"}</M>. With 6.01° and 5.41° the distances are 15.2 and 16.9 m. (d) The ray sinks 0.1 m per metre and must sink only 1.2 m: 12 m, a quarter nearer than we thought. The rising road is worse than the tilt. (e) <M>{"\\theta_{\\text{ray}}=\\operatorname{atan2}(2.2,18.5)=6.8^\\circ"}</M>, so <M>{"-96.8^\\circ"}</M>.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. The best single factor — deeper"}</H3>
<Prose>Median scaling made model B of practice 1 worse. Which factor <M>{"s"}</M> gives the lowest possible AbsRel? (a) Write AbsRel of <M>{"s\\hat Z"}</M> as a weighted sum of distances <M>{"|s-r_i|"}</M>. What are <M>{"r_i"}</M> and the weights? (b) Which kind of middle value minimises such a sum? (c) Compute it for model B.</Prose>
<details><summary>Hint</summary><Prose>Take <M>{"\\hat Z_i/Z_i"}</M> out of each absolute value. The sum is made of straight pieces; where can its slope change sign?</Prose></details>
<details><summary>Solution</summary><Prose>(a) <M>{"|s\\hat Z_i-Z_i|/Z_i=w_i\\,|s-r_i|"}</M> with <M>{"r_i=Z_i/\\hat Z_i"}</M> and <M>{"w_i=\\hat Z_i/Z_i"}</M>. (b) The slope is the total weight of the <M>{"r_i"}</M> below <M>{"s"}</M> minus that above. It changes sign at the <em>weighted median</em>. (c) Sorted, <M>{"r=(0.870,\\,0.962,\\,1,\\,1.042,\\,1.25)"}</M> with weights <M>{"(1.15,\\,1.04,\\,1,\\,0.96,\\,0.8)"}</M>, total 4.95. Half is 2.475, and the running sum 1.15, 2.19, 3.19 passes it at <M>{"r=1"}</M>. So <M>{"s=1"}</M>: B cannot be improved by any factor, and 0.086 stands. Two papers that both write “scaled” may have used different rules.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. A ruler that ignores glass — deeper, code"}</H3>
<Prose>A relative model gives <M>{"o=4/Z+0.6"}</M> plus a little noise for 2,000 pixels between 1.5 and 12 m. The depth sensor looked through a window at 15% of them and reports 6 m too much there. (a) Which way will a least-squares fit in <M>{"1/Z"}</M> be pulled? (b) Write an alignment that survives, without being told which pixels are bad. (c) How can you tell, without the truth, that the simple fit was spoiled?</Prose>
<details><summary>Hint</summary><Prose>Fit, look at the pixels that fit worst, and fit again without them. Which start is safe if the first fit is already spoiled?</Prose></details>
<details><summary>Solution</summary><Program file="robust_fit.py" /><Output file="robust_fit.py" /><Prose>(a) The bad labels have too small a <M>{"1/Z"}</M>, most of all for near pixels, where 6 m extra changes <M>{"1/Z"}</M> most. That lowers the right end of the line, so <M>{"\\alpha"}</M> comes out too small. (b) Dropping the worst fifth and fitting again reaches the same error as a fit with only the good labels. It starts from medians, which 15% of bad values cannot drag far. (c) Look at the misfits: a clean fit leaves an even cloud, this one a separate group far to one side. The price: a real object that the model got wrong is also a “bad fit” and gets dropped. Use the robust fit for the ruler, then score <em>all</em> pixels whose labels you trust.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="https://visionbook.mit.edu/">Foundations of Computer Vision</a> (Torralba, Isola, Freeman), the chapters on single-view metrology and on learning to estimate depth from one image. They add vanishing points and heights measured by cross-ratios.</li>
<li><a href="https://arxiv.org/abs/1905.07005">Van Dijk and de Croon (2019), How Do Neural Networks See Depth in Single Images?</a> Short experiments you can repeat on any model.</li>
<li><a href="https://arxiv.org/abs/1806.01260">Godard and colleagues (2019), Digging Into Self-Supervised Monocular Depth Estimation</a>. The clearest account of the masks and tricks of section 9.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<Prose>All pages were read on 23 December 2026.</Prose>
<ul><li>Eigen, Puhrsch and Fergus (2014), Depth Map Prediction from a Single Image using a Multi-Scale Deep Network, NeurIPS proceedings: equations 2 and 3 (pairwise form and variance) and the training loss.</li>
<li><a href="https://arxiv.org/abs/1907.10326">Lee and colleagues (2019), BTS</a>: equations 4 and 5, for <M>{"\\lambda=0.85"}</M>.</li>
<li><a href="https://arxiv.org/abs/1708.06500">Uhrig and colleagues (2017), Sparsity Invariant CNNs</a>: table 1, density of the KITTI depth labels.</li>
<li>Van Dijk and de Croon (2019), linked above: the experiments with moved and resized cars and unknown objects.</li>
<li><a href="https://arxiv.org/abs/1907.01341">Ranftl and colleagues (2019), MiDaS</a>: equations 1 to 7, for alignment inside the loss, and figure 9, for paintings and mirrors.</li>
<li><a href="https://arxiv.org/abs/2012.09365">Yin and colleagues (2020), LeReS</a>: equation 1, on how an unknown shift and focal length distort the lifted points.</li>
<li><a href="https://arxiv.org/abs/1704.07813">Zhou and colleagues (2017), Unsupervised Learning of Depth and Ego-Motion from Video</a>: equation 2 and the three assumptions in section 3.3.</li>
<li>Godard and colleagues (2019), Monodepth2, linked above: the picture error, equations 3 to 5 for smoothness, minimum and mask.</li>
<li><a href="https://arxiv.org/abs/2404.15506">Hu and colleagues (2024), Metric3D v2</a>: the canonical camera, and the main text for the amount of training data.</li>
<li><a href="https://arxiv.org/abs/2406.09414">Depth Anything V2</a>, <a href="https://arxiv.org/abs/2410.02073">Depth Pro</a>, <a href="https://arxiv.org/abs/2507.02546">MoGe-2</a>, <a href="https://arxiv.org/abs/2511.10647">Depth Anything 3</a> with <a href="https://github.com/ByteDance-Seed/Depth-Anything-3">its repository</a> (the metric formula and the licences), <a href="https://arxiv.org/abs/2601.22054">MetricAnything</a> and <a href="https://arxiv.org/abs/2611.26603">Depth Pro 2</a>: the statements in the table.</li>
<li><a href="https://arxiv.org/abs/1612.00496">Mousavian and colleagues (2017), 3D Bounding Box Estimation Using Deep Learning and Geometry</a>: the ray angle and the tight-fit constraint.</li>
<li><a href="https://arxiv.org/abs/2207.10660">Brazil and colleagues (2022), Omni3D</a>: virtual depth, and the range of thresholds.</li>
<li><a href="https://arxiv.org/abs/2206.04671">Zama Ramirez and colleagues (2022), Booster</a>: table 2, quarter size, RAFT-Stereo, classes 0 and 3, share of pixels wrong by more than 2.</li>
<li>Scharstein, Hirschmüller, Kitajima, Krathwohl, Nešić, Wang and Westling (2014), High-Resolution Stereo Datasets with Subpixel-Accurate Ground Truth, German Conference on Pattern Recognition: the Motorcycle pair, <a href="https://vision.middlebury.edu/stereo/data/scenes2014/">data</a>.</li>
<li><a href="/learn-code/depth-estimation/data-provenance.md">About the data</a> and <a href="/learn-code/depth-estimation/README.md">how to run the programs</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>In brief: one picture fixes directions, not distances, and a larger world gives the same pixels. Guesses are good because worlds are usual: things have usual sizes and cameras usual heights. A network learns those habits from labels with holes, or from a second picture, which adds no metres of its own. Relative depth needs two true numbers and a look at the sign of the scale, metric depth needs the focal length, and a lifted map shows errors that a score hides.</Prose>
<Prose>You have the essentials if you can, without the page: describe two scenes with the same picture; score four pixels by hand and say what each score ignores; derive why the best common factor leaves a variance; choose the space in which to align a given model; correct a prediction for a new focal length; say which depth a moving car gets from video training; and place a car on a road from its 2D box, with an honest range. Then take a photograph with your phone, estimate three distances with a contact row or a known size, and check them with a tape.</Prose>
<Prose>From here, <a href={vision('visual-slam-visual-odometry')}>Visual SLAM & Visual Odometry</a> finds the camera’s motion that section 9 took as given. <a href={vision('3d-vision-nerf-3d-gaussian-splatting')}>3D Vision (NeRF & 3D Gaussian Splatting)</a> builds a scene from many posed pictures. <a href={vision('object-detection-yolo-detr-rt-detr')}>Object Detection</a> supplies the 2D boxes. <a href={vision('optical-flow-video-understanding')}>Optical Flow & Video Understanding</a> matches pictures when things move on their own.</Prose></section>
</div> };
