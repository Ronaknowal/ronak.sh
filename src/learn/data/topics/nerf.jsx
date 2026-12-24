import { Prose, H2, H3 } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import { CodeBlock } from '../../components/content/Code.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { Table } from '../../components/lesson-labs/nerf-reading-flow/NerfShared.jsx';
import { ControlFigure, DrumFigure, EllipseFigure, EncodeFigure, FailureFigure, LoopFigure, NetworkFigure, RayFigure, ShadowFigure, StepsFigure, WallFogFigure, WantedFigure } from '../../components/lesson-labs/nerf-reading-flow/NerfFigures.jsx';
import { DrumLab, GridView, OneRayLab, SplatLab } from '../../components/lesson-labs/nerf-reading-flow/NerfLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';
import '../../components/lesson-labs/camera-geometry-reading-flow/camera-geometry-reader.css';
import '../../components/lesson-labs/nerf-reading-flow/nerf-reader.css';

const files = '/learn-code/nerf/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file }) => <RemoteCodeBlock source={`${files}${file}.stdout.txt`} filename={`${file}.stdout.txt`} language="output" />;
const Equation = ({ children, label = 'Equation' }) => <div className="neural-equation" tabIndex={0} role="region" aria-label={label}><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, module, hash = '') => `/learn/path/full-curriculum/${id}?module=${module}${hash}`;
const math = id => lesson(id, 'math-foundations');
const vision = (id, hash) => lesson(id, 'nlp-cv-multimodal', hash);
const geometry = hash => vision('camera-geometry-calibration-stereo-vision', hash);

export default {
title: '3D Vision (NeRF & 3D Gaussian Splatting)',
readTime: '~85 min read + programs and practice',
hasIntegratedGuide: true,
content: () => <div className="cg-lesson nv-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites={<><a href={geometry()}>Camera Geometry, Calibration & Stereo Vision</a>: poses, and the ray of a pixel. <a href={lesson('backpropagation-automatic-differentiation', 'deep-learning-fundamentals')}>Backpropagation & Automatic Differentiation</a>. Helpful: <a href={math('probability-distributions-bayes-theorem')}>conditional probability</a> and <a href={math('matrix-calculus-jacobians')}>Jacobians</a>.</>}>
You have photographs of a place, and you know where each was taken. Build the scene from them, so that you can look at it from a spot where nobody stood. You will trace one ray by hand, fit two kinds of scene, see a perfect fit with a completely wrong shape, and test a result honestly.
</LessonIntro>
<Prose>Camera Geometry turned a pixel into a ray and stopped where the ray met the scene. Here the scene is what we are looking for. All we have is the colours at the other end of the rays.</Prose>
<Prose opening="route">The shortest route is sections 1 to 7, then 9 and 10. Section 8 and the paragraphs marked “Deeper” can wait. Programs and their printed results follow the sections they belong to.</Prose>

<H2>{"1. The view nobody took"}</H2>
<Prose>Four painted shapes stand on a floor. We look at them from above, and cameras stand on a circle around them. To keep everything on one page, each camera takes a picture that is a single row of 64 pixels. Two cameras took a picture. Between them stands a third camera that did not. What would it have seen?</Prose>
<WantedFigure />
<Prose>Two simple answers need no scene. Copying the <strong>nearest picture</strong> gives sharp edges in the wrong places. <strong>Mixing</strong> the two pictures shows every edge twice, because each shape sits at a different pixel in each picture. Neither shows what the new camera sees. A method that builds a scene has to beat both.</Prose>
<Prose>The score is PSNR, from <a href={vision('super-resolution-image-restoration')}>Super-Resolution & Image Restoration</a>: the mean squared error between two pictures, written in decibels. Higher is closer, and 6 dB more halves the root-mean-square error. Compare values only on the same pictures. Here colours run from 0 to 1, and we average the squared error over all pixels of all new pictures before taking decibels. (Papers usually compute PSNR for each picture and average those, which gives other numbers.)</Prose>
<Prose>In the drawing, copying camera 1 or 2 scores 10.1 or 11.8 dB, and the mix 13.4 dB. The mix looks worse and scores better. A sharp edge in the wrong place is fully wrong over the whole stretch between the two places. The mix is only half wrong there, and half an error, squared, costs a quarter. It is half wrong over a longer stretch, but the sum is still smaller. So PSNR rewards blur. From here on, “mix” means the two nearest training pictures, where the closer one in angle counts more. With 16 pictures on the circle, copying scores 15.2 dB on 24 new places and mixing 16.3.</Prose>
<Prose>The better plan is to stop working on pictures. Build a scene that explains all of them at once, then photograph the scene from the new place.</Prose>
<Prose>One row of pixels is a slice. A real picture stacks hundreds of such rows. That adds height, and with it things that hide each other from above and below. The rules of this lesson also hold for those pictures. How hard real scenes are does not show here.</Prose>

<H2>{"2. A scene you can ask"}</H2>
<Prose>What must a scene be, so that a program can improve it a little at a time? Make it something you can ask. You name a place, and it answers with two things: how dense it is there, and what colour it has. Such a rule is called a <strong>field</strong>. We can hold the answers as numbers in the cells of a grid, or let a neural network compute them. The second is a <strong>neural radiance field</strong>, or <strong>NeRF</strong>.</Prose>
<Prose>Why density, when the shapes are solid? Because solid walls give nothing to follow. Push something dark across the ray of one pixel and watch the pixel.</Prose>
<WallFogFigure />
<Prose>With a hard wall, almost every small push changes nothing, and then everything changes at once. The slope is zero, so gradient descent does not know where to go. Fog with soft edges answers every push with a small change. So we let the scene be coloured fog while we search. Where the pictures ask for a wall, the fit can make the fog so dense that it looks like one.</Prose>
<Prose>One question is left before we can compare such a scene with a photograph. If a ray passes through fog of different colours, what colour comes back?</Prose>

<H2>{"3. One ray, by hand"}</H2>
<Prose>A ray leaves the camera and crosses four pieces: a thin mist, an empty gap, a post, and a wall. The camera looks along it to the right. For the calculation it does not matter whether we follow light into the scene or out of it, so we follow it from the camera: some stops in each piece, and the rest goes on.</Prose>
<RayFigure />
<Prose>Each piece has a <strong>density</strong> <M>{"\\sigma_i"}</M>, a length <M>{"\\delta_i"}</M> and a grey level <M>{"g_i"}</M>. Density says how readily light is stopped per unit of length. Over a very short stretch, density times length is the chance to stop there, <em>given that the light got that far</em>. (The 3D Generation lesson writes <M>{"d_i"}</M> for density.)</Prose>
<H3>{"From density to a share"}</H3>
<Prose>The post has density 2 and length 0.5. The product is 1, but it cannot stop all the light: as light is lost, less is left to stop. Cut the post into <M>{"n"}</M> thin slices. Each lets through <M>{"1-\\tfrac{1}{n}"}</M> of what reaches it, so together they let through <M>{"(1-\\tfrac{1}{n})^n"}</M>. For 10 slices that is 0.349, for 1,000 slices 0.368. It settles at <M>{"e^{-1}"}</M>. So the share of the arriving light that stops in a piece is</Prose>
<Equation label="Share that stops in one piece">{"o_i=1-e^{-\\sigma_i\\delta_i}"}</Equation>
<Prose>This share is the piece’s <strong>opacity</strong>. For the post it is <M>{"1-e^{-1}=0.632"}</M>. Doubling the density gives 0.865, not twice as much.</Prose>
<H3>{"From shares to a pixel"}</H3>
<Prose>A piece can only stop light that reaches it. Let <M>{"T_i"}</M> be the share that arrives at piece <M>{"i"}</M>: everything that passed all the pieces before.</Prose>
<Equation label="Light that arrives, and the weight of a piece">{"T_i=\\prod_{j<i}(1-o_j),\\qquad w_i=T_i\\,o_i"}</Equation>
<Prose>The <strong>weight</strong> <M>{"w_i"}</M> is the share of all the light that stops in this piece. It decides how much the piece colours the pixel.</Prose>
<Table caption="The hand ray" headings={['Piece', 'Density × length', 'Stops here, o', 'Arrives, T', 'Weight, w', 'Grey, g']} rows={[
  ['mist', '0.2 × 1', '0.181', '1', '0.181', '0.9'],
  ['gap', '0 × 0.5', '0', '0.819', '0', '–'],
  ['post', '2 × 0.5', '0.632', '0.819', '0.518', '0.8'],
  ['wall', '6 × 1', '0.998', '0.301', '0.300', '0.2'],
]} />
<Prose>The wall is almost solid, yet it gets a smaller weight than the post, because the post stands in front of it. A share of 0.0007 passes everything and shows the background, which has grey level 0.92. The pixel is</Prose>
<Equation label="The pixel">{"\\begin{aligned}g&=\\sum_i w_i g_i+0.0007\\times0.92\\\\&=0.163+0.414+0.060+0.001=0.638\\end{aligned}"}</Equation>
<Prose><a href={lesson('3d-generation-text-to-3d-score-distillation-sampling', 'generative-models')}>3D Generation (Text-to-3D, Score Distillation Sampling)</a> uses the same sum. There a critic judges the picture. Here a photograph will.</Prose>
<H3>{"How far away is it?"}</H3>
<Prose>The weights also say where the light stopped, so they give distances along the ray. Write <M>{"r"}</M> for such a distance. (It is not the depth Z of Camera Geometry, which is measured straight ahead.) The <strong>mean distance</strong> is the average of <M>{"r"}</M> with these weights: 2.62. The <strong>median distance</strong> is where half of the stopped light has stopped: 2.75. The post reaches from 2.5 to 3. Neither number is “the surface”. The mean mixes the mist, the post and the wall.</Prose>
<Prose>What does it take for the post to disappear, and what for it to hide the wall? Change two densities.</Prose>
<OneRayLab />
<Prose>With no mist, the weight of the post equals its opacity. Thicken the mist and the post loses weight, although nothing about the post has changed. Thicken the post far enough and more density makes no difference: it already stops everything. Then the photograph no longer tells how dense it is.</Prose>
<FlowCheck prompt="Two pieces each have opacity 0.5. How much light do they stop together, and what are their weights?">Together 0.75, not 1. The first has weight 0.5. The second also stops half, but only half arrives, so its weight is 0.25.</FlowCheck>
<H3>{"When the fog changes along the ray"}</H3>
<Prose>Real fog does not come in even pieces. So cut the ray into many short steps, ask the scene once in each step, and treat the step as even. Cutting a piece that really is even changes nothing in the pixel: 0.638 for one part or a thousand. (The mean distance does change a little if each part is placed at its centre: 2.75 with four parts, 2.62 with many.) If the fog changes inside a step, the answer depends on where you ask.</Prose>
<StepsFigure />
<Prose>Four places miss the thin post completely. The next rows come close by luck or overshoot. Once several places fall inside the post, the share settles. A real scene has thin things at unknown distances, so evenly placed questions would always miss the same ones. The usual cure is to ask at one random place inside each step, new in every round of fitting. Then nothing stays hidden for long.</Prose>
<Prose><strong>Deeper: the limit.</strong> For very short steps the sum becomes an integral over the ray from the near end <M>{"a"}</M> to the far end <M>{"b"}</M>. With <M>{"\\sigma(r)"}</M> for the density and <M>{"g(r)"}</M> for the grey level at distance <M>{"r"}</M>,</Prose>
<Equation label="The sum as an integral">{"\\begin{aligned}T(r)&=\\exp\\Bigl(-\\int_a^r\\sigma(s)\\,ds\\Bigr)\\\\ g&=\\int_a^b T(r)\\,\\sigma(r)\\,g(r)\\,dr+T(b)\\,g_{\\text{back}}\\end{aligned}"}</Equation>
<Prose><M>{"T(r)"}</M> is the product of all the shares let through, and a product of exponentials is the exponential of a sum. Density times <M>{"dr"}</M> is the chance to stop, given arrival. The papers write <M>{"t"}</M> for the distance and <M>{"\\alpha_i"}</M> for the opacity.</Prose>
<Program file="one_ray.py" />
<Output file="one_ray.py" />

<H2>{"4. Fit the scene to the pictures"}</H2>
<Prose>Now the scene is unknown, and the photographs are given. Start with thin grey fog everywhere: a grid of 64 × 64 cells, each with one density and one colour. Then repeat:</Prose>
<ol><li>Pick some pixels from the training pictures, and take the ray of each.</li>
<li>Ask the fog along each ray and compute the pixel, as in section 3.</li>
<li>Compare it with the pixel in the photograph, and square the difference.</li>
<li>Push the error back through the sum to the cells, and change them a little.</li></ol>
<LoopFigure />
<Prose>This is one ray after 30 rounds. The outlines are drawn for us; the program never sees them. Step 4 is ordinary backpropagation, because the pixel is made of products, sums and exponentials.</Prose>
<Prose><strong>Deeper: one slope by hand.</strong> Take the hand ray and suppose the photograph shows 0.5 instead of 0.638. More density in the post stops light at grey 0.8 that would otherwise have gone on to the wall and the background, which together would return 0.202. So the pixel changes by</Prose>
<Equation label="Slope of the pixel for the density of the post">{"\\begin{aligned}\\frac{\\partial g}{\\partial\\sigma_{\\text{post}}}&=T_{\\text{post}}\\,\\delta\\,e^{-\\sigma\\delta}\\,(0.8-0.202)\\\\&=0.819\\times0.5\\times0.368\\times0.598=0.090\\end{aligned}"}</Equation>
<Prose>per unit of density. The pixel is too bright by 0.138, so the squared error changes by <M>{"2\\times0.138\\times0.090=0.025"}</M>, and gradient descent makes the post thinner. Look at the factors. If no light arrives, or the post is already solid, or it has the same colour as what lies behind, the slope is zero. Those cells learn nothing from this ray. Another ray, from another side, may still reach them.</Prose>
<Prose>Our program needs about half a minute for 300 rounds of 512 rays. How good is the result? Judge it on 24 places on the circle where no training picture was taken. We drew them at random and fixed them before the fits.</Prose>
<Table caption="Fog on a grid, scored on 24 new places, in dB. Three numbers are three random starts; the training column is the first." headings={['Floor plan', 'Training pictures', 'On the training pictures', 'New places', 'Nearest picture', 'Mix of two']} rows={[
  ['first', '4', '45.6', '11.3, 11.2, 11.2', '10.9', '11.9'], ['first', '16', '33.0', '20.9, 20.9, 20.7', '15.2', '16.3'], ['first', '48', '27.5', '24.3 (one start)', '19.0', '21.1'], ['second', '4', '47.2', '11.5, 11.4, 11.5', '11.3', '12.6'], ['second', '16', '31.4', '18.8, 18.7, 18.8', '15.1', '16.3'],
]} />
<Prose>The second floor plan has other shapes and paint. We chose the settings of the fit earlier, on the first plan and 24 other views, and used the second plan for no choice. Another random start moves these scores by less than 0.3 dB. That was measured only for the fits with 4 and 16 pictures on the full circle. Every other fit of a floor plan in this lesson was run once.</Prose>
<Prose>With 16 pictures the fitted scene beats the mix by about 4.5 dB on one floor plan and 2.5 dB on the other. It has learned something that is in none of the pictures alone. With 4 pictures it loses to the mix on both, and it beats copying in only 11 of the 24 new views on each (12 for one of the starts). By this score, 4 pictures are better mixed than turned into a scene. Yet with 4 pictures it explains its <em>training</em> pictures best of all. (Part of that has a plain reason: the number of rounds is fixed, so each of 4 pictures is visited four times as often as each of 16.)</Prose>
<Prose>One thing is easier here than outside: the program is told the colour of the background. In a real scene the sky and the far wall must be explained as well, which gives a wrong scene one more way to fit.</Prose>
<Program file="floor_plan.py" />
<Program file="fit_grid.py" />
<Output file="fit_grid.py" />
<RemoteCodeBlock source={`${files}fit_grid_starts.stdout.txt`} filename="fit_grid_starts.stdout.txt" language="output" />

<H2>{"5. A perfect fit with the wrong shape"}</H2>
<Prose>With 4 pictures the fit reached 45.6 dB on the training pictures, almost no error, and failed on new places. What did it build? Look at the plan for 4 pictures, then for 16 and 48, and move the new camera. (Here and below, the cameras are drawn nearer than they stand, so that the plan can be large.)</Prose>
<GridView />
<H3>{"Cause one: too few views"}</H3>
<Prose>With 4 pictures the plan is full of coloured haze. Each camera is served by its own fog, which hangs somewhere along its rays. No other camera looks there closely enough to object. Many different scenes explain 4 pictures, and the fit has found one of them.</Prose>
<Prose>More pictures repair this. A piece of fog in the wrong place now lies on the rays of many cameras, and it cannot suit them all with one colour. With 16 pictures the haze gathers into shapes, with 48 their outlines are clear. The insides stay arbitrary: no light comes from there, so no picture says anything about them.</Prose>
<H3>{"Cause two: paint that depends on the direction"}</H3>
<Prose>Our grid has one colour per place, whichever side you look from. Real things are not like that. A polished table shows a bright window that slides along as you walk. So NeRF and splats let the colour depend on the viewing direction too. That freedom has a price.</Prose>
<Prose>Take away all four shapes. Put a bare round drum in their place, large enough to surround them. Every training ray that could have met a shape first meets the drum. At that spot, for that direction, paint the drum with the colour that the photograph shows.</Prose>
<DrumFigure />
<Prose>Two rays from different cameras may hit the same spot, but they come from different directions, so both colours fit. Nothing contradicts anything. The drum returns every training picture exactly, and its shape is completely wrong.</Prose>
<Prose>This is no trained network. It is a table: for each training ray, where it hits, from which direction, and what colour the picture had. A new ray takes the colour of the closest entry. We can build the same table on the true shapes and compare. Both are perfect on the training pictures. Which new views tell them apart?</Prose>
<DrumLab />
<Table caption="24 new places on the circle, in dB. Both tables return every training picture without any error." headings={['Training pictures', 'True shapes', 'Drum', 'Nearest picture']} rows={[
  ['4', '22.0', '7.9', '10.9'], ['16', '26.9', '11.9', '15.2'], ['48', '28.6', '15.4', '19.0'], ['128', '29.5', '18.5', '23.3'], ['512', '36.2', '30.7', '30.7'],
]} />
<Prose>On average the drum never beats copying the nearest picture. That is all it is: a clever album. In a single view you may see a tie: with 128 pictures, true shapes and drum print the same score in 109 of 352 new views, and in one the drum is ahead. With 16 pictures there are 7 ties, and again one view where the drum is ahead. One view can be lucky, so judge by many. More pictures raise its score, but they never make it impossible. For any finite number of pictures there is a paint that fits. The paint only gets wilder, since neighbouring directions at one spot must show unrelated colours. (How strongly direction counts when we look for the closest entry was chosen after seeing the scores on 24 other places. The true shapes won under each of the three values we tried.)</Prose>
<Prose>So <strong>a good training score says nothing about the shape</strong>. The authors of NeRF++ (2020) showed this with a trained network. They fixed the density to a ball and let only the colour learn from 50 pictures of a toy bulldozer. The ball reached 25.4 dB on a training view and 10.7 dB on a new one.</Prose>
<Prose>Why does an ordinary NeRF not end up as a drum? It is built to find wild paint difficult: the direction enters late and with little detail, as the next section shows. The true shape needs only calm paint, so it is easier to reach. That is a preference, not a guarantee.</Prose>
<Program file="wrong_shape.py" />
<Output file="wrong_shape.py" />

<H2>{"6. The network, and why it blurs"}</H2>
<Prose>A grid in three dimensions grows quickly: 512 cells along each side make 134 million cells. NeRF (2020) stores no cells at all. A small network takes a place and computes the density and the colour. Its weights are the scene. They need about 5 MB.</Prose>
<Prose>The first attempt looks disappointing: everything comes out soft. We can see why on a line. A small network gets a position between 0 and 1 and has to return a grey level. On the left the curve waves slowly, on the right it has sharp stripes. It is trained on 64 samples. Here every network was trained twice, from two random starts. The drawing shows the first.</Prose>
<EncodeFigure />
<Prose>From the position alone, the network learns the slow wave and replaces the stripes by a crude zigzag. Neighbouring positions are almost the same number, and gradient descent on such a network finds smooth functions first. Sharp changes would come very late.</Prose>
<Prose>The repair is to write the position in a form in which neighbours differ. Along with the position <M>{"p"}</M> itself, give the network <M>{"L"}</M> pairs of waves, each twice as fast as the one before:</Prose>
<Equation label="Position encoding">{"\\sin(2^k\\pi p),\\;\\cos(2^k\\pi p),\\qquad k=0,\\dots,L-1"}</Equation>
<Prose>(Our program first stretches the positions to run from −1 to 1.) The fast waves change a lot between neighbouring samples, so the network can build stripes from them. This is <strong>position encoding</strong>. <a href={lesson('positional-encodings-sinusoidal-learned-rope-alibi', 'deep-learning-fundamentals')}>Positional Encodings (Sinusoidal, Learned, RoPE, ALiBi)</a> uses similar waves to tell a model the order of words. Here they do another job: they let a smooth network draw sharp detail.</Prose>
<Prose>How many pairs? With 4 pairs every sample is met, and between the samples the slow half is still drawn well. With 10 pairs every sample is met too, but between them the line jumps about. On the slow half its error is about 5 times that of the network without any waves in one run, and 10 times in the other. The fastest wave now repeats many times between two samples, and there is no sample to say what should happen there. More waves are not simply better.</Prose>
<Prose>The authors of NeRF measured the effect on their eight made scenes: 31.0 dB with the waves and 28.8 dB without. They use 10 pairs for the place, which suits their scenes and their many rays. It is not a number to copy blindly.</Prose>
<Program file="encode_line.py" />
<Output file="encode_line.py" />
<H3>{"The whole network"}</H3>
<NetworkFigure />
<Prose>The order matters. The density is ready before the direction enters, so it cannot depend on where you look from. Walls stay put. The direction joins only for the last layer, with 4 pairs of waves, and can change nothing but the colour. Highlights become possible, and wild paint stays difficult. Without any direction the same scenes score 27.7 dB.</Prose>
<Prose>Everything else is as in section 4: rays, fog, squared error. The gradient now goes to the weights of the network. That also means that one ray changes the scene everywhere a little, and not only in the cells it crossed.</Prose>
<Prose>The price is time. A picture of 800 × 800 pixels needs 640,000 rays, and NeRF asks the network 256 times per ray. That makes 164 million questions for one picture. Its authors report about 30 seconds per picture, and one to two days to fit a scene, on a V100 card of that time.</Prose>
<Prose><strong>Deeper: spend questions where they matter.</strong> Most of a ray is empty air or lies behind a wall. NeRF therefore looks twice. A first network is asked at 64 places. Its weights say where light stops. The second network is asked at those 64 places and at 128 more, drawn in proportion to these weights. With the weights of the hand ray, eight evenly spread draws land at 1.34, 2.51, 2.63, 2.75, 2.87, 2.99, 3.38 and 3.79: one in the mist, five in the post, two in the wall, none in the gap.</Prose>
<Prose><strong>Deeper: why the waves work.</strong> For a very wide network, training acts like comparing a new input with the samples through a fixed similarity, called a kernel. Without waves this similarity is broad, and fine patterns are learned extremely slowly. The waves make it narrow, and <M>{"L"}</M> sets how narrow. If it is narrower than the spacing of the samples, nothing connects neighbours, and the network invents values between them. Tancik and colleagues (2020) work this out.</Prose>

<H2>{"7. Draw blobs instead of asking points"}</H2>
<Prose>A ray asks hundreds of times, and most answers are “nothing here”. Turn the question round. Keep a list of the things that are there, and draw each one onto the picture. This is <strong>3D Gaussian splatting</strong> (2023).</Prose>
<Prose>The things are soft blobs, called <strong>splats</strong>. On our floor plan a splat has a centre, two widths, a turn, a colour and a <strong>peak opacity</strong>: how much light it stops at its middle. Away from the middle this falls off as a Gaussian bell. In space there are three widths and a turn about three axes, which is usually stored as four numbers.</Prose>
<EllipseFigure />
<H3>{"The shadow of a splat"}</H3>
<Prose>What does one splat look like in a picture? Use camera directions: X to the right, Z ahead. The camera has <M>{"f=64"}</M> and its middle pixel is 31.5. A splat stands at <M>{"(X,Z)=(0.5,4)"}</M>, with widths 0.5 across the view and 0.1 along it. Its centre lands at</Prose>
<Equation label="Where the centre lands">{"u=f\\,\\frac{X}{Z}+31.5=64\\times\\frac{0.5}{4}+31.5=39.5"}</Equation>
<Prose>For the width, ask how far <M>{"u"}</M> moves if a point of the splat moves a little. A unit of X moves it by <M>{"f/Z=16"}</M> pixels. A unit of Z moves it by <M>{"-fX/Z^2=-2"}</M> pixels. So a width of 0.5 in X gives 8 pixels, and a width of 0.1 in Z gives 0.2. The two are independent, so their squares add:</Prose>
<Equation label="Width of the bell">{"\\sqrt{(16\\times0.5)^2+(2\\times0.1)^2}=8.00\\text{ pixels}"}</Equation>
<ShadowFigure />
<Prose>With the long side along the view, the same sum gives <M>{"\\sqrt{(16\\times0.1)^2+(2\\times0.5)^2}=1.89"}</M> pixels. A thin sheet seen from its edge almost disappears.</Prose>
<Prose><strong>Deeper: with matrices.</strong> Put the squared widths into the covariance matrix <M>{"S"}</M> of the splat, turned as the splat is turned, and the two slopes into <M>{"J=(16,-2)"}</M>. Then the squared width in the picture is <M>{"JSJ^\\top"}</M>. In space <M>{"J"}</M> has two rows, one for <M>{"u"}</M> and one for <M>{"v"}</M>, and the result is a 2 × 2 matrix: an ellipse. The papers write <M>{"\\Sigma"}</M> for <M>{"S"}</M>.</Prose>
<Prose>This shadow is an approximation. A camera divides by Z, and the formula replaces that by its slopes at the centre. For a splat that is small compared with its distance the difference is small. Up to a width of a fifth of the depth, the bell in our picture has the right width within about 2%, and its middle is off by less than a tenth of that width. Now bring a round splat of width 0.3 to <M>{"(0.4,1)"}</M>, close to the camera. The formula says that the middle 68% of it covers pixels 36.4 to 77.8 of a row that never ends. Projecting 400,000 points drawn from it gives 38.0 to 81.4. The real shadow is lopsided, and the parts of a splat that reach behind the camera have no shadow at all.</Prose>
<H3>{"Sort, then blend"}</H3>
<Prose>Several splats cover one pixel. Each stops some of the light. Put them in order from near to far, and use section 3 again:</Prose>
<Equation label="Blending splats">{"g=\\sum_i T_i\\,o_i\\,g_i+T_{\\text{left}}\\,g_{\\text{back}},\\qquad T_i=\\prod_{j<i}(1-o_j)"}</Equation>
<Prose>At pixel 35.5 a near, light splat stops <M>{"o_A=0.364"}</M> at grey 0.9, and a far, dark one stops <M>{"o_B=0.775"}</M> at grey 0.2. The background has 0.92. Near first gives</Prose>
<Equation label="Near splat first">{"\\begin{aligned}&0.364\\times0.9+0.636\\times0.775\\times0.2\\\\&\\quad+0.636\\times0.225\\times0.92=0.558\\end{aligned}"}</Equation>
<Prose>With the dark splat first it would be 0.360. Where only one of them reaches the pixel, the order makes no difference. When does it matter for five splats at once?</Prose>
<SplatLab />
<Prose>From 90° and 270° the splats stand side by side, and any order gives the same picture. Along the row, at 0° or 180°, the wrong order changes half of it.</Prose>
<H3>{"The same rule, with three differences"}</H3>
<Prose>Once the opacities and the order are given, a ray through fog and a stack of splats are the same sum. How they get there differs.</Prose>
<ul><li><strong>Where the opacity comes from.</strong> In fog it grows with the length of the path. A blob of fog with peak density 2 and widths 0.5 and 0.1, crossed through its middle, stops 92% of the light along its long side and 39% across. A splat stores one peak, the same from every side.</li>
<li><strong>The order.</strong> Along a ray it is exact. Splats are sorted once per picture by the depth Z of their centres. When the camera turns on the spot, this order can flip: centres at <M>{"(0.9,2.0)"}</M> and <M>{"(-0.2,2.1)"}</M> change places after a turn of 10°, though neither has moved. If they overlap, the colour jumps. This is called popping. (Some viewers sort by distance, which a turn cannot change. Walking still can.)</li>
<li><strong>Overlap.</strong> Fog that shares a place is mixed there. Overlapping splats are laid one behind the other, as if each were a thin sheet.</li></ul>
<Prose>Fitting works as before. Project, sort, blend, compare, and push the error back to the centres, widths, turns, opacities and colours. The sort order itself has no slope, but everything else does. Splats usually start at the 3D points that were found together with the camera poses, and during the fit the program adds new ones and removes useless ones. Section 8 shows how.</Prose>
<Program file="one_splat.py" />
<Output file="one_splat.py" />

<H2>{"8. Deeper: add, split and remove"}</H2>
<Prose>Gradient descent can move a splat and stretch it, but it cannot make a new one. If the start has too few, some places stay badly covered. How can a program notice?</Prose>
<Prose>Look at the slope of the error for the splat’s place <em>in the picture</em>. If a region is badly covered, the splats near it are pulled from view after view. Their centres cannot satisfy everyone, so the pull stays large. That is the signal. What to do next depends on the size.</Prose>
<ControlFigure />
<ul><li><strong>Copy</strong> a small splat with a large pull. Something is missing beside it.</li>
<li><strong>Split</strong> a large splat with a large pull. It covers detail it cannot show. Two new ones get their centres from the old bell, and widths divided by 1.6.</li>
<li><strong>Remove</strong> a splat that has become almost clear.</li></ul>
<Prose>This is <strong>density control</strong>. The paper’s program does it every 100 steps for the first half of its 30,000 steps. From time to time it also lowers all opacities, so that every splat has to earn its place again. Ours is simpler: 800 steps, a check every 50 steps from 100 to 450, and no lowering of opacities.</Prose>
<Table caption="16 training pictures, start with 30 splats at random places, in dB" headings={['Floor plan', 'Density control', 'Splats at the end', 'Training pictures', 'New places', 'Nearest picture']} rows={[
  ['first', 'no', '30', '20.9', '19.7', '15.2'], ['first', 'yes', '130', '27.7', '22.3', '15.2'], ['second', 'no', '30', '21.1', '19.7', '15.1'], ['second', 'yes', '144', '26.7', '21.4', '15.1'],
]} />
<Prose>Each fit was run once, from one random start. On both floor plans the fit with control is better, by 2.6 and 1.7 dB. All four beat the mix of two pictures, which scores 16.3 dB on either plan. But the fit with control also has over four times as many splats, so this does not show that its places are better than 130 splats spread at random from the start. It shows that a poor start with 30 can be repaired on the way. In the first fit most splits happened early, at steps 100 and 150, and copies did the rest.</Prose>
<Program file="fit_splats.py" />
<Output file="fit_splats.py" />
<Prose>The thresholds are hand-made rules. A later method (Kheradmand and colleagues, 2024) treats the splats as samples instead: it adds a little noise and moves dead splats to places where they are useful.</Prose>

<H2>{"9. Side by side, and an honest test"}</H2>
<Table caption="What the two methods keep and do" headings={['Aspect', 'NeRF', 'Splats']} rows={[
  ['The scene is', 'the weights of a network', 'a list of blobs'],
  ['Numbers', 'about 5 MB, whatever the scene', '59 per splat: 3 centre, 3 widths, 4 turn, 1 opacity, 48 colour by direction'],
  ['To draw a picture', 'hundreds of questions for every pixel', 'project each splat once, sort once, blend where they land'],
  ['To remove a chair', 'hard: every weight takes part everywhere', 'easier: delete its splats, then fill the hole'],
  ['Needs to start', 'poses', 'poses, and usually points'],
]} />
<Prose>The middle row explains the speed. Empty space costs a ray many questions and costs a list of splats nothing. How much that matters was measured in the paper that introduced splatting. All rows are from Kerbl and colleagues, 2023, on the photographs of the Mip-NeRF360 collection. They ran on one A6000 card, except Mip-NeRF360, which was fitted on four A100 cards for 12 hours, counted here as 48.</Prose>
<Table caption="One paper, one set of scenes, hardware of 2023" headings={['Method', 'New views', 'Fitting', 'Pictures per second', 'Size']} rows={[
  ['Mip-NeRF360: a network', '27.69 dB', '48 h', '0.06', '8.6 MB'],
  ['INGP, two sizes: a stored grid with a tiny network', '25.30 and 25.59 dB', 'minutes', '9 to 12', '13 and 48 MB'],
  ['Splats, 30,000 steps', '27.21 dB', '42 min', '134', '734 MB'],
]} />
<Prose>Splats came close to the best network at a tiny part of its time. They paid with memory: 734 MB is about 3.1 million splats of 59 numbers, 4 bytes each. The middle row is a warning against a common shortcut. It also walks along rays, and it is still a hundred times faster than the network at the top, because reading a stored grid is cheaper than running a large network.</Prose>
<Prose>Our own programs say nothing about speed, memory, or millions of splats. Their scores do not rank the two methods either: the numbers of steps and parameters differ, and nobody tuned them equally.</Prose>
<H3>{"Which views did you test on?"}</H3>
<Prose>A <strong>held-out view</strong> is a photograph that the fit never saw. The usual rule holds out every eighth picture of a walk. Its neighbours on both sides are in the training set, a hand’s width away. That is an easy test. Ours is easy too: with 16 pictures, the new places lie on the same circle, on average 5.3° and 6.0° from a training picture on the two floor plans. One of them even fell almost exactly on a training place.</Prose>
<Prose>What happens when nobody photographed one side? We fitted the grid again to 16 pictures, all from one half of the circle, and scored the new places inside and outside that half apart.</Prose>
<Table caption="16 pictures from half the circle, in dB" headings={['Floor plan', 'New places', 'Fit', 'Nearest picture', 'Mix of two']} rows={[
  ['first', '16 inside', '22.3', '17.4', '18.7'], ['first', '8 outside', '17.1', '10.2', '11.1'], ['second', '13 inside', '21.9', '17.1', '19.1'], ['second', '11 outside', '13.8', '9.3', '10.1'],
]} />
<Prose>Again each fit has one random start. Outside, the fit falls by 5 and 8 dB. The mix falls by 8 and 9 dB, so the fit is still ahead of it there, by about 6 and 3.6 dB (the unrounded scores were subtracted). One average over all places would hide both facts. A score belongs to a set of views. If a test keeps to the path of the camera, it says nothing about the other side of the room.</Prose>
<Prose>The authors of Nerfbusters (2023) made the same point with real rooms. They filmed each scene twice, on two different walks, fitted one walk and tested on the other. A strong NeRF system reached 17.0 dB, counting only the parts that the first walk had seen. A model that was given both walks reached 26.0 dB on the same views. So when you read a score, ask how far the test views are from the training views, and what copying or mixing the nearest pictures would give.</Prose>
<H3>{"How large is the room?"}</H3>
<Prose>Multiply every length by 2.5: the room, the splats, and the places of the cameras. No pixel changes. For fog, divide the densities by the same factor, and no pixel changes either. Pictures alone cannot tell a room from a doll’s house. That is why this lesson says “units”. Metres need something else: one measured distance, a stereo pair, a depth sensor. If the poses came from <a href={vision('visual-slam-visual-odometry')}>Visual SLAM & Visual Odometry</a>, their unit is the unit of the scene.</Prose>

<H2>{"10. When it breaks"}</H2>
<Prose>Photographs of a real place break the assumptions of the fit. Here are three failures on our floor plan, with one that worked for comparison.</Prose>
<FailureFigure />
<Prose>All four rows look from the same new place, on the side that the half circle left out. Copying the nearest picture would give 10.2 dB in the first row, 10.0 in the second, and 17.3 in the last two.</Prose>
<H3>{"Wrong poses"}</H3>
<Prose>Everything so far trusted the poses. Now every camera is believed to look a little to the side, by a random angle drawn with a standard deviation of 1 degree. The pictures themselves are right. Then the splats are fitted as before.</Prose>
<Table caption="Splats from 16 pictures, in dB. The same two draws were used on both floor plans." headings={['Floor plan', 'Error of the poses (root mean square)', 'Training pictures', 'New places', 'Nearest picture']} rows={[
  ['first', 'none', '27.7', '22.3', '15.2'], ['first', '0.61°, 0.7 pixels', '22.1', '17.9', '15.2'], ['first', '0.94°, 1.1 pixels', '21.1', '17.3', '15.2'],
  ['second', 'none', '26.7', '21.4', '15.1'], ['second', '0.61°, 0.7 pixels', '21.9', '18.5', '15.1'], ['second', '0.94°, 1.1 pixels', '21.5', '17.0', '15.1'],
]} />
<Prose>Each row is one fit from one random start. Every one of the four fits with wrong poses lost several decibels, between 2.9 and 5.0. The mix of two pictures scores 16.3 dB on both plans. With right poses the splats lead it by 6.0 and 5.1 dB, with wrong ones by only 0.7 to 2.2. Look at the training column as well. With wrong poses the pictures contradict each other, so no scene can explain them all, and the training score falls too. With too few pictures it is excellent. That is how to tell the two apart.</Prose>
<Prose>Think of pose errors in pixels, not degrees. One degree is about one pixel in our tiny pictures. With a focal length of 1,000 pixels it is about 17. A real pose can also be wrong in three angles and in its position, while ours is wrong in one angle only. If poses are nearly right, they can be corrected together with the scene, by letting the error flow back into them too. BARF (2021) does this with blurred detail first, so that rough shapes line up before fine ones. The scene and all cameras can then drift together, so such work lines up the poses with the truth before it scores. Here nothing was corrected and nothing was lined up.</Prose>
<H3>{"Too few pictures, and floaters"}</H3>
<Prose>With few pictures, large parts of the room are seen by one or two cameras only. Fog can hang there and explain a pixel without being contradicted. Such a loose piece is a <strong>floater</strong>. Many hang right in front of a training camera, where they cover many pixels of one picture and none of any other. You notice them when you leave the path of the cameras. More pictures from other sides remove them. A penalty on density close to the cameras helps, as FreeNeRF (2023) shows, and so does a guess of the depth from <a href={vision('depth-estimation-monocular-3d-understanding')}>Depth Estimation & Monocular 3D Understanding</a>. A guess fills a gap; it does not measure it.</Prose>
<H3>{"The scene does not play along"}</H3>
<Table caption="The rule that is broken, what you see, and what people do" headings={['Trouble', 'What you see', 'Common repair']} rows={[
  ['Shiny things', 'glowing fog where there is no lamp', 'describe the colour by the mirrored direction (Ref-NeRF, 2021)'],
  ['Glass and water', 'light bends or splits, and a straight ray through fog cannot do that', 'mask it, or model the bending'],
  ['People and leaves that move', 'ghosts: half-clear copies in several places', 'mask them, or bend every picture back to one common scene (Nerfies, 2020)'],
  ['Changing light, automatic exposure', 'coloured haze near the cameras that shifts the tone of single pictures', 'fix the exposure; give each picture its own small set of colour numbers (NeRF in the Wild, 2020)'],
]} />
<Prose>In each row the fit does what it was told. It explains the pictures, and it uses fog, floaters and coloured paint where the true cause is not in its vocabulary. The floor plan has none of these troubles: it stands still, has matt paint and even light. It also knows its background.</Prose>
<H3>{"What people use, December 2026"}</H3>
<ul><li>For many photographs of one still scene, the usual chain is still: find the poses, for example with COLMAP, then fit splats or a NeRF for this scene.</li>
<li>Splats have a common file format. The Khronos Group has ratified an extension of glTF for them, so different viewers can read the same scene.</li>
<li>One-pass networks take pictures without poses. AnySplat (2025) returns cameras and splats directly. Depth Anything 3 (2025) returns depth, rays and cameras; it gives splats only through an extra part that is trained afterwards. These are preprints with their authors’ own scores. AnySplat’s authors name skies, highlights, thin structures, changing light and moving scenes as weak points.</li>
<li>A survey of such methods (October 2026) still lists strict tests, memory and large scenes as open problems.</li></ul>
<Prose>With a graphics card you would not write the drawing step yourself. The library <Id>gsplat</Id> offers it as one function. We did not run this example; it follows the library’s documentation, read in December 2026.</Prose>
<CodeBlock language="python" title="Not run here">{`from gsplat import rasterization

pictures, opacity, extra = rasterization(
    means, quats, scales, opacities, colors,   # one row per splat; quats start with w
    viewmats,                                  # world to camera, one 4 x 4 per camera
    Ks, width, height)                         # Ks: one 3 x 3 per camera`}</CodeBlock>
<Prose>Two traps wait at this border. A library may want the matrix from world to camera while you hold the one from camera to world. And axes differ: NeRF’s first program looks along −Z with Y up, so Y and Z of Camera Geometry change sign. It also leaves out the half pixel, which shifts every ray a little.</Prose>
<H3>{"The place may belong to someone"}</H3>
<Prose>A scene is more than its photographs. A visitor can walk behind the desk and read what lies there, or look through the window at a neighbour. Faces, screens, letters, family pictures and number plates come along by accident. Before you capture, ask the people who live or work there, and say where the scene will be stored and who can open it. Clear away what should not be seen. Blur or mask in the <em>photographs</em>, before the fit: what is once in the splats is hard to take out again. Then look at the result from places where no camera stood.</Prose>
<Prose>Do not rely on automatic blurring alone. In 2020 the company Matterport removed its face blurring from its app. In a scan of an empty home it had blurred the Black members of a family in the photographs on the wall, and not the white ones. As for rules, we found no guidance from a data-protection office written for scans of rooms. The general rules on personal data and photographs still apply; ask someone who knows those of your country.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Three pieces — core"}</H3>
<Prose>A ray crosses three pieces with lengths 0.5, 1 and 0.5, densities 1, 0.5 and 4, and grey levels 0.1, 0.6 and 0.9. The background is black. (a) Compute the weights, the light that is left, and the pixel. (b) You may double the density of one piece. Which choice makes the pixel darkest, and why? (c) Replace all three by one even piece of length 2 that lets the same share of light through. What density does it need?</Prose>
<details><summary>Hint</summary><Prose>For (c) you do not need the weights.</Prose></details>
<details><summary>Solution</summary><Prose>(a) The pieces stop 0.393, 0.393 and 0.865 of what arrives. 1, 0.607 and 0.368 arrive. The weights are 0.393, 0.239 and 0.318, and 0.050 is left. The pixel is <M>{"0.039+0.143+0.286=0.469"}</M>. (b) The first: the pixel falls to 0.324. This piece is dark, and it stands in front, so it also takes light from the brighter ones. Doubling the second gives 0.443, because it hides the bright third piece. Doubling the third gives 0.508. (c) What counts is the sum of density times length: <M>{"0.5+0.5+2=3"}</M>. Over length 2 that is a density of 1.5. The colour would of course be different.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. A robot and a fence — core"}</H3>
<Prose>A robot reads distances from a fitted scene. It looks through a wire fence at 2 m towards a house at 10 m. For one pixel the fence has weight 0.4 and the house 0.6. (a) What is the mean distance, and what is really there? (b) What is the median distance? What happens to both numbers if the fence gets weight 0.52? (c) The robot must not drive into the fence. Which number should it use?</Prose>
<details><summary>Hint</summary><Prose>One pixel can see two things. Must the answer be one number?</Prose></details>
<details><summary>Solution</summary><Prose>(a) <M>{"0.4\\times2+0.6\\times10=6.8"}</M> m, where there is only air. (b) 10 m. With 0.52 the mean moves gently to 5.84 m, and the median jumps to 2 m. The median names a place where light really stops, though that can be a floater, and it can switch between neighbouring pixels. (c) Neither. For safety, ask for the first distance by which some small share of the light, say 10%, has stopped. That is 2 m in both cases. The share is a choice: too small, and thin haze will stop the robot too.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. A needle in the picture — core"}</H3>
<Prose>A camera has <M>{"f=100"}</M> and middle pixel 49.5. A splat stands at <M>{"(X,Z)=(-1,5)"}</M> with widths 0.4 and 0.05. (a) Where does its centre land? (b) How wide is it in the picture if its long side lies along X? (c) How must you turn it to make it as narrow as possible, and how narrow does it get?</Prose>
<details><summary>Hint</summary><Prose>For (c), along which direction can a point move without moving in the picture?</Prose></details>
<details><summary>Solution</summary><Prose>(a) <M>{"100\\times(-0.2)+49.5=29.5"}</M>. (b) The slopes are <M>{"f/Z=20"}</M> and <M>{"-fX/Z^2=4"}</M>. So <M>{"\\sqrt{(20\\times0.4)^2+(4\\times0.05)^2}=8.00"}</M> pixels. (c) Point its long side at the camera, along <M>{"(-1,5)"}</M>. Moving along the ray changes no pixel: <M>{"20\\times(-1)+4\\times5=0"}</M>. Only the short side counts, <M>{"0.05\\times\\sqrt{20^2+4^2}=1.02"}</M> pixels. Turning the long side along Z is not enough, because the splat stands to the left.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Two bad reports — core"}</H3>
<Prose>Two teams fitted scenes of similar rooms. Each reports PSNR on its own pictures.</Prose>
<Table caption="Scores in dB" headings={['Team', 'Training pictures', 'Held-out pictures', 'Copying the nearest']} rows={[['A', '41', '17.0', '16.4'], ['B', '22', '20.1', '16.8']]} />
<Prose>(a) What is the most likely trouble of each team? (b) Name a second explanation for B. (c) Which single measurement would you ask of each team next? (d) Team A plans to train four times as long. What will happen?</Prose>
<details><summary>Hint</summary><Prose>Which of them can explain its own training pictures?</Prose></details>
<details><summary>Solution</summary><Prose>(a) A explains its pictures almost perfectly and gains 0.6 dB over copying: too few pictures, or pictures from too few sides. B cannot even explain its training pictures, which points to something that contradicts itself, such as wrong poses, movement or changing light. (b) The scene may simply be too coarse: too few splats or too few steps. (c) A: where the cameras stood, and how far the held-out views are from them. B: the pixel error of the pose finding, or a picture of the remaining error. If the poses are wrong, the error sits at all edges, and more at near things. If one person walked through, it sits in one place. Fitting longer also separates the two explanations. (d) The training score rises further. The held-out score hardly gains and may fall, because nothing new limits the empty space.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. “Walk freely through your new flat” — core"}</H3>
<Prose>A company films a flat with one slow walk along the walls, holds out every eighth frame, and reports 29 dB. It advertises free walking through the flat. Design a test that fits this promise. Say how you choose the test places, what you compare with, how you treat places that the walk never saw, and what you print besides one average.</Prose>
<details><summary>Hint</summary><Prose>What will a visitor do that the person with the camera did not?</Prose></details>
<details><summary>Solution</summary><Prose>Take a second set of photographs on another day’s walk: across the middle of rooms, at other heights, looking back, close to furniture. Choose the places before seeing any result, and find their poses in the same frame as the first walk without using them for the fit. Compare with copying the nearest training frame and with mixing the two nearest, on the same views, and with a model fitted to both walks, which shows what was reachable. Mark the pixels that the first walk never saw. Score the seen part and report the size of the unseen part, since a visitor will see both. Print the score against the distance from the first walk, the worst views and not only the mean, and several flats. The 29 dB then stands for one thing only: staying on the path.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. One wrong line — main task, code"}</H3>
<Prose>This renderer runs without an error message, and its pictures look plausible, only a little dark. It contains one fault. Do not search the code first. Write down at least three rays whose pixel you know without a calculation, or from another argument. Run them, find the fault from what fails, and repair it.</Prose>
<Program file="broken_ray.py" />
<details><summary>Hint</summary><Prose>What must happen for an empty ray, for a solid wall, and for one even piece that you cut in two?</Prose></details>
<details><summary>Solution</summary><Program file="broken_ray_solution.py" /><Output file="broken_ray_solution.py" /><Prose>The solid wall is black, so its weight is zero, although it stops everything. The weights use the light that is left <em>after</em> each piece instead of the light that arrives. The empty ray does not show the fault, because it has no weights: one passed test is not enough. The third case is a good one to remember. If fog and background share one colour, every correct renderer returns that colour, whatever the densities are.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. A mirror on the wall — deeper"}</H3>
<Prose>A large mirror hangs on a wall. You photograph the room, always from in front of the mirror, and fit a NeRF. New views from in front look convincing, mirror included. (a) A lamp hangs 2 m in front of the mirror. Where exactly does the fog put its reflection, which way round is the reflected room, and why does this satisfy all the photographs? (b) What density must it give to the mirror itself? (c) Which new view shows the mistake at once? (d) You also photograph the other side of that wall, from the next room. What will the fit do now?</Prose>
<details><summary>Hint</summary><Prose>Two cameras see the same reflected lamp. Where do their straight rays cross?</Prose></details>
<details><summary>Solution</summary><Prose>(a) 2 m behind the mirror, straight across from the real lamp. The whole room appears as a copy with front and back swapped, as deep behind the glass as the real room is in front. Light turns at the mirror so that it seems to come from that one point, so the straight rays of all cameras towards the reflected lamp cross there. For all views from in front, this is a perfect explanation with one colour per place. (b) Almost none, so that the rays pass through. Only the frame is solid. (c) A view from behind or beside the wall. It shows a second room where there should be the back of a wall, or a neighbour’s flat. (d) Now rays from the other side cross the copied room and must show something else. No fog with one colour per place satisfies both. Expect haze behind the mirror, or, if the colour may depend on the direction, glowing paint on the mirror surface: the second cause of section 5.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. Scan the workshop — deeper"}</H3>
<Prose>You are asked to capture a shared workshop with 12 regular users, so that a safety trainer can show it online. Machines are polished steel, one wall is a window, and a whiteboard is full of names. Write a plan of one page: consent, preparation, path of the camera, check of the result, storage and removal. For each step, name one thing that could go wrong and how you would notice it.</Prose>
<details><summary>Hint</summary><Prose>Go through section 10 twice: once for the picture, once for the people.</Prose></details>
<details><summary>Solution</summary><Prose>There are many good plans. Check yours for these points. <strong>Consent:</strong> all 12 know the purpose, the audience and how to object, and someone may say no without giving a reason; choose a time when nobody is in the room. <strong>Preparation:</strong> wipe the board, clear desks and screens, cover name plates and family pictures; keep one measured length in view for the scale. <strong>Path:</strong> several heights and rings that overlap, close-ups of the machines, fixed exposure, no direct sunlight; the polished steel and the window will still fail, so plan to mask the view outside. <strong>Check:</strong> hold out a second walk; look from places where no camera stood, for floaters as well as for names, faces and what lies behind desks; let one of the users look too. <strong>Storage and removal:</strong> say who can open it, delete the photographs or keep them locked, set a date for removal, and give a contact. If someone objects later, mask the pictures and fit again; deleting a few splats leaves traces. A plan is weak if it checks only how good the pictures look.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="https://visionbook.mit.edu/nerf.html">Torralba, Isola and Freeman, Foundations of Computer Vision, chapter 45</a>. Teaches radiance fields on a flat world like ours, then in space.</li>
<li><a href="https://arxiv.org/abs/2209.02417">Tagliasacchi and Mildenhall, Volume Rendering Digest (for NeRF)</a>. A few pages with the full derivation of section 3.</li>
<li><a href="https://docs.nerf.studio/quickstart/custom_dataset.html">nerfstudio, Using custom data</a>. From your own photographs to a fitted scene, including a separate walk for testing. It needs a graphics card.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/2003.08934">Mildenhall and colleagues (2020), NeRF</a>: the method, 64 + 128 places, 10 and 4 pairs of waves, times and size, the comparison without waves and without direction. <a href="https://github.com/bmild/nerf">Its first program</a>: axes and the missing half pixel.</li>
<li><a href="https://arxiv.org/abs/2308.04079">Kerbl and colleagues (2023), 3D Gaussian Splatting</a>: splats, projection, sorting, density control, and table 1 for all speeds.</li>
<li><a href="https://arxiv.org/abs/2010.07492">Zhang and colleagues (2020), NeRF++</a>: the ball that fits a bulldozer. <a href="https://arxiv.org/abs/2006.10739">Tancik and colleagues (2020)</a>: why waves help networks.</li>
<li><a href="https://arxiv.org/abs/2304.10532">Warburg and colleagues (2023), Nerfbusters</a>: two walks; averages over 12 scenes. <a href="https://arxiv.org/abs/2303.07418">Yang and colleagues (2023), FreeNeRF</a>: few pictures, floaters near the cameras.</li>
<li><a href="https://arxiv.org/abs/2104.06405">Lin and colleagues (2021), BARF</a>: poses corrected together with the scene. <a href="https://arxiv.org/abs/2402.00525">Radl and colleagues (2024), StopThePop</a>: popping. <a href="https://arxiv.org/abs/2404.09591">Kheradmand and colleagues (2024)</a>: splats as samples (abstract).</li>
<li><a href="https://arxiv.org/abs/2112.03907">Ref-NeRF</a> on shine, <a href="https://arxiv.org/abs/2011.12948">Nerfies</a> on movement, <a href="https://arxiv.org/abs/2008.02268">NeRF in the Wild</a> on changing light (abstract).</li>
<li><a href="https://arxiv.org/abs/2505.23716">AnySplat</a> and <a href="https://arxiv.org/abs/2511.10647">Depth Anything 3</a>, preprints; <a href="https://arxiv.org/abs/2604.14025">a survey of one-pass 3D methods</a>, version of October 2026.</li>
<li><a href="https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Khronos/KHR_gaussian_splatting">glTF extension for splats</a>, <a href="https://docs.gsplat.studio/main/apis/rasterization.html">gsplat’s drawing function</a>, and <a href="https://matterport.com/blog/we-are-changing-face-blurring-here-why">Matterport on face blurring</a> (10 July 2020). All read on 23 December 2026.</li>
<li><a href="/learn-code/nerf/data-provenance.md">About the data</a> and <a href="/learn-code/nerf/README.md">how to run the programs</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>In brief: a scene becomes something you can ask, or a list of blobs you can draw. Along a ray, each piece stops a share of the light that reaches it, and the shares give a colour and a distance. Because the colour has a slope for every number in the scene, photographs can shape it. They do not decide everything. Few pictures leave room for wrong shapes, and paint that follows the direction leaves room for any shape. New views, far enough from the old ones, are the test, and copying or mixing the nearest pictures gives the scores to beat.</Prose>
<Prose>You have the essentials if you can, without the page: compute weights, pixel and leftover light for a ray of three pieces; explain why a perfect training score proves no shape, and name both causes; say what sines and cosines change and when they harm; find the middle and the width of a splat in a picture; say what NeRF and splats share and where they differ; and tell wrong poses from too few pictures by two scores. Given photographs of a room with poses, plan a test that deserves trust, and say what the result does not show.</Prose>
<Prose><a href={vision('visual-slam-visual-odometry')}>Visual SLAM & Visual Odometry</a> finds the poses that were given here. <a href={vision('depth-estimation-monocular-3d-understanding')}>Depth Estimation & Monocular 3D Understanding</a> asks what one picture can say about distance when there are few. <a href={lesson('3d-generation-text-to-3d-score-distillation-sampling', 'generative-models')}>3D Generation (Text-to-3D, Score Distillation Sampling)</a> fits the same kind of scene when there are no photographs at all, only a description.</Prose></section>
</div> };
