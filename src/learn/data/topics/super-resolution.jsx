import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { ClockFigure, DrawsFigure, EnlargedFigure, FaultsFigure, FourFigure, GreyFigure, LevelsFigure, OpeningFigure, PairFigure, PriceFigure, RearrangeFigure, RecipeFigure, RowFigure, RulerFigure, SplitFigure, TileFigure, WrongBlurFigure } from '../../components/lesson-labs/super-resolution-reading-flow/SrFigures.jsx';
import { BlendLab, BlurLab, ChancesLab } from '../../components/lesson-labs/super-resolution-reading-flow/SrLabs.jsx';
import { Table } from '../../components/lesson-labs/super-resolution-reading-flow/SrShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/super-resolution/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-damage-as-a-recipe", "1. Damage as a recipe"], ["2-many-sharp-pictures-one-small-one", "2. Many sharp pictures, one small one"], ["3-the-baseline-interpolation-on-equal-terms", "3. The baseline: interpolation on equal terms"], ["4-two-scores-by-hand", "4. Two scores, by hand"], ["5-a-learned-upscaler", "5. A learned upscaler"], ["6-squared-error-returns-an-average", "6. Squared error returns an average"], ["7-real-looking-or-closest", "7. Real-looking or closest"], ["8-deeper-losses-that-ask-for-realism", "8. Deeper: losses that ask for realism"], ["9-when-invented-detail-matters", "9. When invented detail matters"], ["10-the-assumed-damage", "10. The assumed damage"], ["11-deeper-one-denoiser-many-repairs", "11. Deeper: one denoiser, many repairs"], ["12-what-people-use-december-2026", "12. What people use, December 2026"], ["13-practice", "13. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Super-Resolution & Image Restoration', readTime: '~75 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="sres-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="How pictures are resized and why shrinking must average, as in Digital Images, Sampling, Color & Geometric Transforms; convolution layers, as in Convolution, Pooling & Receptive Fields; and Bayes’ rule, as in Probability Distributions & Bayes’ Theorem. Sections 8 and 11 also use Generative Adversarial Networks (GAN Fundamentals) and Denoising Diffusion Probabilistic Models (DDPM).">A small, blurred or noisy picture fits many sharp ones. Learn which of them a program returns, how to score it fairly, and how much of the added detail you may believe.</LessonIntro>
<Prose opening="route">For a first pass, read sections 1 to 7, then 9, 10 and 12. Sections 8 and 11 are marked deeper: they need GANs and diffusion, and explain how today’s sharpest results are made. Run the programs of sections 4, 5 and 7 on the way.</Prose>
<Prose>A camera has read a digit, but only as twelve grey squares. Three sharp digits, shrunk to twelve squares, come out almost the same. A phone or a repair tool would hand you one of them, crisp and convincing. How did it choose, and could you tell if it chose wrongly?</Prose>
<OpeningFigure />
<Prose>The digit was an 8. Nothing in the twelve squares settles that. <a href={topic('digital-images-sampling-color-geometric-transforms', '#5-a-value-between-samples')}>Digital Images</a> showed that enlarging adds pixels, not detail, so detail that appears must come from somewhere else. This lesson follows it to its source.</Prose>
<H2>{"1. Damage as a recipe"}</H2>
<Prose>Start with what happened to the picture. A sharp 5 is blurred by the lens, shrunk to the few pixels that are kept, and gets a little noise from the sensor.</Prose>
<RecipeFigure />
<Prose>Follow one row of eight codes through the same three steps. The blur gives every pixel a quarter of its left neighbour, half of itself and a quarter of its right neighbour; at the ends the edge pixel is repeated. Next to the step from 40 to 200 that makes <M>{"\\tfrac14\\cdot40+\\tfrac12\\cdot40+\\tfrac14\\cdot200=80"}</M>. Shrinking by 2 averages each pair. The noise here is 3, −5, 2 and −4.</Prose>
<RowFigure />
<Prose>Write <strong>I</strong> for the sharp picture, <strong>J</strong> for the damaged one, and <strong>A</strong> for everything that happened in between except the noise <strong>n</strong>:</Prose>
<Equation>{"J=A(I)+n,\\qquad A(I)=\\text{shrink by }q\\,(\\,g * I\\,)"}</Equation>
<Prose>Here <M>{"g"}</M> is the blur kernel, <M>{"*"}</M> spreads every pixel by it, <M>{"q"}</M> is the shrink factor, and the noise has standard deviation <M>{"\\sigma"}</M>. Papers usually write <M>{"x"}</M> for the sharp picture and <M>{"y"}</M> for the damaged one; on this page <M>{"x"}</M> and <M>{"y"}</M> stay positions. Every shrink on this page averages, as <a href={topic('digital-images-sampling-color-geometric-transforms', '#6-shrinking-can-invent-patterns')}>Digital Images</a> requires.</Prose>
<Prose>The formula covers more than small pictures. Change A and you get a different repair job.</Prose>
<FourFigure />
<ul><li><strong>Denoising:</strong> A changes nothing, and only the noise is left.</li>
<li><strong>Deblurring:</strong> A is a blur.</li>
<li><strong>Super-resolution:</strong> A blurs and shrinks.</li>
<li><strong>Inpainting</strong>, filling in: A keeps some pixels and drops the others.</li></ul>
<Prose>All four ask the same thing: given J, and what we know of A and the noise, what was I? That is an <strong>inverse problem</strong>, running a known process backwards. The recipe is also a simplification. A lens blurs light, while this page, like the usual benchmarks, blurs stored codes; and real files add compression and sharpening. Section 10 asks what happens when the assumed recipe is wrong.</Prose>
<H2>{"2. Many sharp pictures, one small one"}</H2>
<Prose>Running A backwards fails in a very plain way. Here are two pictures of 2 × 2 pixels. Shrink each to a single pixel.</Prose>
<PairFigure />
<Prose>Both give 100, exactly, with no noise at all. So a program that receives 100 cannot know whether the dark column was on one side or the other. Four unknown pixels, one equation: three numbers are left open.</Prose>
<Prose>The third drawing shows why. The difference between the two pictures averages to 0, so A does not see it. Any such difference, in any strength, can be added to a picture without changing its small version. Shrinking by <M>{"q"}</M> in both directions leaves one number for every <M>{"q^2"}</M>, and <M>{"q^2-1"}</M> remain open in each block.</Prose>
<Prose>This gives two different claims that are easy to mix up:</Prose>
<ul><li>A restored picture is <strong>consistent with the input</strong> if, put through the assumed damage, it lands within the noise of J. You can test this. Both pictures above pass.</li>
<li>It is <strong>true to the scene</strong> if it shows what was really there. J alone cannot test this.</li></ul>
<Prose>More measurements do help. Several frames of the same scene, each shifted by part of a pixel, bring extra equations, and that is how a burst of phone photographs can give real extra detail (Wronski and colleagues, 2019). From a single picture, everything beyond J has to come from an assumption about what pictures look like.</Prose>
<Program file="damage.py" />
<Output file="damage.py output">{`sharp      [ 40.  40.  40.  40. 200. 200. 200. 200.]
blurred    [ 40.  40.  40.  80. 160. 200. 200. 200.]
shrunk     [ 40.  60. 180. 200.]
with noise [ 43.  55. 182. 196.]

two pictures of 2 x 2: [[40.0, 160.0], [40.0, 160.0]] and [[160.0, 40.0], [160.0, 40.0]]
their averages: 100.0 100.0   the difference between them: [[120.0, -120.0], [120.0, -120.0]]
answer grey  mean squared error   3600 if A is true,   3600 if B is true,  3600 on average
answer A     mean squared error      0 if A is true,  14400 if B is true,  7200 on average
answer B     mean squared error  14400 if A is true,      0 if B is true,  7200 on average
if A has chance 0.7, the best answer is [ 76. 124.] with an average error of 3024  always answering A costs 4320

a 16 x 12 picture of a 5 (0 black, 1 white), shrunk by 4:
[[0.5  0.5  0.38]
 [0.5  0.5  0.25]
 [0.12 0.   0.5 ]
 [0.25 0.5  0.25]]
spread out again and shrunk once more, largest change: 0.0
what is left of the 5 after taking that away averages, block by block, to at most 0.0
numbers in the picture: 192   numbers in the small one: 12   left open: 180`}</Output>
<H2>{"3. The baseline: interpolation on equal terms"}</H2>
<Prose>The most cautious assumption is that nothing happens between pixels. <strong>Interpolation</strong> enlarges by reading between the pixels that are there, and it is the answer every other method has to beat. Each enlarged pixel is placed on the small grid by its centre: with <M>{"q=2"}</M>, output pixel <M>{"k"}</M> reads at position <M>{"(k+0.5)/2"}</M>.</Prose>
<RulerFigure />
<Prose>Linear interpolation mixes the two nearest pixels. <strong>Cubic</strong> interpolation mixes four, two of them with small negative weights, and keeps edges a little crisper. Neither invents anything.</Prose>
<Prose>Beating it sounds simple: compare both results with the true picture. But the comparison itself can go wrong. Take cubic enlargements of nine photographs and squeeze the codes of both pictures, enlarged and true, from 0–255 into 16–235, as video does. Nothing about the detail changes. The score rises by 1.32 dB. The unit dB is explained in section 4; for now, note that this is more than the learned layer of section 5 will gain honestly over the same cubic.</Prose>
<Prose>The program measures the same cubic baseline under different conditions. A <strong>higher number is better</strong>.</Prose>
<Table caption={"Cubic enlargement of 9 photographs: mean score in dB. Luma, codes 0 to 255, q pixels cut from each border, unless the row says otherwise."} headings={["Condition", "q = 2", "q = 4"]} rows={[["Reference: Pillow cubic (a = −0.5)", "29.64", "25.10"],
  ["OpenCV cubic (a = −0.75)", "29.90", "25.23"],
  ["PyTorch cubic (a = −0.75), edges lined up", "29.90", "25.23"],
  ["The same, outer pixel centres lined up", "28.85", "24.22"],
  ["Made small by keeping every q-th pixel", "26.58", "21.49"],
  ["Border kept in the score", "29.65", "25.13"],
  ["Codes squeezed to 16–235, scored as if 0–255", "30.96", "26.42"]]} />
<Prose>So a fair comparison fixes four things for every method:</Prose>
<ul><li><strong>The same shrink.</strong> Keeping every <M>{"q"}</M>-th pixel makes false patterns and shifts the picture, and cost 3 to 4 dB here.</li>
<li><strong>The same grid.</strong> With the kernel held fixed, lining up the outer pixel centres instead of the edges cost 1.05 dB at <M>{"q=2"}</M> (95% interval 0.64 to 1.54) and 1.00 dB at <M>{"q=4"}</M> (0.76 to 1.25). By photograph it ranged from 0.27 to 2.64 dB.</li>
<li><strong>The same codes,</strong> channel and peak. Say whether you score luma or all three colours.</li>
<li><strong>The same border.</strong> Pixels at the edge lack neighbours. It mattered little here, but it is quick to state.</li></ul>
<Prose>“Cubic” is not one method either: the two usual kernels differ by 0.26 dB at <M>{"q=2"}</M>. The intervals come from drawing whole photographs again and again, because pixels of one photograph are not independent. Nine photographs are few, and other sets would give other numbers.</Prose>
<H2>{"4. Two scores, by hand"}</H2>
<Prose>Now the scores themselves. Take four true pixels, 50, 110, 50, 110, and the answer 60, 120, 60, 120. The <strong>mean squared error</strong> averages the squared differences: every pixel is off by 10, so it is 100. <strong>PSNR</strong>, the peak signal-to-noise ratio, turns that into decibels:</Prose>
<Equation>{"\\text{PSNR}=10\\log_{10}\\frac{255^2}{\\text{MSE}}"}</Equation>
<Prose>This gives <M>{"10\\log_{10}(65025/100)=28.13"}</M> dB. Halving the size of all errors adds 6.02 dB. PSNR holds the same information as the squared error, only counted from the peak value, so a value without its peak, channel and border says little.</Prose>
<Prose>PSNR looks at each pixel alone. <strong>SSIM</strong>, the structural similarity index, compares small windows by their mean, their spread and how they move together. For a window with means <M>{"\\mu_a,\\mu_b"}</M>, variances <M>{"v_a,v_b"}</M> and covariance <M>{"c_{ab}"}</M>,</Prose>
<Equation>{"\\text{SSIM}=\\frac{(2\\mu_a\\mu_b+C_1)\\,(2c_{ab}+C_2)}{(\\mu_a^2+\\mu_b^2+C_1)\\,(v_a+v_b+C_2)}"}</Equation>
<Prose>with <M>{"C_1=(0.01\\cdot255)^2=6.5"}</M> and <M>{"C_2=(0.03\\cdot255)^2=58.5"}</M> to avoid dividing by almost nothing. Try the answer 70, 90, 70, 90, which has the right pattern but too little contrast. Both means are 80, so the first factor is 1. The variances are 900 and 100, the covariance is <M>{"30\\cdot10=300"}</M>, and the second factor is <M>{"(600+58.5)/(1000+58.5)=0.622"}</M>.</Prose>
<Table caption={"Three answers for the true pixels 50, 110, 50, 110, treated as one plain window."} headings={["Answer", "Squared error", "SSIM", "What is wrong"]} rows={[["60, 120, 60, 120", "100", "0.993", "a little too bright"],
  ["70, 90, 70, 90", "400", "0.622", "too little contrast"],
  ["80, 80, 80, 80", "900", "0.061", "the pattern is gone"]]} />
<Prose>On a photograph the window is 11 × 11 pixels, weighted by a Gaussian of width 1.5. It slides over the picture, every place gets a value, and the reported SSIM is the mean of that map. Implementations differ in their windows, so say which one you used. Here is a photograph with five faults, all tuned to the same squared error of about 100, or 28.1 dB. The lower picture of each pair is the SSIM map, white for 1 and black for 0 or less. The number under it is the mean over the whole photograph, of which only a part is shown.</Prose>
<FaultsFigure />
<Prose>Photograph: Rachel Michetti, CC0; here in grey, cropped and damaged on purpose.</Prose>
<Prose>PSNR calls the five equal. SSIM separates them: it punishes noise and blur, and hardly minds a brighter picture. Look at the last one. A square of coffee has been turned into something else, which is the only fault that changes what the picture says. Its mean SSIM is 0.990, the highest of the five. The map does show it, black and unmistakable, but the square covers little of the picture, and the mean washes it out.</Prose>
<Prose>The place of that square was chosen for effect, and such a square does not always come first: on five of the nine photographs, with the square at the centre, a brighter picture scored higher. What holds in general is smaller. <strong>A mean score can hide a small, serious fault.</strong> Look at the map, and at the picture.</Prose>
<Prose>Both scores also punish what nobody sees. Moving the coffee photograph by one pixel gives 24.64 dB and 0.774. PSNR rates that below all five faults, SSIM below all but the noise. That is why a wrong grid costs so much.</Prose>
<Program file="fair_baseline.py" />
<Output file="fair_baseline.py output">{`SSIM of four pixels in one plain window; the true ones are 50 110 50 110
  [60, 120, 60, 120]  MSE   100   SSIM 0.993
  [70, 90, 70, 90]  MSE   400   SSIM 0.622
  [80, 80, 80, 80]  MSE   900   SSIM 0.061

coffee, luma, all pixels, not clipped     RMS error   PSNR   mean SSIM   lowest window
  every code + 10                        10.00    28.13   0.979       0.60
  more contrast                          10.00    28.13   0.866       -0.91
  blur                                   10.00    28.13   0.840       0.07
  noise                                  10.01    28.12   0.633       0.17
  one square inverted                     9.93    28.19   0.990       -0.64
  moved by one pixel                     14.95    24.64   0.774       -0.37
  moved by half a pixel                   7.23    30.95   0.935       0.35
  the same mean SSIM as scikit-image in every row

mean SSIM of two faults with a mean squared error of 100, square at the centre
  coffee   every code + 10: 0.979   inverted square: 0.995
  cat      every code + 10: 0.995   inverted square: 0.956
  hubble   every code + 10: 0.873   inverted square: 0.996
  tissue   every code + 10: 0.998   inverted square: 0.994
  brick    every code + 10: 0.996   inverted square: 0.969
  grass    every code + 10: 0.996   inverted square: 0.976
  gravel   every code + 10: 0.997   inverted square: 0.974
  coins    every code + 10: 0.990   inverted square: 0.994
  temple   every code + 10: 0.988   inverted square: 0.988

enlarged again: luma 0 to 255, clipped, q pixels cut from each border, dB averaged over 9 photographs
q = 2
  cubic, a = -0.5 (Pillow)                             29.64
  linear                                               28.47
  nearest                                              27.72
  cubic, a = -0.75 (OpenCV)                            29.90
  cubic, a = -0.75 (PyTorch), edges lined up           29.90
  cubic, a = -0.75 (PyTorch), outer centres lined up   28.85
  made small by keeping every q-th pixel               26.58
  border kept in the score                             29.65
  codes squeezed to 16-235, peak still 255             30.96
  cost of the wrong grid alone: mean 1.05, 95% interval 0.64 to 1.54; by photograph 0.27 to 2.64
q = 4
  cubic, a = -0.5 (Pillow)                             25.10
  linear                                               24.52
  nearest                                              23.84
  cubic, a = -0.75 (OpenCV)                            25.23
  cubic, a = -0.75 (PyTorch), edges lined up           25.23
  cubic, a = -0.75 (PyTorch), outer centres lined up   24.22
  made small by keeping every q-th pixel               21.49
  border kept in the score                             25.13
  codes squeezed to 16-235, peak still 255             26.42
  cost of the wrong grid alone: mean 1.00, 95% interval 0.76 to 1.25; by photograph 0.34 to 1.67`}</Output>
<H2>{"5. A learned upscaler"}</H2>
<Prose>Interpolation uses the same weights whatever pictures look like. Instead, let examples choose the weights. Take sharp photographs, shrink them, and look for the numbers that best turn each small neighbourhood back into the sharp block it came from.</Prose>
<Prose>To enlarge by <M>{"q=2"}</M>, every small pixel must become a block of 2 × 2. A layer can produce those four values as four maps on the small grid. A fixed rearrangement then puts them in place: map 0 fills the first corner of every block, map 1 the second, and so on.</Prose>
<RearrangeFigure />
<Prose>With <M>{"q^2"}</M> maps numbered <M>{"q\\,i+j"}</M>, map <M>{"q\\,i+j"}</M> fills row <M>{"i"}</M> and column <M>{"j"}</M> of each block. This is <strong>sub-pixel rearrangement</strong>, <Id>{"PixelShuffle"}</Id> in PyTorch. It computes nothing; the learning is all in the layer before it. An earlier way to enlarge inside a network is the transposed convolution, with its <a href={topic('convolution-pooling-receptive-fields')}>checkerboard patterns</a>.</Prose>
<Prose>The smallest learned upscaler is one such layer. Each of the <M>{"q^2"}</M> values is a weighted sum of the 5 × 5 small pixels around it. The weights with the least squared error can be computed directly by least squares, without any training loop:</Prose>
<CodeBlock language="python" filename="learned_layer_short.py">{`X = windows(small)                      # one row of 25 small pixels per small pixel
Y = take_apart(sharp, q).reshape(q * q, -1).T      # the q*q true values that belong to it
weights = np.linalg.solve(X.T @ X, X.T @ Y)
maps = (windows(other) @ weights).T     # q*q new values per small pixel of another picture
answer = rearrange(maps.reshape(q * q, *other.shape), q)`}</CodeBlock>
<Prose>To test it, never let one photograph supply both training and test patches: neighbouring patches show the same bricks and the same grain, and the score would flatter the method. The nine photographs are split into five groups. Each group is tested once, by weights fitted on the other four.</Prose>
<Prose>The learned layer beats both cubic kernels of section 3 on all nine. How much it gains depends on which one you name.</Prose>
<Table caption={"Gain of the learned layer in dB, mean of 9 photographs; in brackets the 95% interval, then the range over the photographs."} headings={["Against", "q = 2", "q = 4"]} rows={[["Cubic, a = −0.5 (Pillow)", "1.10 (0.83 to 1.38); 0.41 to 1.73", "0.60 (0.44 to 0.80); 0.20 to 1.21"],
  ["Cubic, a = −0.75 (OpenCV), the better one", "0.83 (0.65 to 1.02); 0.35 to 1.30", "0.47 (0.34 to 0.62); 0.15 to 0.95"]]} />
<Prose>The fair number to report is the second row. Now look at the result at <M>{"q=4"}</M>, beside the cubic with a = −0.5:</Prose>
<EnlargedFigure />
<Prose>It has won, and the spoon is still soft. This layer is the smallest case: it applies one set of weights everywhere. Published networks such as ESPCN (2016) put several layers with nonlinear steps before the rearrangement, so that an edge and a flat wall can be treated differently. Their authors report higher scores, as the table in section 8 also shows.</Prose>
<H3>{"Do hidden layers help?"}</H3>
<Prose>Put three hidden layers of 32 maps beside the linear layer and add their output to its own. At the start they add nothing, so the network begins as the one-layer upscaler and has to earn any change. It has 20,588 learned numbers and is trained step by step on squared error. The test is the same as before: nine photographs, five groups, clean shrinking only. Each of the five trainings is done three times, with other random starting weights and other patches. The table calls these start 0, 1 and 2.</Prose>
<Prose>A fair rival gets the same training. So the linear layer is trained alone too, from the same start and on the same patches. That lifts its mean from 30.73 to 30.80 dB.</Prose>
<Table caption={"Shrinking only, q = 2: PSNR in dB. Every photograph was kept out of its own training."} headings={["Photograph", "Cubic, a = −0.75", "Linear layer alone", "Network, start 0", "Start 1", "Start 2"]} rows={[["Coffee", "29.46", "30.28", "30.79", "30.74", "30.30"],
  ["Cat", "34.04", "34.78", "34.91", "34.91", "34.89"],
  ["Hubble", "33.10", "34.14", "35.05", "35.00", "35.09"],
  ["Tissue", "33.49", "34.90", "34.85", "34.87", "34.84"],
  ["Brick", "36.88", "37.99", "38.24", "38.25", "37.83"],
  ["Grass", "23.59", "24.30", "24.49", "24.49", "24.44"],
  ["Gravel", "27.82", "28.93", "29.64", "29.70", "29.66"],
  ["Coins", "27.60", "28.32", "29.53", "29.58", "29.57"],
  ["Temple", "23.13", "23.54", "23.57", "23.53", "23.52"],
  ["Mean", "29.90", "30.80", "31.23", "31.23", "31.12"]]} />
<Prose>Hidden layers that work gain 0.40 dB over the linear layer trained the same way (95% interval 0.14 to 0.68). They are ahead on seven of the nine photographs, and behind by 0.04 on the tissue and 0.01 on the temple. The gain is uneven: coins with 1.24, Hubble with 0.90 and gravel with 0.74 make up four fifths of it. The interval is over photographs, not over trainings; by training start the lead was 0.43, 0.43 and 0.33. Over the better cubic the network leads by 1.30 dB (0.97 to 1.62), on all nine, and the linear layer alone already brings 0.9 of that. This is one small network on nine photographs; it says nothing about how far large ones get.</Prose>
<H3>{"A fault that the score did not show"}</H3>
<Prose>These networks are the second try. The first used <a href={topic('perceptrons-neurons-activation-functions')}>ReLU</a>, which turns every negative value into zero. If all maps of a hidden layer are negative everywhere, they pass on zeros, get no correction from the training and stay off. Nothing crashes, and the score looks fine, because the linear layer still works. Two checks reveal it. <strong>Compare with the simple part alone</strong>, as in the table below: a lead of 0.00 means that the hidden layers did nothing. <strong>Count the maps that still react.</strong> In the coins group, start 0 had 32 in its last hidden layer after one step, 11 after ten and none after fifty. The hidden layers were dead in 5 of the 15 trainings, and the average lead of 0.20 dB (0.03 to 0.38, ahead on six of nine) hid that.</Prose>
<Table caption={"The first try, with ReLU: lead over the linear layer alone in dB, shrinking only, mean of each group."} headings={["Photographs kept out", "Start 0", "Start 1", "Start 2"]} rows={[["Coffee and grass", "0.00", "0.00", "+0.30"],
  ["Cat and brick", "0.00", "+0.06", "−0.14"],
  ["Temple and gravel", "+0.27", "+0.33", "+0.29"],
  ["Coins and tissue", "0.00", "0.00", "+0.57"],
  ["Hubble", "+0.66", "+0.50", "+0.90"]]} />
<Prose>The second try changes one thing: below zero the hidden layers keep a slope of 0.1 instead of 0. This was chosen after the first scores were known, but from how the maps behaved in training, not from test scores. At the end of all 15 trainings, every map of every hidden layer still takes both signs, and the lead over the linear layer is 0.40 dB instead of 0.20.</Prose>
<H3>{"Other damage"}</H3>
<Prose>The networks and the linear layer have seen clean shrinking only. What do they do with blur and noise?</Prose>
<Table caption={"Trained on clean shrinking only, tested on four kinds of damage, q = 2: lead of the network in dB, mean of 9 photographs and 3 starts, and the number of photographs on which that average was ahead."} headings={["Tested on", "Over the cubic, a = −0.75", "Over the linear layer alone"]} rows={[["Shrinking only", "+1.30 (9)", "+0.40 (7)"],
  ["Blur 1.6", "+0.20 (9)", "+0.02 (8)"],
  ["Noise 8", "−1.62 (0)", "−0.14 (2)"],
  ["Blur 1.6 and noise 8", "−1.13 (0)", "−0.12 (0)"]]} />
<Prose>With blur, the hidden layers add nothing you would notice, and only 0.20 dB of the lead over the cubic is left. With noise they make it worse: they fall 0.14 dB behind the linear layer (interval 0.01 to 0.25), and 0.12 with blur and noise together (0.07 to 0.17). Both learned upscalers then lose to the cubic on every photograph. A network that can do more did not make up for damage that was missing from its training. Section 10 comes back to this.</Prose>
<Program file="small_network.py" />
<Output file="small_network.py output">{`$ python small_network.py --table
q = 2, luma 0 to 255, clipped, 2 pixels cut from each border; PSNR in dB; 4000 steps, trained on shrinking only,
every photograph kept out of its own training. cubic: a = -0.75. one layer: fitted by least squares.
same, by steps: that layer trained alone on the patches of the networks, mean of 3 seeds.

tested on shrink only
             cubic    one   same,      ReLU, seed         slope 0.1, seed
                   layer by steps    0      1      2       0      1      2
  coffee     29.46  30.17    30.28    30.29  30.27  30.66   30.79  30.74  30.30
  cat        34.04  34.73    34.78    34.78  34.86  34.86   34.91  34.91  34.89
  hubble     33.10  34.10    34.14    34.80  34.65  35.05   35.05  35.00  35.09
  tissue     33.49  34.79    34.90    34.90  34.89  34.86   34.85  34.87  34.84
  brick      36.88  38.01    37.99    37.98  38.02  37.63   38.24  38.25  37.83
  grass      23.59  24.19    24.30    24.30  24.30  24.51   24.49  24.49  24.44
  gravel     27.82  28.84    28.93    29.45  29.51  29.64   29.64  29.70  29.66
  coins      27.60  28.28    28.32    28.32  28.32  29.50   29.53  29.58  29.57
  temple     23.13  23.48    23.54    23.56  23.62  23.41   23.57  23.53  23.52
  mean       29.90  30.73    30.80    30.93  30.94  31.12   31.23  31.23  31.12
  ReLU      minus cubic         +1.10 (+0.84 to +1.37), by photograph +0.40 to +1.74, ahead on 9 of 9
  ReLU      minus one layer     +0.26 (+0.09 to +0.45), by photograph -0.14 to +0.74, ahead on 8 of 9
  ReLU      minus same by steps +0.20 (+0.03 to +0.38), by photograph -0.11 to +0.69, ahead on 6 of 9
  slope 0.1 minus cubic         +1.30 (+0.97 to +1.62), by photograph +0.41 to +1.96, ahead on 9 of 9
  slope 0.1 minus one layer     +0.46 (+0.21 to +0.74), by photograph +0.06 to +1.28, ahead on 9 of 9
  slope 0.1 minus same by steps +0.40 (+0.14 to +0.68), by photograph -0.04 to +1.24, ahead on 7 of 9

tested on blur 1.6
             cubic    one   same,      ReLU, seed         slope 0.1, seed
                   layer by steps    0      1      2       0      1      2
  coffee     26.43  26.56    26.56    26.56  26.56  26.57   26.57  26.57  26.58
  cat        30.70  30.83    30.83    30.83  30.84  30.84   30.86  30.84  30.84
  hubble     28.60  28.77    28.77    28.79  28.78  28.80   28.78  28.78  28.78
  tissue     28.00  28.20    28.20    28.20  28.20  28.22   28.23  28.23  28.22
  brick      29.36  29.78    29.77    29.77  29.65  29.70   29.77  29.69  29.72
  grass      20.46  20.63    20.63    20.63  20.63  20.64   20.64  20.64  20.65
  gravel     22.98  23.17    23.17    23.20  23.20  23.20   23.20  23.20  23.21
  coins      24.30  24.46    24.46    24.46  24.46  24.54   24.54  24.54  24.52
  temple     21.46  21.57    21.57    21.58  21.58  21.58   21.58  21.58  21.58
  mean       25.81  26.00    26.00    26.00  25.99  26.01   26.02  26.01  26.01
  ReLU      minus cubic         +0.19 (+0.15 to +0.24), by photograph +0.12 to +0.35, ahead on 9 of 9
  ReLU      minus one layer     +0.00 (-0.02 to +0.02), by photograph -0.07 to +0.03, ahead on 8 of 9
  ReLU      minus same by steps +0.01 (-0.01 to +0.02), by photograph -0.06 to +0.03, ahead on 8 of 9
  slope 0.1 minus cubic         +0.20 (+0.16 to +0.25), by photograph +0.12 to +0.37, ahead on 9 of 9
  slope 0.1 minus one layer     +0.02 (-0.01 to +0.03), by photograph -0.05 to +0.07, ahead on 8 of 9
  slope 0.1 minus same by steps +0.02 (-0.00 to +0.04), by photograph -0.04 to +0.08, ahead on 8 of 9

tested on noise 8
             cubic    one   same,      ReLU, seed         slope 0.1, seed
                   layer by steps    0      1      2       0      1      2
  coffee     27.35  25.86    25.94    25.94  25.93  25.86   25.89  25.89  25.68
  cat        29.57  26.98    27.03    27.03  26.85  26.82   26.82  26.77  26.78
  hubble     29.45  27.60    27.65    27.51  27.59  27.44   27.33  27.32  27.26
  tissue     29.31  26.97    27.05    27.05  27.04  26.77   26.75  26.71  26.68
  brick      30.32  27.37    27.42    27.42  27.20  27.15   27.21  27.15  27.14
  grass      22.93  22.61    22.70    22.70  22.70  22.75   22.73  22.73  22.69
  gravel     26.23  25.27    25.36    25.25  25.26  25.26   25.25  25.26  25.26
  coins      26.09  25.00    25.06    25.06  25.06  25.36   25.36  25.35  25.33
  temple     22.55  22.18    22.25    22.13  22.17  22.02   22.11  22.09  22.08
  mean       27.09  25.54    25.61    25.57  25.53  25.49   25.50  25.48  25.43
  ReLU      minus cubic         -1.56 (-2.18 to -0.95), by photograph -3.07 to -0.21, ahead on 0 of 9
  ReLU      minus one layer     -0.01 (-0.06 to +0.05), by photograph -0.12 to +0.16, ahead on 3 of 9
  ReLU      minus same by steps -0.07 (-0.12 to -0.02), by photograph -0.16 to +0.10, ahead on 2 of 9
  slope 0.1 minus cubic         -1.62 (-2.29 to -0.95), by photograph -3.15 to -0.21, ahead on 0 of 9
  slope 0.1 minus one layer     -0.07 (-0.19 to +0.06), by photograph -0.30 to +0.35, ahead on 2 of 9
  slope 0.1 minus same by steps -0.14 (-0.25 to -0.01), by photograph -0.35 to +0.29, ahead on 2 of 9

tested on blur 1.6 and noise 8
             cubic    one   same,      ReLU, seed         slope 0.1, seed
                   layer by steps    0      1      2       0      1      2
  coffee     25.26  24.16    24.19    24.19  24.18  24.08   24.08  24.09  24.07
  cat        28.09  26.05    26.09    26.09  25.96  25.92   25.94  25.89  25.90
  hubble     26.90  25.64    25.67    25.54  25.60  25.50   25.43  25.43  25.38
  tissue     26.37  24.95    24.99    24.99  24.99  24.87   24.87  24.84  24.82
  brick      27.25  25.64    25.67    25.67  25.51  25.50   25.52  25.47  25.48
  grass      20.13  19.87    19.88    19.88  19.88  19.86   19.86  19.87  19.85
  gravel     22.38  21.85    21.88    21.80  21.81  21.79   21.79  21.79  21.80
  coins      23.54  22.78    22.80    22.80  22.80  22.78   22.77  22.76  22.74
  temple     21.06  20.67    20.69    20.63  20.64  20.62   20.62  20.62  20.62
  mean       24.55  23.51    23.54    23.51  23.49  23.43   23.43  23.42  23.41
  ReLU      minus cubic         -1.08 (-1.46 to -0.70), by photograph -2.10 to -0.26, ahead on 0 of 9
  ReLU      minus one layer     -0.04 (-0.06 to -0.01), by photograph -0.09 to +0.01, ahead on 2 of 9
  ReLU      minus same by steps -0.06 (-0.09 to -0.04), by photograph -0.12 to -0.01, ahead on 0 of 9
  slope 0.1 minus cubic         -1.13 (-1.54 to -0.74), by photograph -2.18 to -0.27, ahead on 0 of 9
  slope 0.1 minus one layer     -0.10 (-0.14 to -0.05), by photograph -0.23 to -0.01, ahead on 0 of 9
  slope 0.1 minus same by steps -0.12 (-0.17 to -0.07), by photograph -0.25 to -0.02, ahead on 0 of 9

shrink only, network minus its linear part trained alone on the same patches, mean of a group; in brackets the
largest difference over its photographs and the four kinds of damage: near zero means that the hidden layers do nothing
  ReLU                           seed 0           seed 1           seed 2
  coffee and grass       -0.003 (0.004)   -0.002 (0.002)   +0.298 (0.383)
  cat and brick          -0.000 (0.001)   +0.056 (0.212)   -0.139 (0.358)
  temple and gravel      +0.266 (0.517)   +0.327 (0.579)   +0.291 (0.713)
  coins and tissue       -0.000 (0.001)   -0.001 (0.001)   +0.569 (1.177)
  hubble                 +0.659 (0.659)   +0.504 (0.504)   +0.904 (0.904)
  slope 0.1                      seed 0           seed 1           seed 2
  coffee and grass       +0.350 (0.503)   +0.329 (0.466)   +0.081 (0.253)
  cat and brick          +0.194 (0.255)   +0.199 (0.265)   -0.026 (0.272)
  temple and gravel      +0.366 (0.710)   +0.379 (0.769)   +0.353 (0.732)
  coins and tissue       +0.583 (1.213)   +0.615 (1.257)   +0.594 (1.246)
  hubble                 +0.904 (0.904)   +0.855 (0.855)   +0.945 (0.945)

slope 0.1 at the end of training: maps of the last hidden layer that take both signs, of 32, and what the hidden layers add, in codes
  coffee and grass       32, 3.21   32, 3.21   32, 3.21
  cat and brick          32, 3.69   32, 3.76   32, 3.72
  temple and gravel      32, 3.38   32, 3.43   32, 3.41
  coins and tissue       32, 3.17   32, 3.24   32, 3.21
  hubble                 32, 3.38   32, 3.50   32, 3.50

$ python small_network.py --rescore
scores computed again from the saved weights, on the processor: largest difference 0.0000 dB

$ python small_network.py --watch --seed 0 --folds 3
seed 0, slope below zero 0, kept out: coins and tissue
  after   1 steps, maps on in hidden layers 1, 2, 3: 32 31 32
  after  10 steps, maps on in hidden layers 1, 2, 3: 32 31 11
  after  20 steps, maps on in hidden layers 1, 2, 3: 32 23 3
  after  50 steps, maps on in hidden layers 1, 2, 3: 32 19 0
  after 100 steps, maps on in hidden layers 1, 2, 3: 32 19 0
  after 200 steps, maps on in hidden layers 1, 2, 3: 32 19 0

$ python small_network.py --watch --seed 0 --folds 3 --slope 0.1
seed 0, slope below zero 0.1, kept out: coins and tissue
  after   1 steps, maps on in hidden layers 1, 2, 3: 32 32 32
  after  10 steps, maps on in hidden layers 1, 2, 3: 32 30 19
  after  20 steps, maps on in hidden layers 1, 2, 3: 32 25 18
  after  50 steps, maps on in hidden layers 1, 2, 3: 32 23 17
  after 100 steps, maps on in hidden layers 1, 2, 3: 32 21 21
  after 200 steps, maps on in hidden layers 1, 2, 3: 32 27 31`}</Output>
<Prose>Section 6 shows why even a perfect network of this kind would leave some blur.</Prose>
<H3>{"Why the work is done on the small grid, and in tiles"}</H3>
<Prose>Where the layers run matters for memory. A photograph of 4000 × 3000 pixels enlarged 4 times starts as 1000 × 750. A layer with 32 maps of 4-byte numbers needs <M>{"4000\\cdot3000\\cdot32\\cdot4=1.54"}</M> GB on the large grid, but only 0.096 GB on the small one, 16 times less. That is the point of rearranging at the very end.</Prose>
<Prose>When even that is too much, the picture is cut into <strong>tiles</strong>. A pixel near a cut needs its neighbours from the other side, so each tile must read a margin that it then throws away. <a href={topic('semantic-instance-panoptic-segmentation', '#10-large-pictures-in-tiles')}>Segmentation</a> measures this for a network that labels pixels.</Prose>
<TileFigure />
<Prose>The margin has to reach as far as one output pixel looks. For the 5 × 5 layer that is 2 small pixels: with a margin of 2 the tiled result equals the whole picture exactly, with 1 it is off by up to 4.2 codes along the seam, with none by 5.1. A deeper network looks further. If some layer looks at the whole picture at once, as in many recent networks, no margin makes tiles exact. And if the method uses random numbers, neighbouring tiles must share them in the overlap.</Prose>
<Program file="learned_layer.py" />
<Output file="learned_layer.py output">{`four maps of 2 x 3, rearranged into 4 x 6:
[[ 0  6  1  7  2  8]
 [12 18 13 19 14 20]
 [ 3  9  4 10  5 11]
 [15 21 16 22 17 23]]
equal to PyTorch's pixel_shuffle: True   taken apart again: True

luma 0 to 255, clipped, q pixels cut from each border; dB averaged over 9 photographs,
each tested once by weights fitted on the photographs of the other folds

q = 2, shrink only   cubic a = -0.5   a = -0.75   fitted   gain over a = -0.5   over a = -0.75
  coffee                     29.27       29.46    30.17           +0.90            +0.71
  cat                        33.88       34.04    34.73           +0.85            +0.70
  hubble                     32.81       33.10    34.10           +1.29            +1.00
  tissue                     33.06       33.49    34.79           +1.73            +1.30
  brick                      36.31       36.88    38.01           +1.70            +1.13
  grass                      23.40       23.59    24.19           +0.79            +0.60
  gravel                     27.50       27.82    28.84           +1.34            +1.02
  coins                      27.43       27.60    28.28           +0.85            +0.68
  temple                     23.07       23.13    23.48           +0.41            +0.35
q = 2: gain over cubic a = -0.75, shrink only +0.83  (+0.65 to +1.02)  9 of 9
q = 2: gain over cubic a = -0.5 (95% interval) and photographs won, by the damage the layer was fitted on
  tested on shrink only, cubic 29.64
    fitted on shrink only   +1.10  (+0.83 to +1.38)  9 of 9
    fitted on blur 1.6     -12.20  (-13.69 to -10.66)  0 of 9
    fitted on all four      +0.10  (-0.00 to +0.20)  6 of 9
  tested on blur 1.6, cubic 25.66
    fitted on shrink only   +0.34  (+0.25 to +0.44)  9 of 9
    fitted on blur 1.6      +3.22  (+2.41 to +4.09)  9 of 9
    fitted on all four      +0.57  (+0.38 to +0.84)  9 of 9
  tested on noise 8, cubic 27.15
    fitted on shrink only   -1.61  (-2.26 to -0.97)  0 of 9
    fitted on blur 1.6     -14.42  (-15.99 to -12.73)  0 of 9
    fitted on all four      -0.43  (-0.66 to -0.24)  0 of 9
  tested on blur 1.6 and noise 8, cubic 24.55
    fitted on shrink only   -1.03  (-1.44 to -0.64)  0 of 9
    fitted on blur 1.6     -10.87  (-12.73 to -9.00)  0 of 9
    fitted on all four      +0.11  (-0.04 to +0.24)  8 of 9

q = 4, shrink only   cubic a = -0.5   a = -0.75   fitted   gain over a = -0.5   over a = -0.75
  coffee                     25.96       26.05    26.37           +0.41            +0.33
  cat                        30.12       30.25    30.63           +0.51            +0.38
  hubble                     27.92       28.07    28.65           +0.73            +0.57
  tissue                     27.18       27.34    27.92           +0.73            +0.57
  brick                      27.76       28.02    28.97           +1.21            +0.95
  grass                      19.86       19.94    20.27           +0.42            +0.34
  gravel                     22.26       22.43    23.02           +0.76            +0.59
  coins                      23.68       23.77    24.15           +0.47            +0.38
  temple                     21.12       21.17    21.32           +0.20            +0.15
q = 4: gain over cubic a = -0.75, shrink only +0.47  (+0.34 to +0.62)  9 of 9
q = 4: gain over cubic a = -0.5 (95% interval) and photographs won, by the damage the layer was fitted on
  tested on shrink only, cubic 25.10
    fitted on shrink only   +0.60  (+0.44 to +0.80)  9 of 9
    fitted on blur 1.6      -1.11  (-1.34 to -0.86)  0 of 9
    fitted on all four      +0.47  (+0.31 to +0.68)  9 of 9
  tested on blur 1.6, cubic 24.20
    fitted on shrink only   +0.73  (+0.54 to +0.94)  9 of 9
    fitted on blur 1.6      +1.34  (+1.02 to +1.69)  9 of 9
    fitted on all four      +0.59  (+0.42 to +0.80)  9 of 9
  tested on noise 8, cubic 24.10
    fitted on shrink only   -0.68  (-1.04 to -0.34)  0 of 9
    fitted on blur 1.6      -4.08  (-5.00 to -3.19)  0 of 9
    fitted on all four      -0.23  (-0.46 to -0.03)  2 of 9
  tested on blur 1.6 and noise 8, cubic 23.38
    fitted on shrink only   -0.44  (-0.78 to -0.13)  2 of 9
    fitted on blur 1.6      -2.87  (-3.84 to -1.96)  0 of 9
    fitted on all four      -0.04  (-0.25 to +0.13)  5 of 9

coffee enlarged in two tiles that share a margin of small pixels
  margin 0: largest difference from the whole picture 5.11 codes
  margin 1: largest difference from the whole picture 4.16 codes
  margin 2: largest difference from the whole picture 0.00 codes
  margin 3: largest difference from the whole picture 0.00 codes`}</Output>
<H2>{"6. Squared error returns an average"}</H2>
<Prose>Go back to the two pictures behind the pixel 100, and suppose that A and B are equally likely. Which answer should a program give if it is judged by squared error? Try every answer between them.</Prose>
<GreyFigure />
<Prose>Answering A costs 0 if A is true and <M>{"120^2=14{,}400"}</M> if B is true: 7,200 on average. Grey is wrong in both cases, by 60 at every pixel, and costs 3,600 each time. <strong>Flat grey, a picture nobody ever took, is the best answer.</strong> If A has chance 0.7 the best answer moves to 76 and 124: closer to A, still not A.</Prose>
<Prose>That is a general fact. Whatever the input, the answer with the least expected squared error is the average of all possible pictures, each weighted by its chance given the input. This is the <strong>posterior mean</strong>. So a network trained on squared error is not blurry because it is too small or badly trained. The better it gets, the closer it comes to an average. <a href={topic('gan-variants-dcgan-wgan-stylegan-cyclegan-pix2pix', '#6-pix2pix-a-conditional-gan-for-paired-images')}>GAN Variants</a> meets the same grey, and shows that absolute error leads to the median instead.</Prose>
<Prose>To see this with pictures, build a world so small that nothing is left to guess about the chances. It holds ten digits, each in nine places: 90 pictures of 16 × 12 pixels, all equally likely, and nothing else exists. Shrink one by 4 and add noise. Bayes’ rule gives the exact chance of every one of the 90:</Prose>
<Equation>{"P(\\text{picture }k\\mid J)\\;\\propto\\;\\exp\\!\\Big(-\\frac{\\lVert J-A(I_k)\\rVert^2}{2\\sigma^2}\\Big)"}</Equation>
<Prose>The closer a picture’s small version is to J, the likelier the picture. Each digit stands in nine places, so its chance is the sum of nine. That gives two different winners: the <strong>likeliest picture</strong>, one of the 90, and the <strong>likeliest digit</strong>, the one with the largest sum. They can disagree, when one digit has a single strong place and another has several fair ones.</Prose>
<Prose>Here is the case from the opening. How sure can anyone be which digit it was?</Prose>
<ChancesLab />
<Prose>At the start, 6, 9 and 8 are all plausible, and the average is a grey mixture of them: soft just where they disagree. Lower the noise to 0.05 and one digit takes over, so the average becomes sharp. The blur in a restored picture is a map of doubt.</Prose>
<Prose>At noise 0.15, over 20,000 random cases, the likeliest digit was right 88% of the time. That is the ceiling for any method in this world, reached with perfect knowledge of the chances. The numbers belong to this world only; photographs have no list of all possible answers.</Prose>
<H2>{"7. Real-looking or closest"}</H2>
<Prose>Nobody frames a grey mixture. Suppose we insist that the answer looks real. A simple way is to pick one picture at random, each with its chance given J: a <strong>fair draw</strong>, or posterior sample. In the digit world a fair draw is always a perfect digit. What does that cost?</Prose>
<Prose>There is an exact answer. The draw and the truth are two independent picks from the same chances. The average lies between them, and both scatter around it by the same amount, so the squared error of the draw is the sum of two equal parts: <strong>twice the least error</strong>, which is 3 dB. This holds for squared error, averaged over cases, if the draw uses the true chances and does not depend on the truth in any other way. The program finds ratios between 2.00 and 2.01.</Prose>
<Prose>In between, blend: average + <M>{"b"}</M> · (draw − average). Its cost is <M>{"1+b^2"}</M> times the least. What do you gain and lose as <M>{"b"}</M> grows?</Prose>
<BlendLab />
<Prose>At <M>{"b=0"}</M> the answer has the least error and is not a digit. At <M>{"b=1"}</M> it is a digit, with twice the error. Draw again and a different digit appears, just as crisp. Turn the noise down to 0.05 and the choice disappears, because one digit is almost certain.</Prose>
<PriceFigure />
<Prose>The likeliest picture in this plot is also a real digit and costs less than a fair draw. It has another weakness: always choosing the likeliest leaves out the rarer pictures, so a pile of its answers does not look like a pile of real pictures. Blau and Michaeli (2018) proved the general rule: the closer a method’s outputs must match real pictures as a group, the larger the least possible error becomes. For squared error, matching perfectly never needs more than twice the least error. Twice is a ceiling on the price, not the price of every realistic method.</Prose>
<Prose>Does the input at least catch a wrong draw? Shrink the answer again and compare it with J.</Prose>
<Table caption={"How often a wrong digit is consistent with the input: its small version lies within the noise (a limit that noise alone passes in 99% of cases). 20,000 cases per row."} headings={["Noise", "Fair draws: wrong digit", "Of these, consistent", "Wrong digits picked at random, consistent"]} rows={[["0.10", "4.3%", "95.4%", "1.4%"],
  ["0.15", "17.3%", "98.0%", "9.6%"],
  ["0.20", "31.7%", "98.8%", "27.4%"],
  ["0.30", "55.1%", "98.9%", "66.9%"]]} />
<Prose>At noise 0.15 the check rejects nine in ten digits picked blindly, so it is worth having. But it passes 98% of the wrong digits that a good method produces, for a simple reason: the method chose them because they fit. <strong>Consistent with the input is necessary, and it is not evidence that the answer is true to the scene.</strong></Prose>
<Program file="digit_world.py" />
<Output file="digit_world.py output">{`different small pictures without noise: 90 of 90

20000 random pictures per row, shrunk by 4; sigma is the noise, black is 0 and white is 1
sigma   squared error                              right digit                    wrong digits that agree with the input
        average   fair draw   ratio   most likely  most likely   fair draw        fair draws       digits picked at random
0.10    0.0241    0.0485      2.01    0.0329       0.972         0.957            95.4% of   862   1.4% of 18013
0.15    0.0599    0.1202      2.01    0.0870       0.880         0.827            98.0% of  3470   9.6% of 18013
0.20    0.0896    0.1791      2.00    0.1368       0.768         0.683            98.8% of  6341   27.4% of 18013
0.30    0.1297    0.2588      2.00    0.2123       0.581         0.449            98.9% of 11019   66.9% of 18013

at sigma 0.15 the true picture itself agrees with the input in 99.0% of cases
average + b (draw - average), at sigma 0.15
  b = 0     squared error 0.0599 = 1.00 x the least   distance to the nearest picture of the world 0.145
  b = 0.25  squared error 0.0637 = 1.06 x the least   distance to the nearest picture of the world 0.139
  b = 0.5   squared error 0.0750 = 1.25 x the least   distance to the nearest picture of the world 0.104
  b = 0.75  squared error 0.0939 = 1.57 x the least   distance to the nearest picture of the world 0.052
  b = 1     squared error 0.1202 = 2.01 x the least   distance to the nearest picture of the world 0.000`}</Output>
<H2>{"8. Deeper: losses that ask for realism"}</H2>
<Prose>A network can be pushed from the average toward real-looking pictures by changing what it is trained on.</Prose>
<Prose><strong>Compare features instead of pixels.</strong> Pass the answer and the true picture through a network that was trained to recognise objects, and take the squared error between their inner activations. This is a <strong>feature loss</strong>, also called a perceptual loss. Two pictures of grass whose blades stand in different places are far apart as pixels and close as features, so the average, which has no blades, is no longer the best answer. What the features do not notice stays free: Johnson and colleagues (2016) report a faint cross-hatch pattern in their results, and lower PSNR.</Prose>
<Prose><strong>Ask a critic.</strong> Train a second network to tell restored pictures from real ones, and reward the first for passing. This is the adversarial loss of a <a href={topic('generative-adversarial-networks-gan-fundamentals')}>GAN</a>; <a href={topic('gan-variants-dcgan-wgan-stylegan-cyclegan-pix2pix', '#6-pix2pix-a-conditional-gan-for-paired-images')}>GAN Variants</a> shows it at work beside a pixel loss. The critic asks whether a texture could be real, never whether it was there.</Prose>
<Prose>The first system to combine all this for super-resolution, SRGAN (2017), shows the exchange clearly. SRResNet is the same network trained on squared error alone. Twenty-six people rated the pictures from 1, bad, to 5, excellent.</Prose>
<Table caption={"SRGAN, 4 times enlargement, BSD100 test pictures (Ledig and colleagues, table 2; luma, 4 border pixels cut)."} headings={["Method", "PSNR", "Mean rating"]} rows={[["Bicubic", "25.94", "1.47"],
  ["SRResNet, squared error", "27.58", "2.29"],
  ["SRGAN, features and critic", "25.16", "3.56"],
  ["True picture", "infinite", "4.46"]]} />
<Prose>By PSNR the network that people liked best is the worst of the three, behind plain interpolation. By rating it wins easily. Neither column is wrong. They answer different questions, and section 7 says why one method cannot be best at both.</Prose>
<H2>{"9. When invented detail matters"}</H2>
<Prose>Detail that the input does not fix is <strong>invented detail</strong>; papers call it hallucination. In a holiday photograph it is harmless: nobody will count the leaves. It becomes dangerous when someone reads the picture for a fact.</Prose>
<Prose><strong>Numbers.</strong> In 2013 David Kriesel found that some office scanners changed digits in scanned plans and tables, typically a 6 into an 8. No neural network was involved: the compression saved one small patch and reused it wherever another looked similar enough. The page looked perfectly sharp. That is the opening of this lesson in an office, and a number plate in a dark video is the same problem again. When a few grey pixels fit a 6, an 8 and a 9, no program can read which one it was.</Prose>
<Prose><strong>Medicine.</strong> In the 2020 fastMRI challenge, networks rebuilt brain scans from a quarter of the usual measurements. In one published case, two of the three finalists drew a few false vessels. The mean SSIM values of the top four teams lay between 0.955 and 0.965. Nothing in such a score says that a vessel is false; the radiologists who looked at the pictures did.</Prose>
<Prose><strong>Courts.</strong> In 2024 a judge in King County, Washington, did not admit a phone video enhanced with AI software as evidence in a criminal trial, and called its methods opaque. The software’s maker told reporters that it advises against such use. (This is one ruling as reported in the news, not legal advice.)</Prose>
<Prose><strong>Faces.</strong> PULSE (2020) searches for realistic faces that shrink to a given blurred one, and finds many different faces for the same input. Its authors describe the results as imaginary people. A restored face can look like somebody, and that somebody may have nothing to do with the photograph.</Prose>
<Prose>The rule that follows is short. <strong>Look at a restored picture; do not read from it what the input could not hold.</strong> Keep the input beside it, label the restored one, and when a decision depends on a detail, go back to the source or take a better picture.</Prose>
<FlowCheck prompt={<>A restored photograph of a gas meter shows a clear 7. Shrunk again, it matches the blurred photograph perfectly. Is the reading confirmed?</>}><Prose>No. The match shows that a 7 is one of the digits that fit. To confirm the reading you would have to show that no other digit fits as well, and if several do, take another photograph.</Prose></FlowCheck>
<H2>{"10. The assumed damage"}</H2>
<Prose>So far A was known. In practice it is a guess, so test what a wrong guess does. Blur the coffee photograph with a Gaussian of width 2, add noise of 2 codes, and undo the blur with a formula.</Prose>
<Prose>Any picture can be written as a sum of waves, from broad shading to fine stripes. A Gaussian blur keeps a share <M>{"G"}</M> of each wave: almost all of the broad ones, almost nothing of the finest. Dividing each wave by its <M>{"G"}</M> would undo the blur, but it also divides the noise, and here the finest waves would be multiplied by up to <M>{"10^{17}"}</M>. Some restraint is needed: a <strong>prior</strong>, which is what you assume before seeing the input. This one prefers small changes between neighbours, and charges a penalty <M>{"\\lambda"}</M> for every change from one pixel to the next:</Prose>
<Equation>{"\\begin{aligned}\\hat I=\\arg\\min_I\\;&\\lVert g*I-J\\rVert^2\\\\&+\\lambda\\,\\lVert\\text{changes in }I\\rVert^2\\end{aligned}"}</Equation>
<Prose>Its solution can be computed one wave at a time, as <M>{"\\hat I_f=G_f\\,J_f\\,/\\,(G_f^2+\\lambda C_f)"}</M>, where <M>{"f"}</M> names the wave and <M>{"C_f"}</M> is large for fine ones. The idea of a penalty is the same as in <a href={topic('regularization-l1-l2-elastic-net-dropout')}>Regularization</a>. Other classical priors allow a few sharp edges (total variation) or build patches from a few standard pieces (sparse coding); learned methods take their prior from training pictures.</Prose>
<Prose>The formula needs <M>{"G"}</M>, so it needs the width of the blur. Assume 1, 2 or 3, when the truth is 2:</Prose>
<WrongBlurFigure />
<Prose>Assume too little and the picture stays soft. Assume too much and ripples appear beside every edge, which look like detail and are not. At a penalty of 0.01 the scores are 25.29, 27.38 and 23.28 dB; the untouched input has 24.72, so the wide guess is worse than doing nothing. Here the wide guess costs more than the narrow one at every penalty tried; the gap shrinks as the penalty grows, to 25.21 against 24.68 dB at 0.1. This is one photograph and one noise level.</Prose>
<Prose>Now search for the width yourself, on a label made for this page. Does the residual tell you when you have found it?</Prose>
<BlurLab />
<Prose>At a penalty of 0.001, assumed widths of 1.5, 2 and 2.5 leave residuals of 0.0086, 0.0093 and 0.0112, all near the noise of 0.01, and the restored labels differ. The input narrows the blur down without fixing it.</Prose>
<H3>{"A learned method has a blur built in"}</H3>
<Prose>The learned layer of section 5 has the same weakness, but hides it better. It never asks for a blur; it silently absorbs the one in its training pictures. Fit it for one recipe and test it on another:</Prose>
<Table caption={"One learned layer, q = 2: gain over cubic with a = −0.5 in dB, mean of 9 photographs, and the number of photographs on which it won."} headings={["Tested on", "Fitted on shrinking only", "Fitted on blur 1.6", "Fitted on all four"]} rows={[["Shrinking only", "+1.10 (9)", "−12.20 (0)", "+0.10 (6)"],
  ["Blur 1.6", "+0.34 (9)", "+3.22 (9)", "+0.57 (9)"],
  ["Noise 8", "−1.61 (0)", "−14.42 (0)", "−0.43 (0)"],
  ["Blur 1.6 and noise 8", "−1.03 (0)", "−10.87 (0)", "+0.11 (8)"]]} />
<Prose>Fitted for the right blur, it gains 3.22 dB. Given a picture without that blur, it sharpens what was already sharp and loses 12.20 dB. Fitted on all four, it is never far off and never very good; against the better cubic kernel, its 0.10 dB on plain shrinking would be a small loss.</Prose>
<Prose>That matches reports on real photographs. Cai and colleagues (2019) photographed scenes at two focal lengths and so had real pairs. At 4 times, a large network trained on made-up cubic shrinking scored 28.28 dB, hardly above cubic itself at 27.99; the same network trained on the real pairs reached 28.88. Where real pairs are missing, methods such as Real-ESRGAN (2021) train on a wide random mixture: blur, resizing, noise and JPEG compression, applied twice. This is <strong>blind</strong> restoration: the damage is not given, only assumed to lie somewhere in the mixture.</Prose>
<Prose>Finally, a photograph whose damage is real. The camera moved sideways while it took a picture of a clock.</Prose>
<ClockFigure />
<Prose>Photograph: Stefan van der Walt, public domain; the second picture is processed.</Prose>
<Prose>Nobody knows the exact movement. An even slide of 24 pixels, the simplest guess, only turns the smear into ripples. There is no true picture here, so there is no score either, and the honest result is that the time cannot be read.</Prose>
<Program file="wrong_blur.py" />
<Output file="wrong_blur.py output">{`blur of width 2.0 and noise of 2 codes: 24.72 dB
plain division would multiply the noise at the finest detail by up to 1e+17
assumed width         1.0     1.5     2.0     2.5     3.0
penalty 0.001       24.04   25.44   26.89   24.52   20.47
penalty 0.01        25.29   26.42   27.38   26.03   23.28
penalty 0.1         25.21   25.81   26.15   25.75   24.68
clock (300, 400) saved with the attempt to undo an even movement over 24 pixels`}</Output>
<H2>{"11. Deeper: one denoiser, many repairs"}</H2>
<Prose>The digit world had a list of all pictures. For photographs, a diffusion model comes closest to such a list. Three sentences on <a href={topic('denoising-diffusion-probabilistic-models-ddpm')}>DDPM</a> are enough here. A picture is mixed with noise at a known level. A network looks at the mixture and guesses the clean picture, which at high noise is again an average of everything that fits. Then the guess is mixed with less noise, and the step is repeated until none is left. Below, the number above each mixture is the share of it, counted as variance, that still comes from the picture.</Prose>
<LevelsFigure />
<Prose>That model knows what pictures look like, but has never heard of J. To restore with it, split every picture into two parts. The count under each drawing says how many independent numbers it takes to write it down.</Prose>
<SplitFigure />
<Prose>The <strong>fixed</strong> part is what A sees: spread every small pixel over its block. Write <M>{"A^{+}"}</M> for this spreading. The <strong>open</strong> part is the rest, which averages to nothing in every block. J decides the first, and says nothing about the second. So after each guess <M>{"\\hat I"}</M> of the network, replace its fixed part and keep its open part:</Prose>
<Equation>{"\\hat I_{\\text{forced}}=\\hat I+A^{+}\\big(J-A(\\hat I)\\big)"}</Equation>
<Prose>One trained model now serves every linear A: shrinking, missing pixels, removed colour. No retraining is needed. <a href={topic('image-video-editing-with-generative-models-inpainting-instructpix2pix', '#3-fill-a-hole-replace-what-is-known')}>Image & Video Editing</a> fills holes this way. And the result is consistent with a noise-free input by construction.</Prose>
<Prose>Is it also right? Test it in the digit world, where the best guess can be computed exactly, so no network error is involved. Take all 90 pictures, shrunk without noise. Each small picture then fits exactly one of the 90, so the right answer is certain. After forcing, three rules for the next step were tried. The first is the update printed as equation 14 in the DDNM paper (Wang, Yu and Zhang, 2022). The second is the one in the authors’ released code. The paper’s experiments section names a third family, DDIM, with the setting 0.85, and the ordinary DDIM step with that setting is the last row.</Prose>
<Table caption={"The same forcing, three rules for the next step. 90 noise-free inputs, 20 draws each (4 with 1,000 steps), an exact denoiser."} headings={["Next step", "Steps", "Right digit", "Exactly the right picture", "Difference from the input"]} rows={[["Printed equation", "100", "36%", "7%", "0"],
  ["Printed equation", "1,000", "32%", "7%", "0"],
  ["Released code", "100", "83%", "31%", "0"],
  ["Ordinary DDIM step", "100", "96%", "71%", "0"]]} />
<DrawsFigure />
<Prose>The last column is the lesson. <strong>The consistency check reads 0 for a rule that is right 36% of the time and for one that is right 96% of the time.</strong> It has to: every result was forced to match. A check that the method itself enforces carries no information about the answer. The rates themselves belong to this world only. Its 90 separate pictures are a harsh test, because half a digit is no digit, and they do not say which rule is better on photographs.</Prose>
<Prose>A better question is what the denoiser wanted <strong>before</strong> it was corrected. In this run its last guess, shrunk, equalled the input whenever the final picture was exactly right. In all other cases it was more than 0.01 away. That separation is this clean only because the denoiser is exact and the inputs have no noise, but the habit carries over: look at the size of the correction, and compare several draws side by side. Where they differ, the input did not decide.</Prose>
<Prose>With noise in J, forcing an exact match would copy the noise into the picture. An extension in the same paper therefore scales the correction to the noise level. Other methods nudge every step toward J with a gradient (DPS, 2022), or give J to the network as an extra input from the start of training (SR3, 2021), which needs training pairs but no formula for A.</Prose>
<Program file="one_denoiser.py" />
<Output file="one_denoiser.py output">{`90 small pictures without noise; each fits exactly one picture of the world. Several draws for each.

step after forcing the input   steps  draws   right digit   exact picture
printed equation                 100   1800         36%             7%
printed equation                1000    360         32%             7%
released code                    100   1800         83%            31%
ordinary DDIM step               100   1800         96%            71%

RMS difference from the small picture, 0 black to 1 white
                                      after forcing    the denoiser's last guess, before forcing
step                           steps  largest of all   exact pictures, largest   others, middle   others above 0.01
printed equation                 100       0.000                  0.000              0.204          100.0%
printed equation                1000       0.000                  0.000              0.217          100.0%
released code                    100       0.000                  0.000              0.102          100.0%
ordinary DDIM step               100       0.000                  0.000              0.088          100.0%`}</Output>
<H2>{"12. What people use, December 2026"}</H2>
<Prose>This section will age; the dates say how fast. Benchmarks still mostly use made-up damage: the NTIRE 2026 challenge for 4 times enlargement shrinks with a cubic filter. Its 31 valid entries were ranked twice, once for closeness to the true picture and once for looks. One team won both rankings, with 33.73 dB for closeness. The runner-up for looks reached 25.61 dB, 25th of the 31 for closeness: the two lists reward different things, as in section 7. For everyday photographs, some recent systems use a diffusion model: a large network that starts from noise and removes it a little at a time, and each step runs the whole network once. The newer ones have been cut down to a single step. OSEDiff (2024) reports 0.11 seconds for a 512 × 512 picture on an A100 card, against 11.50 for StableSR with 200 steps, and lists small text in scenes as a weakness. A study of 20 methods and 7,080 restored pictures (Yin and colleagues, version of June 2026) concludes that the main difficulty is moving from too little detail to too much or wrong detail, with small faces, hands and text the hardest. All of these are the authors’ own reports.</Prose>
<Prose>Before you trust or ship a restoration, go through this list:</Prose>
<ul><li>What damage does the method assume, and does this picture have it?</li>
<li>Does it beat cubic interpolation, on the same grid, codes and border, on photographs that were kept apart from training?</li>
<li>Is the result consistent with the input? Some methods overwrite their answer until it matches; then this check says nothing.</li>
<li>Do several draws agree on the detail that matters?</li>
<li>Who will read a fact from this picture, and do they know that it was restored?</li></ul>
<H2>{"13. Practice"}</H2>
<Prose>Work on paper or with the programs, then open the solution.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Two rows, one input — core"}</H3>
<Prose>A sharp row is 20, 20, 100, 100, 180, 180, 20, 20. Blur it with the kernel of section 1, shrink it by 2 and add the noise −2, 4, −1, 3. Then show that the row 35, 0, 100, 105, 185, 175, 15, 25 gives the same result, and find a third row that does.</Prose>
<details><summary>Hint</summary><Prose>At the ends, repeat the edge pixel. For the third row, look at the difference between the first two: what does the damage make of it, and what if you subtract it instead?</Prose></details>
<details><summary>Solution</summary>
<Prose>The blurred row is 20, 40, 80, 120, 160, 140, 60, 20. The pairs average to 30, 100, 150, 40, and with the noise J is 28, 104, 149, 43. The other row blurs to 26.25, 33.75, 76.25, 123.75, 162.5, 137.5, 57.5, 22.5, whose pairs average to the same four numbers. The difference of the two sharp rows is 15, −20, 0, 5, 5, −5, −5, 5, and the damage turns it into zeros. Because blur and shrinking are sums, any multiple of it also vanishes. Subtracting it gives a third row: 5, 40, 100, 95, 175, 185, 25, 15. Eight unknowns and four equations leave four such directions.</Prose>
</details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Three possible values — core"}</H3>
<Prose>Given the input, a pixel is 30 with chance 0.55, 90 with chance 0.25 and 210 with chance 0.2. Which answer has the least expected squared error, and what is that error? What do you expect from a fair draw, and from always answering the likeliest value? Which would you show to someone who wants to see a possible scene?</Prose>
<details><summary>Hint</summary><Prose>The least is reached at the mean, and the error there is the variance. The likeliest value is 30.</Prose></details>
<details><summary>Solution</summary>
<Prose>The mean is <M>{"0.55\\cdot30+0.25\\cdot90+0.2\\cdot210=81"}</M>. Its error is <M>{"0.55\\cdot51^2+0.25\\cdot9^2+0.2\\cdot129^2=4{,}779"}</M>. A fair draw costs twice that, 9,558. Answering 30 costs <M>{"0.25\\cdot60^2+0.2\\cdot180^2=7{,}380"}</M>. The value 81 never occurs, so it does not show a possible scene. Either of the others does; the fair draw also shows, over many pixels, how often the rare 210 happens, while the likeliest answer hides it.</Prose>
</details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Audit a comparison — core"}</H3>
<Prose>A report says that a method beats bicubic by 3.1 dB at 4 times. This is its evaluation code, where <Id>{"luma_video"}</Id> returns luma in the range 16 to 235 and <Id>{"luma"}</Id> in the range 0 to 255. Find three unequal conditions. For each, say which way it pushes the result, or that you cannot know.</Prose>
<CodeBlock language="python" filename="evaluate.py">{`ours = model(shrink_with_averaging(photo, 4))
bicubic = cv2.resize(photo[::4, ::4], (W, H), interpolation=cv2.INTER_CUBIC)
score_ours = psnr(luma_video(ours)[4:-4, 4:-4], luma_video(photo)[4:-4, 4:-4], peak=255)
score_bicubic = psnr(luma(bicubic), luma(photo), peak=255)`}</CodeBlock>
<details><summary>Hint</summary><Prose>Follow the photograph into each score separately, and write down every step that only one of them takes.</Prose></details>
<details><summary>Solution</summary>
<Prose>First, bicubic gets a picture made by keeping every fourth pixel, with false patterns and an offset of 1.5 pixels. That lowers the baseline, by several dB on the lesson’s photographs. Second, the method is scored on squeezed codes against a peak of 255. That adds <M>{"20\\log_{10}(255/219)=1.32"}</M> dB to the method for nothing. Third, the border is cut only for the method. The direction depends on the pictures; on the lesson’s photographs it was a few hundredths of a dB. The claimed 3.1 dB may be nothing at all: with plain cubic enlargement in place of the model, this code reports gains of 4.4 to 6.2 dB on the lesson’s nine photographs. Repeat the test with one shrink, one conversion and one border before believing any gain.</Prose>
</details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A block that came out turned — core"}</H3>
<Prose>Nine maps of 5 × 3 are rearranged with <M>{"q=3"}</M>. Where does the value in map 7, row 4, column 2 end up? A colleague’s function returns the right shape, but diagonal lines come out as staircases. Find the mistake, and write a test that catches it.</Prose>
<CodeBlock language="python" filename="turned.py">{`def rearrange(maps, q):
    _, H, W = maps.shape
    return maps.reshape(q, q, H, W).transpose(2, 1, 3, 0).reshape(H * q, W * q)`}</CodeBlock>
<details><summary>Hint</summary><Prose>Write 7 as 3i + j. In the reshaped array the axes are i, j, row, column.</Prose></details>
<details><summary>Solution</summary>
<Prose><M>{"7=3\\cdot2+1"}</M>, so it fills row 2 and column 1 of its block. The block starts at row 12 and column 6, so the value lands at row 14, column 7. The function uses <Id>{"transpose(2, 1, 3, 0)"}</Id>, which puts <M>{"j"}</M> with the rows and <M>{"i"}</M> with the columns: the same value ends up at row 13, column 8, and every block is mirrored along its diagonal. The right order is <Id>{"transpose(2, 0, 3, 1)"}</Id>. A shape test or a constant picture cannot catch this. A test that can: put a 1 at map 7, row 4, column 2, zeros elsewhere, and check that <Id>{"result[14, 7]"}</Id> is 1. Comparing <Id>{"np.arange(135).reshape(9, 5, 3)"}</Id> with <Id>{"torch.nn.functional.pixel_shuffle"}</Id> works as well.</Prose>
</details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Name the cause — core"}</H3>
<Prose>Four restorations look wrong. (a) Dark and light lines run along every edge, side by side. (b) Everything is a little soft, though the PSNR is the best in the team. (c) A faint vertical line appears every 256 pixels. (d) On test pictures it is excellent; on photographs from users it sharpens the noise into worms. Give a likely cause and one test for each.</Prose>
<details><summary>Hint</summary><Prose>Look back at sections 5, 6 and 10. One of them explains two of the four.</Prose></details>
<details><summary>Solution</summary>
<Prose>(a) The assumed blur is probably wider than the real one, or the penalty is too weak. Repeat with a smaller width and see whether the lines shrink. Lines like these can also be in the input already, because cameras sharpen, so look there first. (b) That is what training on squared error gives. Compare with a method that returns sharp draws, as in section 7; if the detail changes from draw to draw, the softness was doubt. (c) Tiles of 256 without enough margin. Run one region whole and in tiles, and subtract. (d) The training damage did not include noise like the users’. Add measured noise to a test photograph and see whether the worms appear there too.</Prose>
</details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Lost columns and noise — main task"}</H3>
<Prose>A sensor has lost two of every six columns, and the rest carries noise with a standard deviation of 12 codes. Use the crop <Id>{"data.coffee()[100:260, 180:420]"}</Id> from scikit-image as luma. Write</Prose>
<ul><li>the damage A as a function, and J;</li>
<li>a baseline that joins the known pixels of each row by straight lines;</li>
<li>a restoration with a prior of your choice, whose strength you set <strong>without looking at the true picture</strong>;</li>
<li>a report that treats known and lost columns separately, and says what the check on the input cannot tell.</li></ul>
<Prose>You are done when your restoration beats the baseline on the known pixels, your choice of strength uses only J and the noise level, and your report shows one change to the picture that the check does not notice.</Prose>
<details><summary>Hint</summary><Prose>A good restoration should miss the known pixels by about as much as the noise did, no more and no less. If the picture gets smooth across edges, let a large change between neighbours cost no more pull than a small one.</Prose></details>
<details><summary>Solution</summary>
<CodeBlock language="python" filename="fill_and_clean.py">{`import numpy as np
from skimage import data

SIGMA = 12
photo = data.coffee()[100:260, 180:420] @ [0.299, 0.587, 0.114]
rng = np.random.default_rng(1)
known = np.ones(photo.shape, bool)
known[:, 4::6] = known[:, 5::6] = False                    # two of every six columns are lost
A = lambda image: np.where(known, image, 0)                # the damage, without its noise
J = A(photo + SIGMA * rng.normal(size=photo.shape))

columns = np.arange(photo.shape[1])
baseline = np.stack([np.interp(columns, columns[k], row[k]) for row, k in zip(J, known)])


def restore(J, penalty, rounds=400):
    """Least squared miss on the known pixels plus penalty times the size of each change between neighbours."""
    I = baseline.copy()
    for _ in range(rounds):                                # each pixel takes its best value, given its neighbours
        around = np.pad(I, 1, mode="edge")
        sides = [around[:-2, 1:-1], around[2:, 1:-1], around[1:-1, :-2], around[1:-1, 2:]]
        pull = [penalty / np.sqrt((side - I) ** 2 + 1) for side in sides]      # a large step pulls no harder than a small one
        I = (known * J + sum(p * side for p, side in zip(pull, sides))) / (known + sum(pull))
    return I


rms = lambda z: np.sqrt(np.mean(z**2))
print("penalty   miss on known pixels")
tried = {}
for penalty in (1, 2, 4, 8, 12, 16):
    tried[penalty] = restore(J, penalty)
    print(f"{penalty:7}   {rms((tried[penalty] - J)[known]):.2f}")
chosen = min(tried, key=lambda p: abs(rms((tried[p] - J)[known]) - SIGMA))
print("chosen without the true picture:", chosen, " because the noise is", SIGMA)
print("\\nonly possible here, where the true picture is kept   known pixels   lost pixels")
for name, I in (("columns joined by straight lines", baseline), ("chosen restoration", tried[chosen])):
    print(f"  RMS error of {name:38s}{rms((I - photo)[known]):8.2f}{rms((I - photo)[~known]):14.2f}")
rest = rng.normal(size=photo.shape) * 40 * ~known
print("change the lost pixels by 40 codes of noise: the miss on known pixels moves by", rms(A(tried[chosen] + rest) - J) - rms(A(tried[chosen]) - J))`}</CodeBlock>
<Output file="fill_and_clean.py output">{`penalty   miss on known pixels
      1   2.51
      2   4.61
      4   7.68
      8   10.56
     12   11.82
     16   12.77
chosen without the true picture: 12  because the noise is 12

only possible here, where the true picture is kept   known pixels   lost pixels
  RMS error of columns joined by straight lines         11.87         14.54
  RMS error of chosen restoration                        6.80         14.07
change the lost pixels by 40 codes of noise: the miss on known pixels moves by 0.0`}</Output>
<Prose>The strength is set by asking that the known pixels are missed by about 12, the size of the noise. A weaker penalty copies noise; a stronger one starts to change the picture. This rule leans toward too much smoothing, because a little of the noise always slips into the answer. The noise on the known pixels falls from 11.87 to 6.80. The lost columns improve only from 14.54 to 14.07: the prior knows that neighbours are alike, which the straight lines had already used. The last line is the limit of the check. The lost pixels can be changed at will and the miss stays the same, so the report must not call them restored measurements. They are guesses.</Prose>
</details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Accept, label or refuse — core"}</H3>
<Prose>Four requests reach you: (a) a family wants a faded print sharpened for a birthday poster; (b) a colleague sends a photograph of a faded till receipt and wants the price sharpened for an expense claim; (c) a clinic wants to enlarge a scan before a doctor measures a lesion; (d) an archive wants to put a cleaned scan of an old form online, on which the date of birth is faint. Decide for each, and say what you would do instead when you refuse.</Prose>
<details><summary>Hint</summary><Prose>Ask who will read a fact from the result, and what a wrong fact would cost.</Prose></details>
<details><summary>Solution</summary>
<Prose>(a) Accept, keep the scan of the print, and tell the family that small features of faces may have been invented. (b) Refuse: the claim would rest on a digit that the program picked. The shop’s copy or the card statement holds the real price. (c) Refuse for measuring. The restored edge is a guess, and the size would inherit it. Measure on the scan as acquired, or repeat it; a labelled enlargement beside it may help orientation, if the clinic has tested that use. (d) Accept with a label: put the untouched scan beside the cleaned one, and write the date out as uncertain, with every reading that fits. Other forms from the same family may settle it.</Prose>
<Prose>Other answers can be right too. A good one names who will read a fact, what a wrong one costs, and where a better source is.</Prose>
</details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Two frames, half a small pixel apart — deeper"}</H3>
<Prose>One row of eight sharp pixels is seen twice, without noise. Frame 1 averages the pairs (1, 2), (3, 4), (5, 6), (7, 8) and gives 50, 90, 120, 70. Frame 2 is shifted by one sharp pixel, averages (2, 3), (4, 5), (6, 7) and gives 60, 110, 100. How many numbers remain open? Write all rows that fit. What do you know about the first pixel if codes lie between 0 and 255, and what would noise do?</Prose>
<details><summary>Hint</summary><Prose>Call the first pixel a and walk through the averages in turn.</Prose></details>
<details><summary>Solution</summary>
<Prose>Seven averages for eight unknowns leave one open. With the first pixel <M>{"a"}</M> the row is <M>{"a,\\ 100-a,\\ 20+a,\\ 160-a,\\ 60+a,\\ 180-a,\\ 20+a,\\ 120-a"}</M>. The codes allow <M>{"a"}</M> from 0 to 100. What stays open is a single pattern, up and down by the same amount at every pixel: the finest stripe there is, which every average of two neighbours removes. Frame 1 alone would have left four numbers open. Noise makes it harder: each pixel is computed from the one before it, so the errors add up along the row, and here too a prior is needed.</Prose>
</details></div>
<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/1711.06077">Blau and Michaeli, The Perception-Distortion Tradeoff</a> (2018). The proof behind section 7, with clear drawings. Theorem 3 is the factor of two.</li>
<li><a href="https://arxiv.org/abs/2301.03362">Elad, Kawar and Vaksman, Image Denoising: The Deep Learning Revolution and Beyond</a> (2023). From classical priors to denoisers that restore anything, by people who built much of it.</li>
<li><a href="https://arxiv.org/abs/2410.00083">Daras and colleagues, A Survey on Diffusion Models for Inverse Problems</a> (2024). A map of the methods that section 11 only samples.</li>
<li><a href="https://www.dkriesel.com/en/blog/2013/0802_xerox-workcentres_are_switching_written_numbers_when_scanning">David Kriesel, Xerox scanners switch written numbers</a> (2013). How the scanner fault was found, with pictures of the wrong digits.</li></ul>
</section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://www.cns.nyu.edu/pub/eero/wang03-reprint.pdf">Wang, Bovik, Sheikh and Simoncelli (2004), Image quality assessment: from error visibility to structural similarity</a>: SSIM, its window and constants.</li>
<li><a href="https://arxiv.org/abs/1609.05158">Shi and colleagues (2016), ESPCN</a>: sub-pixel rearrangement and work on the small grid.</li>
<li><a href="https://arxiv.org/abs/1905.03277">Wronski and colleagues (2019), Handheld multi-frame super-resolution</a>: detail from a burst.</li>
<li><a href="https://arxiv.org/abs/1603.08155">Johnson, Alahi and Fei-Fei (2016)</a>: feature loss, and the cross-hatch pattern.</li>
<li><a href="https://arxiv.org/abs/1609.04802">Ledig and colleagues (2017), SRGAN</a>: the table of section 8.</li>
<li><a href="https://arxiv.org/abs/1904.00523">Cai and colleagues (2019), RealSR</a>: real pairs, table 2.</li>
<li><a href="https://arxiv.org/abs/2107.10833">Wang and colleagues (2021), Real-ESRGAN</a>: the random mixture of damage.</li>
<li><a href="https://arxiv.org/abs/2012.06318">Muckley and colleagues (2021), the 2020 fastMRI challenge</a>: false vessels in figure 1.</li>
<li><a href="https://arxiv.org/abs/2003.03808">Menon and colleagues (2020), PULSE</a>: many faces for one input, and the model card.</li>
<li><a href="https://www.nbcnews.com/news/us-news/washington-state-judge-blocks-use-ai-enhanced-video-evidence-rcna141932">NBC News, 2 April 2024</a>: the court ruling.</li>
<li><a href="https://arxiv.org/abs/2212.00490">Wang, Yu and Zhang (2022), DDNM</a>: forcing the fixed part, equations 13 and 14, section 4.1; and the <a href="https://github.com/wyhuai/DDNM/blob/350ea477d7f89e4f3f65fca6152f48806783263b/functions/svd_ddnm.py#L59-L65">released code</a>, lines 59 to 65 of <Id>{"svd_ddnm.py"}</Id>.</li>
<li><a href="https://arxiv.org/abs/2209.14687">Chung and colleagues (2022), DPS</a> and <a href="https://arxiv.org/abs/2104.07636">Saharia and colleagues (2021), SR3</a>: gradient steps toward the input, and the input as an extra channel.</li>
<li><a href="https://arxiv.org/abs/2604.14558">NTIRE 2026 image super-resolution challenge, 4 times</a>; <a href="https://arxiv.org/abs/2406.08177v3">OSEDiff, version 3</a>, table 2 and section 5; <a href="https://arxiv.org/abs/2603.05010v2">Yin and colleagues, version 2</a>. Read on 23 December 2026.</li>
<li><a href="https://docs.pytorch.org/docs/2.6/generated/torch.nn.PixelShuffle.html">PyTorch 2.6, PixelShuffle</a> and <a href="https://scikit-image.org/docs/stable/api/skimage.metrics.html#skimage.metrics.structural_similarity">scikit-image, structural_similarity</a>.</li>
<li>Photographs: coffee by Rachel Michetti (CC0) and a motion-blurred clock by Stefan van der Walt (public domain), both from <a href="https://scikit-image.org/docs/stable/api/skimage.data.html">scikit-image</a>; <a href={files + 'data-provenance.md'}>about the data</a>.</li></ul>
</section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now write a damaged picture as blur, shrinking and noise, and find two sharp pictures behind one small one; compare an upscaler with interpolation on equal terms; compute PSNR and SSIM and say what they miss; explain why squared error returns an average, and what a sharp answer costs; test a restoration against its input without overrating the result; and decide when a restored picture must not be used as evidence.</Prose>
<Prose>Related lessons: <a href={topic('gan-variants-dcgan-wgan-stylegan-cyclegan-pix2pix')}>GAN Variants</a> builds the adversarial loss of section 8. <a href={topic('latent-diffusion-stable-diffusion')}>Latent Diffusion</a> uses feature and adversarial losses to compress pictures. <a href={topic('image-video-editing-with-generative-models-inpainting-instructpix2pix')}>Image & Video Editing</a> fills holes with a diffusion model. <a href={topic('evaluation-metrics-for-generative-models-fid-is-clip-score')}>Evaluation Metrics for Generative Models</a> measures sets of pictures when no true one exists.</Prose>
<Prose>A restored input can change what a model reports, which matters for <a href={topic('object-detection-yolo-detr-rt-detr')}>Object Detection</a>, <a href={topic('image-classification')}>Image Classification</a> and <a href={topic('medical-imaging-segmentation-detection-classification')}>Medical Imaging</a>. <a href={topic('optical-flow-video-understanding')}>Optical Flow & Video Understanding</a> finds the movement between frames that burst methods need.</Prose>
</section>
</div> };
