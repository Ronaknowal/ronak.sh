import { Prose, H2, H3 } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { Table } from '../../components/lesson-labs/optical-flow-reading-flow/FlowShared.jsx';
import { ConstraintFigure, FramesFigure, GhostFigure, GridFigure, KernelFigure, PyramidFigure, RaftFigure, RoundTripFigure, SliceFigure, SlopeFigure, UpdatesFigure, VotesFigure, WorldFigure } from '../../components/lesson-labs/optical-flow-reading-flow/FlowFigures.jsx';
import { LookupLab, ReachLab, RoundTripLab, WindowLab } from '../../components/lesson-labs/optical-flow-reading-flow/FlowLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/optical-flow/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file }) => <RemoteCodeBlock source={files + file + '.stdout.txt'} filename={file + '.stdout.txt'} language="output" />;
const Equation = ({ children, label = 'Equation' }) => <div className="neural-equation" tabIndex={0} role="region" aria-label={label}><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, module, hash = '') => `/learn/path/full-curriculum/${id}?module=${module}${hash}`;
const math = (id, hash = '') => lesson(id, 'math-foundations', hash);
const deep = (id, hash = '') => lesson(id, 'deep-learning-fundamentals', hash);
const vision = (id, hash = '') => lesson(id, 'nlp-cv-multimodal', hash);
const images = hash => vision('digital-images-sampling-color-geometric-transforms', hash);
const video = hash => lesson('video-generation-architectures-training', 'generative-models', hash);

export default { title: 'Optical Flow & Video Understanding', readTime: '~100 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="of-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="A picture as an array and how to read it between pixels, partial derivatives, the eigenvalues of a symmetric matrix, and (from section 8 on) convolutional networks. No experience with video is assumed.">Two pictures show a coffee cup on small stones, a moment apart. Your eye says at once that the cup slid to the right and the ground slipped a little to the left. The arrays say only that most of 19,200 numbers changed. In this lesson you will turn “which numbers changed” into “what went where”, for every pixel, and learn to notice when the answer cannot be trusted.</LessonIntro>
<Prose opening="exploration">The scene is made from two photographs, so the motion of every pixel is known exactly and each method can be marked right or wrong. The first lab computes in your browser; the other three show saved runs of the programs on this page.</Prose>
<Prose opening="route">First pass: sections 1 to 9 without the parts marked “deeper”, with practice 1 to 4. Section 10, the deeper parts and practice 5 to 8 complete the full route.</Prose>

<H2>{"1. A moving picture, measured"}</H2>
<Prose>Here are the two pictures. We call them <strong>frame 1</strong> and <strong>frame 2</strong>, <M>{"I_1"}</M> and <M>{"I_2"}</M>.</Prose>
<FramesFigure />
<Prose>Photographs: coffee cup by Rachel Michetti (CC0) and gravel from CC0Textures (CC0), both as shipped with scikit-image. They are used in all pictures of this scene and in the first lab. All motion that we make on this page is a plain slide: nothing turns, grows, bends or changes its light, except where a test says so.</Prose>
<Prose>The answer we want is one arrow per pixel of frame 1: this piece of the picture is now over there. The whole set of arrows is called <strong>optical flow</strong>. At the pixel <M>{"(u,v)"}</M> we write it</Prose>
<Equation label="Flow at one pixel">{"\\begin{gathered}D(u,v)=(dx,dy),\\\\ (u,v)\\text{ in }I_1\\\\ \\downarrow\\\\ (u+dx,\\,v+dy)\\text{ in }I_2.\\end{gathered}"}</Equation>
<Prose>Both numbers are in pixels; <M>{"dx"}</M> is positive to the right and <M>{"dy"}</M> is positive downwards. On the cup <M>{"D=(6,2)"}</M>, on the stones <M>{"D=(-1,0)"}</M>. Positions are index coordinates: whole numbers sit at pixel centres, and the array is read <Id>I[v, u]</Id>, row first (<a href={images('#4-where-is-a-pixel-edge-and-index-coordinates')}>Digital Images</a> explains why). Papers often call the flow itself <M>{"(u,v)"}</M>, so check which meaning a formula uses. They also like to draw it as colour: the hue gives the direction and the strength gives the length.</Prose>
<H3>{"Motion in the picture is not motion in the world"}</H3>
<Prose>A camera records brightness, not objects. Three cases show how far apart the two can be.</Prose>
<WorldFigure />
<Prose>A perfectly plain ball turns, and no pixel changes. The ball rests while the lamp moves, and its shading slides across the picture. The front of a barber’s pole turns to the left, and its stripes, which run up to the right, seem to climb. The projection of the real movement onto the picture is called the <strong>motion field</strong>. Optical flow is the movement of the brightness pattern. For a textured object in steady light the two nearly agree, which is why flow is useful; they are still different things, and only the second can be read from the pictures.</Prose>
<Prose>Flow is also not speed. A nearby cyclist and a distant train can have the same flow, because the camera divides by distance (<a href={vision('camera-geometry-calibration-stereo-vision')}>Camera Geometry, Calibration & Stereo Vision</a>). And when the camera itself moves, everything flows. If it only turns, the flow does not depend on distance; if it travels, near things flow faster than far ones.</Prose>
<Prose>What is flow for? Steadying a shaky film, filling in missing frames, finding the part that moves on its own, following a point, estimating how a robot travels. This lesson covers motion between frames and following points through a clip. Naming what happens in a clip, such as “a person waves”, belongs to <a href={vision('pose-estimation-action-recognition')}>Pose Estimation & Action Recognition</a>.</Prose>
<H3>{"Which picture does an arrow belong to?"}</H3>
<Prose>This question causes many bugs, so settle it now. The arrow is stored at a pixel of frame 1 and points to a place in frame 2, which need not be a pixel centre.</Prose>
<GridFigure />
<Prose>That lets us undo the motion. For every pixel of an empty picture shaped like frame 1, read frame 2 at the place where the arrow ends, between pixels if necessary, and write the value down. This is called <strong>warping frame 2 back to frame 1</strong>. The arrow points forwards while the picture comes back, exactly the <a href={images('#7-one-matrix-for-every-move')}>“read backwards”</a> rule of geometric transforms: every output pixel gets one value and no holes appear. If the flow is right, the result looks like frame 1.</Prose>
<Program file="moving_scene.py" />
<Output file="moving_scene.py" />
<Prose>With the exact flow, frame 2 read back differs from frame 1 by 1.3 grey levels on average over the visible pixels, about what the added noise leaves; without it the difference is 26. “Visible” and “hidden” will become important in section 5. First we need the flow itself, from nothing but the two arrays.</Prose>

<H2>{"2. Same brightness, new place"}</H2>
<Prose>We need something that stays the same while the piece moves. The simplest candidate is its brightness:</Prose>
<Equation label="Brightness constancy">{"I_2(u+dx,\\,v+dy)=I_1(u,v)."}</Equation>
<Prose>This is <strong>brightness constancy</strong>. It is a statement about the world, not mathematics: it fails when the light changes, when a shiny surface turns, and when the piece is covered.</Prose>
<Prose>Take one row of pixels first. The brightness rises by 4 grey levels per pixel to the right. Then the pattern moves, and at one fixed pixel the brightness has dropped by 2.</Prose>
<SlopeFigure />
<Prose>A pattern that rises to the right and moves to the right brings darker values to our pixel. A drop of 2 on a slope of 4 means a move of <M>{"2/4=0.5"}</M> pixel. So the change at a fixed pixel is minus the slope times the move. That is the whole idea, and it needs the slope to stay the same along the move.</Prose>
<Prose>In a picture there are two slopes. Write <M>{"I_u"}</M> and <M>{"I_v"}</M> for the change in grey level per pixel to the right and downwards, and <M>{"I_t=I_2(u,v)-I_1(u,v)"}</M> for the change <em>at the same pixel</em>. For a small move, replace <M>{"I_2"}</M> near <M>{"(u,v)"}</M> by its <a href={math('multivariate-calculus-gradients', '#2-build-one-local-model-for-every-small-move')}>local linear model</a>:</Prose>
<Equation label="The linear brightness equation, derived">{"\\begin{gathered}I_2(u+dx,v+dy)\\approx I_2(u,v)+I_u\\,dx+I_v\\,dy,\\\\ I_2(u,v)+I_u\\,dx+I_v\\,dy=I_1(u,v),\\\\ I_u\\,dx+I_v\\,dy+I_t=0.\\end{gathered}"}</Equation>
<Prose>The first line is an approximation: it is good while the move is short compared with the details of the picture. (It uses the slopes of frame 2. For a small move those of frame 1 are nearly the same, and we will use them.) The second line is the assumption about the world. Keep the two apart, because they are repaired differently: a long move needs a better search, a changed light needs a different thing to compare.</Prose>
<H3>{"One equation, two unknowns"}</H3>
<Prose>One pixel gives one equation for <M>{"dx"}</M> and <M>{"dy"}</M>. All its solutions lie on a line. Suppose the brightness rises towards the lower right, 30° below “right”, and the pixel says that the pattern moved 0.87 pixel in that direction.</Prose>
<ConstraintFigure />
<Prose>Only the part of the motion <em>along the slope</em> is fixed: the short arrow, <M>{"|I_t|/\\sqrt{I_u^2+I_v^2}"}</M> pixels long, sometimes called <strong>normal flow</strong>. Any amount of sliding along the edge can be added. This is the <strong>aperture problem</strong>, named after the hole through which one looks: a straight edge behind a small hole looks the same for all of these motions.</Prose>
<Prose>It is tempting to blame the method, so here is a direct test. A soft straight edge was drawn, moved by four different amounts on that line, and seen through a hole 21 pixels wide. The four second pictures were equal to within 0.0001 grey level. No method, however clever, can tell apart inputs that are the same. The one used here returned <M>{"(0.75,0.44)"}</M> each time, close to the shortest arrow.</Prose>
<Prose>The missing information has to come from somewhere else. The nearest place is the pixels next door.</Prose>

<H2>{"3. Let a window vote"}</H2>
<Prose>Assume that all pixels in a small window move together. Each contributes its own line, and the motion should lie on all of them.</Prose>
<VotesFigure />
<Prose>With noise the lines never meet in exactly one point, so take the <M>{"(dx,dy)"}</M> that misses them least, summing the squared misses over the window:</Prose>
<Equation label="What Lucas-Kanade minimises">{"\\sum_{\\text{window}}\\left(I_u\\,dx+I_v\\,dy+I_t\\right)^2."}</Equation>
<Prose>This is <a href={lesson('linear-logistic-regression', 'classical-ml', '#3-derive-a-fit-and-understand-its-geometry')}>least squares</a> with two unknowns. Setting both derivatives to zero gives two equations:</Prose>
<Equation label="The window equations">{"\\underbrace{\\begin{bmatrix}\\sum I_u^2&\\sum I_uI_v\\\\ \\sum I_uI_v&\\sum I_v^2\\end{bmatrix}}_{G}\\begin{bmatrix}dx\\\\dy\\end{bmatrix}=\\underbrace{-\\begin{bmatrix}\\sum I_uI_t\\\\ \\sum I_vI_t\\end{bmatrix}}_{h}"}</Equation>
<Prose>This is the method of Lucas and Kanade (1981). Try it with three pixels whose slopes <M>{"(I_u,I_v)"}</M> are <M>{"(4,0)"}</M>, <M>{"(0,2)"}</M>, <M>{"(4,2)"}</M> and whose changes <M>{"I_t"}</M> are −2, 2 and 0. Then <M>{"\\sum I_u^2=16+0+16=32"}</M>, <M>{"\\sum I_uI_v=8"}</M>, <M>{"\\sum I_v^2=0+4+4=8"}</M>, and <M>{"h=(8,-4)"}</M>:</Prose>
<Equation label="Three pixels solved">{"\\begin{bmatrix}32&8\\\\8&8\\end{bmatrix}\\begin{bmatrix}dx\\\\dy\\end{bmatrix}=\\begin{bmatrix}8\\\\-4\\end{bmatrix}\\;\\Rightarrow\\;(dx,dy)=(0.5,-1)."}</Equation>
<Prose>Check the third pixel: <M>{"4\\times0.5+2\\times(-1)+0=0"}</M>. All three agree.</Prose>
<H3>{"Is there enough texture here?"}</H3>
<Prose>Look at <M>{"G"}</M> alone. It contains no change over time, only the slopes of frame 1, so it can be judged <em>before</em> any motion is measured. Its two <a href={math('eigenvalues-eigenvectors')}>eigenvalues</a>, <M>{"\\lambda_1\\ge\\lambda_2"}</M>, say how strongly the window objects to an error in the best and in the worst direction.</Prose>
<ul>
<li><strong>Both small:</strong> a plain area. No motion is contradicted.</li>
<li><strong>One large, one small:</strong> an edge. The motion across it is certain, the motion along it is not.</li>
<li><strong>Both large:</strong> a corner or a rich texture. Every wrong motion shows.</li>
</ul>
<Prose>So the smaller eigenvalue answers the question. It is widely used as a <strong>corner score</strong>, an idea credited to Shi and Tomasi (1994): keep the points where it is largest and measure the flow there. Harris’s older score combines the two eigenvalues without computing them. From here on we divide <M>{"G"}</M> by the number of pixels, so that windows of different sizes can be compared.</Prose>
<Prose>Which motions fit what a window shows? The last picture of the lab tries every motion up to 3 pixels each way, with dx to the right and dy downwards. Bright means that the two windows agree under that motion. Begin with the saucer’s rim and turn the true motion. Then compare the plain saucer with the spoon, and try a larger window.</Prose>
<WindowLab />
<Prose>At the rim the bright region is a ridge along the edge: the window is sure about one direction only. On the plain saucer it is a broad patch, and what the method finds depends largely on noise; only the window of 21 pixels reaches enough texture to settle it. The spoon and the stones leave a single spot. The first number of the readout is the strength of evidence in the best direction, the second in the worst. (The lab moves the whole window by one arrow. The program in section 4 lets every pixel use its own current arrow, so the two can end differently where evidence is weak.)</Prose>
<Prose>Does the second number warn us in practice? The program below moves the whole coffee photograph by (1.5, −1), adds noise of 5 grey levels, and sorts all windows by their smaller eigenvalue. In the lowest tenth, 19% of the answers are wrong by more than half a pixel; in every other group at most 4% are. The typical error falls from 0.24 to 0.04 pixel. (With noise of 1 grey level the relation was faint, so the noise was raised to show it.)</Prose>
<H3>{"A larger window is not simply better"}</H3>
<Prose>A larger window collects more texture, but it assumes that more pixels move together. With windows of 7, 11 and 21 pixels, the mean error well inside the cup falls: 0.19, 0.12, 0.03 pixel. Meanwhile the share of windows that contain cup <em>and</em> stones grows from 9% to 14% to 28%, and those are wrong by about 3 pixels whatever the size. One vector cannot describe two motions. Methods that fit a slope of motion inside the window, or several motions at once, soften this but do not remove it.</Prose>
<FlowCheck prompt={<>A window has the eigenvalues 520 and 3. Its flow is reported as (2.0, 0.5). Which part of that answer would you trust?</>}><Prose>The part along the eigenvector of 520, that is, across the edge. The part along the edge rests on almost no evidence, and a little noise could change it by a lot.</Prose></FlowCheck>

<H2>{"4. When the motion is longer than the slope"}</H2>
<Prose>The cup moves by more than 6 pixels, but the linear model is good only near the starting point. On the stones, one solution of the window equations gets every window within half a pixel for a move of (1, 0.5), and none for (2, 1).</Prose>
<H3>{"Correct, then look again"}</H3>
<Prose>The first answer is usually better than none. So use it: warp frame 2 back with the current flow, measure the change that is <em>left</em>, solve again, and add the correction. Each round starts closer. With ten rounds, moves of up to about 3 pixels are found.</Prose>
<Prose>Beyond that, repeating does not help. The search walks downhill in brightness difference, and it can only reach the valley it starts in. Lucas and Kanade put a number on it: for a wave of brightness, the start must be less than half a wavelength away. Further off, the nearest crest is the wrong one.</Prose>
<H3>{"Make the motion shorter: a pyramid"}</H3>
<Prose>Halve both pictures and a move of 6 pixels becomes 3. Halve again and it is 1.5, short enough to find from zero.</Prose>
<PyramidFigure />
<Prose>This stack of smaller and smaller copies is a <strong>pyramid</strong>. Solve at the smallest size, double the arrows (they are measured in pixels, and the pixels have halved), use them as the starting point one size up, and correct. The shrinking must blur first, or fine texture turns into false patterns (<a href={images('#when-a-move-shrinks-average-first')}>average first</a>). OpenCV’s <Id>pyrDown</Id>, used here, blurs and keeps every second pixel, so small pixel <M>{"c"}</M> sits at large pixel <M>{"2c"}</M>.</Prose>
<Prose>How far can the search reach? The curve shows the typical estimate on the stones after every step, beginning at the smallest size.</Prose>
<ReachLab />
<Prose>Each extra level about doubles the reach: 3 pixels with one, 6 with two, 11 with three (there 71% of the windows still succeed), and all 12 with four. The numbers belong to this texture and this window of 11 pixels. When the reach is exceeded the curve does not stop near the truth; it settles on some other valley.</Prose>
<Prose>A pyramid adds no information. It only makes the first guess close enough, and it has a price: a small object can vanish at the small sizes. If it moves differently from its surroundings, its starting point is the motion of the surroundings, and the finer levels may never recover. Small, fast things are the classic failure of coarse-to-fine methods.</Prose>
<Program file="lucas_kanade.py" />
<Output file="lucas_kanade.py" />
<Prose>The last block compares our version with OpenCV’s <Id>calcOpticalFlowPyrLK</Id> on 200 corners. The answers typically differ by 0.005 pixel. For both, about a fifth of the points are wrong by more than a pixel; why each one fails was not studied. One way to fail, though, waits for every method. It shows when we look at a warped picture.</Prose>

<H2>{"5. Pixels with no answer"}</H2>
<Prose>Warp frame 2 back, using not an estimate but the exact flow. The result should be frame 1.</Prose>
<GhostFigure />
<Prose>There are two right rims. The cup is where it belongs, and beside it stands a ghost. The arrows of those stones are correct: each points one pixel to the left. But at that place frame 2 no longer shows stones. The cup has moved over them, and reading there returns cup.</Prose>
<Prose>These pixels are <strong>hidden</strong> (<strong>occluded</strong> in papers): visible in frame 1, covered in frame 2. Nothing in frame 2 matches them, so brightness constancy is false for them, and a method that searches for the best match will still return one. In our scene they are 2.9% of the pixels. For DIS, a fast patch-based method in OpenCV, they hold 65% of the total error.</Prose>
<Prose>How large that share is depends on the motion and on the ground. Over twelve other clips it ran from 5% to 71%. It was near 5% whenever the two motions differed by only one pixel, because then few pixels are hidden and those are wrong by less than a pixel. But for one and the same motion, 10 pixels apart, it was 71% on gravel, 28% on grass and 10% on brick: in all three the hidden pixels are wrong by 9 to 10 pixels on average, but on grass and brick DIS also makes many errors elsewhere.</Prose>
<H3>{"Go there and come back"}</H3>
<Prose>Without the exact answer, how can we find them? Compute the flow twice, from frame 1 to 2 and from 2 to 1. Follow the first arrow, read the second flow where you land, and follow it home.</Prose>
<RoundTripFigure />
<Prose>Suppose first that both flows are exact. A visible stone goes one pixel left and comes back. A hidden stone goes one pixel left and lands on the cup. The cup’s arrow back is (−6, −2), so it ends 7 pixels to the left of home and 2 above. The distance from home is the <strong>forward-backward error</strong>:</Prose>
<Equation label="Forward-backward error">{"\\left\\|\\,D_{1\\to2}(u,v)+D_{2\\to1}\\big((u,v)+D_{1\\to2}(u,v)\\big)\\right\\|."}</Equation>
<Prose>Note where the second flow is read: it lives on frame 2’s grid, at the landing place, not at <M>{"(u,v)"}</M>. Then drop every pixel whose error exceeds a <strong>tolerance</strong>. What does a stricter tolerance remove, and what does it cost?</Prose>
<RoundTripLab />
<Prose>For DIS a tolerance of 1 pixel drops 96% of the hidden pixels and 1.7% of the visible ones. At 6 pixels only 46% of the hidden ones are caught. With exact flows all of them would be, since each trip would miss home by 7.3 pixels, the difference between the two motions. But no method knows the exact arrow of a hidden stone. DIS gives 72% of them the motion of the cup (within a pixel) and none the motion of the stones. Carried along with the cup, nearly all of them land on stones beyond it, and their trips end closer to home: half of them within 5.9 pixels. So a tolerance only a little below the difference of the motions misses many hidden pixels. Switch to Lucas-Kanade and the map changes, although the scene does not. The check measures whether two estimates agree, so it is only as good as both of them.</Prose>
<Prose>Stereo matching uses the same check along one row (<a href={vision('camera-geometry-calibration-stereo-vision')}>Camera Geometry</a>). Here the search has two directions and the pictures come from two moments.</Prose>

<H2>{"6. Score a flow field"}</H2>
<Prose>Where the true flow is known, the error at a pixel is the distance between the ends of the two arrows, the <strong>end-point error</strong> (EPE): <M>{"\\|D-D_{\\text{true}}\\|"}</M> in pixels. Papers usually report its mean over all pixels. Here is what a mean can hide.</Prose>
<Table caption="Mean end-point error on the cup scene, in pixels, except the columns “median” and “over 1 px”. Horn-Schunck’s weight was chosen on this very scene, and so was DIS’s finest scale (at its default scale the first number is 0.56). The table shows where errors sit. It does not rank the methods. TV-L1 is described in section 7." headings={['Flow', 'all', 'median', 'over 1 px', 'hidden', 'visible, by the cup’s edge', 'other visible', 'on the cup']} rows={[
  ['nothing moves', '1.88', '1.00', '16%', '1.00', '4.04', '1.62', '6.32'],
  ['everything moves like the stones', '1.20', '0.00', '16%', '0.00', '4.15', '0.84', '7.28'],
  ['Lucas-Kanade, 3 levels', '0.77', '0.01', '19%', '5.99', '2.86', '0.31', '0.84'],
  ['Horn-Schunck (section 7)', '0.55', '0.04', '15%', '4.49', '2.11', '0.21', '1.38'],
  ['TV-L1 (scikit-image)', '0.32', '0.06', '7%', '4.30', '0.97', '0.10', '0.52'],
  ['DIS (OpenCV)', '0.30', '0.01', '5%', '6.69', '0.65', '0.04', '0.11'],
]} />
<Prose>Read the second row. A flow that misses the only moving object completely has a <strong>median error of zero</strong>, because most pixels are stones. Read the “hidden” column: the two rows that measure nothing do best there, simply because the hidden stones hardly move. No single column tells the story. Ask for the mean and the median, for hidden pixels, edges and the moving parts separately, and always for the score of “nothing moves”.</Prose>
<Prose>Real pictures come with other scores. The KITTI 2015 road benchmark reports <strong>Fl</strong>, the share of pixels that are wrong by at least 3 pixels <em>and</em> at least 5% of the true length. A motion of 100 pixels may thus be off by 4 and still count as correct.</Prose>
<H3>{"A good-looking warp is not a good flow"}</H3>
<Prose>Often the true flow is unknown. It is then tempting to warp frame 2 back and score how well it matches frame 1. Try it on the guess “nothing moves”. On the plainest quarter of the cup the brightness gap is 13 grey levels, although the flow is wrong by 6.3 pixels. On the stones the gap is 23, and the flow is wrong by just 1 pixel. The picture gap measures texture as much as error. A related measure, how well flow predicts a frame between two others, also agrees only partly with end-point error (Baker and colleagues, 2011).</Prose>
<Prose>Changing light breaks the comparison from the other side. When frame 2 is made 10% brighter plus 20 grey levels, the median error of Lucas-Kanade grows from 0.01 to 0.31 pixel, although nothing moved differently.</Prose>
<Program file="check_and_score.py" />
<Output file="check_and_score.py" />
<H3>{"A real photograph pair"}</H3>
<Prose>The Motorcycle pair of the Middlebury stereo data (Scharstein and colleagues, 2014) shows one scene from two camera positions, with measured shifts of mostly 9 to 58 pixels (from the 1st to the 99th percentile). Every true arrow points left.</Prose>
<Table caption="Motorcycle pair, 741 × 500 pixels. DIS was first run at its default scale, then at the finest; the other settings were tried once." headings={['Method', 'median error, visible', 'Fl, visible', 'Fl, all measured']} rows={[
  ['nothing moves', '41.48 px', '100%', '100%'],
  ['Lucas-Kanade, window 21, 1 level', '38.84 px', '98%', '98%'],
  ['Lucas-Kanade, window 21, 5 levels', '0.83 px', '30%', '36%'],
  ['TV-L1', '1.11 px', '38%', '42%'],
  ['DIS, default scale', '0.35 px', '10%', '17%'],
  ['DIS, finest scale', '0.19 px', '6%', '14%'],
]} />
<Prose>The pyramid makes the difference between useless and usable, and hidden areas raise every error, as in the made scene. But know what this pair cannot show. It has no vertical motion, no turning, nothing that moves by itself, no motion blur, no change of light and no time: the two pictures were a stereo pair. The made scene lacks most of these too: its cup and ground only slide. A method for real video has to be tested on real video.</Prose>
<Program file="real_pair.py" />
<Output file="real_pair.py" />

<H2>{"7. Let neighbours fill the gaps"}</H2>
<Prose>A window on plain porcelain has no evidence at all, however carefully it is solved. But the cup’s rim, a few pixels away, knows how the cup moves. Horn and Schunck (1981) let such knowledge spread. They ask for one flow field for the whole picture that keeps a sum of two costs small:</Prose>
<Equation label="Horn and Schunck’s two costs">{"\\sum_{\\text{pixels}}\\underbrace{\\left(I_u\\,dx+I_v\\,dy+I_t\\right)^2}_{\\text{fit the brightness}}+\\alpha^2\\underbrace{\\left(\\|\\nabla dx\\|^2+\\|\\nabla dy\\|^2\\right)}_{\\text{change slowly}}"}</Equation>
<Prose>Here <M>{"\\nabla dx"}</M> says how fast <M>{"dx"}</M> changes from pixel to pixel. Where the slopes are strong the first cost decides. Where they vanish only the second is left, and the flow is filled in from around. The weight <M>{"\\alpha"}</M> sets the balance. On our scene the mean error on visible pixels is 4.49 for <M>{"\\alpha=5"}</M>, 0.43 for 40 and 0.90 for 80.</Prose>
<Prose>The price appears at the cup’s edge. The flow really jumps there, and a squared cost makes a jump expensive, so it is smeared into a ramp. TV-L1 replaces the squares by absolute values, which punish one large jump less.</Prose>
<H3>{"Deeper: how it is solved"}</H3>
<Prose>Setting the derivatives to zero gives two equations per pixel that contain the average flow of its neighbours, <M>{"(\\overline{dx},\\overline{dy})"}</M>. Solved for the pixel itself, they say: start from the neighbours’ average and correct it along the slope,</Prose>
<Equation label="One Horn-Schunck update">{"\\begin{bmatrix}dx\\\\dy\\end{bmatrix}\\leftarrow\\begin{bmatrix}\\overline{dx}\\\\\\overline{dy}\\end{bmatrix}-\\frac{I_u\\overline{dx}+I_v\\overline{dy}+I_t}{\\alpha^2+I_u^2+I_v^2}\\begin{bmatrix}I_u\\\\I_v\\end{bmatrix}."}</Equation>
<Prose>Repeat over all pixels until little changes. (A constant that depends on how the slopes of the flow are counted has been absorbed into <M>{"\\alpha^2"}</M>.) <Id>horn_schunck</Id> in <Id>check_and_score.py</Id> does this at every level of a pyramid.</Prose>
<Prose>Remember this shape: an estimate, a look at how well it fits, a correction influenced by the neighbours, repeated. In 1981 every part was designed by hand. What if the features, the comparison and the correction were learned?</Prose>

<H2>{"8. RAFT: compare everything once, then look again and again"}</H2>
<Prose>Networks for flow began by predicting it in one pass (FlowNet, 2015) and then copied the pyramid (PWC-Net, 2018), with its weakness for small, fast things. RAFT (Teed and Deng, 2020) dropped the pyramid of estimates. It keeps one flow field at one size and corrects it many times.</Prose>
<RaftFigure />
<H3>{"Step 1: features instead of grey levels"}</H3>
<Prose>One convolutional network turns each frame into a grid of feature vectors, <M>{"F_1"}</M> and <M>{"F_2"}</M>, at 1/8 of the picture’s size. A vector describes a patch, so plain areas can carry some of their surroundings, and training can make it insensitive to light.</Prose>
<H3>{"Step 2: compare all pairs"}</H3>
<Prose>The similarity of two cells is the dot product of their features, divided by the square root of the vector length <M>{"c"}</M>:</Prose>
<Equation label="All-pairs similarity">{"C[v,u,v',u']=\\frac{F_1[v,u]\\cdot F_2[v',u']}{\\sqrt{c}}."}</Equation>
<Prose>Fix <M>{"(v,u)"}</M> and you hold a picture: where in frame 2 does this cell of frame 1 look at home? This <strong>correlation volume</strong> contains one such picture per cell. It is computed once. Then the last two axes only, those of frame 2, are averaged in blocks of 2, 4 and 8, which gives four copies. The coarse ones cover large motions, while <M>{"(v,u)"}</M> keeps its full resolution, so a small fast object still has cells of its own. That is the difference from a pyramid of pictures.</Prose>
<H3>{"Step 3: look up, update, repeat"}</H3>
<Prose>Start with <M>{"D_0=0"}</M>. At round <M>{"k"}</M>, go to the place where the current estimate points and read a small square of similarities around it, in each copy. With a radius of 4 cells the coarsest copy reaches <M>{"4\\times8\\times8=256"}</M> pixels each way. A small recurrent network then turns the similarities, the current flow and features of frame 1 into a correction:</Prose>
<Equation label="One RAFT update">{"D_{k+1}=D_k+\\Delta_k."}</Equation>
<Prose>Its memory is a <a href={deep('rnns-lstms-grus', '#4-gru-blend-old-state-with-a-new-proposal')}>GRU</a> whose matrix products are convolutions, so neighbours inform each other, as in Horn and Schunck’s update. The same weights serve every round. Nothing searches the whole volume: each round reads a few hundred numbers and decides where to look next.</Prose>
<Prose>Where in frame 2 does a place look similar, and how much of that is read? The lab uses a small network of this kind, trained for this lesson. Choose a place on frame 1; the map shows how similar every cell of frame 2 is to it, bright where alike. Then step through the updates. The square holds the 7 × 7 values that will be read next around the estimate. The coarser copies make it larger and blurrier.</Prose>
<LookupLab />
<Prose>At the rim the first correction already removes most of the error, and later ones refine it. Inside the plain cup the bright region is wide, and the estimate keeps improving for about ten rounds. On the stones the brightest cell of the whole map lies far away, on stones that merely look alike; a search that always took the best match would jump there, while a small look around the estimate does not. For the stones that get covered, the right place is not bright at all, because the cup covers it in frame 2; yet the estimate ends within a pixel of the truth. The similarities at that place cannot have told it, so the rest must come from the neighbours and from what training taught.</Prose>
<Prose>The handle shows a failure. The first round helps, then the estimate walks away, up to 8 pixels from the truth, and is still 5 pixels off after twelve. Repeating is not a guarantee. Note also that the cup and gravel photographs were among the four used in training, so this lab shows how the mechanism works, not how good the network is.</Prose>
<H3>{"Step 4: train every round"}</H3>
<Prose>The error counts after every round, and later rounds count more. With <M>{"N"}</M> rounds the loss is</Prose>
<Equation label="RAFT’s training loss">{"\\sum_{k=1}^{N}0.8^{\\,N-k}\\,\\|D_{\\text{true}}-D_k\\|_1."}</Equation>
<Prose>The current estimate is treated as a constant when a correction learns, so each round learns to improve what it is given. The flow, computed at 1/8 size, is enlarged at the end with learned weights: each fine pixel becomes a mixture of its nine nearest coarse arrows, which keeps edges sharper than plain enlargement.</Prose>
<Prose>The true flow for training comes mostly from rendered scenes, because nobody can measure an arrow for each pixel of ordinary film. Training without true flow is possible by scoring the warp, hidden pixels left out; section 6 shows why that signal needs care.</Prose>
<H3>{"What the paper measured"}</H3>
<Prose>The authors changed one part at a time and scored each version on the easier (“clean”) pictures of the training part of Sintel, a rendered animated film whose exact flow is known, after training on two other synthetic sets.</Prose>
<Table caption="From table 2 of the RAFT paper (2020): mean end-point error in pixels. The full model of this comparison, with plain enlargement, has 1.63." headings={['Change', 'error']} rows={[
  ['none', '1.63'],
  ['three plain convolutions instead of the GRU', '2.04'],
  ['separate weights for every round', '1.96'],
  ['no coarser copies', '1.95'],
  ['similarities only within 32 px', '2.91'],
  ['similarities only within 128 px', '1.64'],
]} />
<Prose>Sharing the weights helped although it leaves fewer of them. A range of 128 pixels was as good as all pairs on Sintel; the authors note that most of its motions are shorter than that. The number of rounds can also be changed after training. With 12 rounds in training, their final model scored 4.04 after 1 round, 2.14 after 3, 1.61 after 8, 1.43 after 32 and 1.40 after 200. More looks keep helping a little, and it does not run away.</Prose>
<H3>{"A small one, trained here"}</H3>
<Prose>To watch the loop work, the program below builds a network about 13 times smaller than the published one: cells of 4 pixels, three copies, a radius of 3 cells, one GRU and plain enlargement. It learns from pairs of 64 × 64 pixels in which one textured shape slides over another texture, by up to 12 and 6 pixels in each direction. Three networks, differing only in their random start and draws, took 3,000 steps each, with 6 rounds per step; that took 6 to 9 minutes each on an RTX 2060 graphics card. They were tested on 300 pairs made from three photographs that none had been trained on: a cat, a tray of coins, and a Hubble picture of nearly black sky.</Prose>
<Prose>For a fair comparison DIS gets the same care. Both methods see the same pictures, cut to whole numbers from 0 to 255. DIS’s settings were chosen among 108 on 300 other pairs, made from the four <em>training</em> photographs, by the lowest mean error. The choice: pictures doubled in size first, 100 steps of descent and 10 rounds of smoothing (the idea of section 7). The last two are the largest values we tried, so there may be a little more to gain.</Prose>
<UpdatesFigure />
<Table caption="End-point error on the 300 test pairs, visible pixels, in pixels. For the networks: the range over the three." headings={['Flow', 'mean', 'median']} rows={[
  ['nothing moves', '5.69', '5.32'],
  ['best single arrow per pair, taken from the true flow', '2.14', '0.00'],
  ['DIS (OpenCV), tuned', '1.42', '0.19'],
  ['small network, 1 round', '1.84 to 1.87', '1.13 to 1.15'],
  ['small network, 6 rounds', '0.85 to 0.88', '0.34 to 0.35'],
  ['small network, 12 rounds', '0.84 to 0.86', '0.33 to 0.34'],
  ['small network, 16 rounds', '0.87 to 0.89', '0.35'],
]} />
<Prose>All three networks improve quickly over the first rounds and then stay nearly level, beyond the 6 rounds used in training; at 16 the mean is a little higher again in each. (The best single arrow has a median of zero, because one of the two motions covers more than half of the pixels. It cannot be used in practice, since it needs the answer.)</Prose>
<Prose>Do the networks beat DIS? Their mean is lower, DIS’s median is lower. DIS is within half a pixel on 72% of the visible pixels, and there it is the more exact one: 0.15 pixel off on average, the networks 0.53 to 0.55. On the rest it is off by 4.7 pixels on average, the networks by 1.6 to 1.7. (The groups are made by DIS’s own success, which exaggerates both contrasts.) The median looks only at the middle pixel; the mean feels every large miss. The answer becomes clear when the pairs are split by photograph:</Prose>
<Table caption="The same test after 12 rounds, split by photograph. Each pair counts once: mean of the pairs’ mean errors, in pixels. Ranges are over the three networks." headings={['Pairs', 'DIS', 'networks', 'pairs on which the network is lower']} rows={[
  ['all 300', '1.47', '0.86 to 0.88', '59% to 62%'],
  ['168 with the Hubble picture as ground or shape', '1.81', '0.84 to 0.86', '80% to 82%'],
  ['132 with cat and coins only', '1.02', '0.88 to 0.90', '33% to 36%'],
]} />
<Prose>About 90% of the networks’ lead comes from the pairs with the dark sky. On the cat and the coins DIS is the more exact method on about two thirds of the pairs. The networks’ mean is still 0.12 to 0.14 pixel lower there, but the 95% intervals of that difference reach zero or nearly so, and it comes from few pairs: DIS is off by more than 2 pixels on 14 of the 132, each network on 3. So the total does not say that the network is better. It says that it held up on one kind of picture on which DIS did not. Why DIS has trouble there was not tested. And the networks had an advantage throughout: they were trained on exactly this kind of made pair.</Prose>
<Prose>What the test does show is the promise of the drawing of RAFT: learned corrections, repeated with the same weights, lower the error and then settle. The habit to keep is the split. Whenever one number favours a method, ask which pictures it comes from.</Prose>
<Prose>Two things to know about this test. The 300 pairs had been scored before: with DIS at one untuned setting its mean was 1.69 and the networks seemed to win on 69% to 71% of the pairs. The tuning and the split came after that. And a still earlier trial was thrown away, because its test parts partly overlapped the parts of the same photographs that it had learned from; these networks started again, with other photographs for the test. No test photograph is shown; <a href="/learn-code/optical-flow/data-provenance.md">the data note</a> names them.</Prose>
<Program file="tune_dis.py" />
<Output file="tune_dis.py" />
<Program file="small_raft.py" />
<Output file="small_raft.py" />
<Program file="lead_by_photograph.py" />
<Output file="lead_by_photograph.py" />
<H3>{"Deeper: the price of all pairs"}</H3>
<Prose>The volume has one number for every pair of cells. A frame of 1024 × 436 pixels gives <M>{"128\\times54=6912"}</M> cells and 48 million pairs, 0.19 GB in 32-bit numbers. A 1920 × 1080 frame gives 32,400 cells, 1.05 billion pairs and 4.2 GB. Doubling both sides of a picture costs 16 times as much. RAFT’s authors therefore also describe computing only the similarities that are looked up.</Prose>
<Prose>One detail for your own code: averaging blocks of <M>{"q"}</M> cells moves the centres, so cell <M>{"u"}</M> is at <M>{"(u+0.5)/q-0.5"}</M> in the copy (compare the other rule in section 4). The library torchvision reads at <M>{"u/q"}</M> instead. The network learns with that fixed offset, so it does no harm there, but weights trained with one rule should not be run with the other. The program confirms that the finest copy agrees and that the others agree once they are read by the same rule.</Prose>
<Program file="correlation.py" />
<Output file="correlation.py" />
<H3>{"In practice, and since"}</H3>
<Prose>torchvision ships the full model as <Id>torchvision.models.optical_flow.raft_large</Id>, with 5.3 million weights. Its sides must be divisible by 8 and at least 128 pixels long, pixel values are scaled to [−1, 1], and it returns one flow field per round, the last being the best refined. The trained weights are a download that was not made for this page, so no result of the full model appears here.</Prose>
<Prose>Later work keeps the repeated correction and changes the rest. SEA-RAFT (2024) predicts a first flow directly instead of starting at zero and trains with a loss that allows for doubtful pixels. WAFT (2025) has no volume: as its authors report, warping features at high resolution does the job with less memory. MegaFlow (2026) matches features of a large pretrained model globally and then refines. SEA-RAFT’s method was read in December 2026, the other two in their abstracts only; which one leads changes from month to month.</Prose>

<H2>{"9. Follow a point through a clip"}</H2>
<Prose>Flow joins two frames. A clip has hundreds, and often one wants to know where a single point went. Write the frames <M>{"I[0],I[1],\\dots"}</M> from now on. Our clip has 48: the cup drifts across the stones, sways up and down, and passes behind a brick post.</Prose>
<Prose>The obvious plan is a <strong>chain</strong>: follow the flow from frame 0 to 1, from there to 2, and so on. The other is to keep the patch around the point as it looked in a <strong>reference frame</strong>, here frame 0, and search for it in every frame.</Prose>
<SliceFigure />
<Prose>The post is cut from a photograph of bricks (CC0Textures, CC0, from scikit-image).</Prose>
<Prose>To see time, the drawing cuts one row of pixels out of every frame (at the point’s height) and stacks the rows, first frame on top. In such a <strong>space-time slice</strong> a thing at rest is a vertical band, like the post, and a moving thing is slanted. The slant is the speed. The chain follows the cup until the post arrives, and never returns to it. Matching jumps about while the point is hidden and finds it again afterwards.</Prose>
<Table caption="Corners of the cup, 25 to 30 in each of three noise draws, each hidden for 10 or 11 frames: share of visible frames in which the point is within 2 pixels of the truth" headings={['Method', 'before the post', 'after the post']} rows={[
  ['chain, frame to frame', '95%', '0%'],
  ['match to frame 0', '92% to 95%', '86% to 89%'],
]} />
<Prose>The zero is easily explained: each link of the chain sees two frames, and while the point is covered neither shows it. Once lost, nothing in a chain remembers what it was looking for. Here every point is covered for at least 10 frames, so every point is lost. Without the post the chain ends just 0.30 pixel off.</Prose>
<Prose>A chain has a second, slower fault. Small errors add up. On uncovered stones its median error grew from 0.04 to 0.20 pixel over 120 frames; when each result was corrected against frame 0, it stayed at 0.04. This is <strong>drift</strong>.</Prose>
<Prose>Is matching to a reference frame then the solution? In this clip the cup never turns or grows, so its patches keep their looks. Turn or enlarge the picture, and the old patch stops matching:</Prose>
<Table caption="26 corners of the cup, matched after the picture itself was changed: share within 2 pixels" headings={['Change', 'found']} rows={[
  ['none', '100%'], ['turned 5°', '73%'], ['turned 10°', '62%'], ['turned 20°', '23%'], ['enlarged 1.1 times', '96%'], ['enlarged 1.25 times', '92%'],
]} />
<Prose>So the chain adapts but forgets, and the reference remembers but does not adapt. There is also a third thing a tracker must say: whether the point is visible at all. Calling it visible when the match scores above 0.8 is right for about 95% of the visible cases, and wrong for 22% to 25% of the hidden ones.</Prose>
<Program file="follow_points.py" />
<Output file="follow_points.py" />
<H3>{"Trackers that learn"}</H3>
<Prose>The benchmark TAP-Vid (2022) made “track any point” a task of its own: given a point in one frame, return its place and its visibility in all frames. On its clips from DAVIS, a collection of short real videos, chained RAFT scored 30.0 on a combined measure of position and visibility, and TAP-Net, a network that matches learned features of the query to every frame, 38.4 (higher is better).</Prose>
<Prose>Later trackers combine the two plans. PIPs (2022) refines a whole track over windows of 8 frames, and loses a point that stays hidden for longer than that. TAPIR (2023) first matches every frame separately, then refines the track with local similarities. CoTracker (2023) tracks many points together, so visible points help hidden ones on the same object. AllTracker (2025) computes flow from one query frame to every other frame, which joins flow and tracking. In all of them you can recognise RAFT’s loop of look, correct and repeat.</Prose>
<Prose>Following a whole object with its outline is a related task, covered in <a href={vision('foundation-models-for-segmentation-sam-sam-2')}>Foundation Models for Segmentation (SAM, SAM 2)</a>. Finding a point again from a very different view needs descriptions of its surroundings that survive the change, a subject of <a href={vision('visual-slam-visual-odometry')}>Visual SLAM & Visual Odometry</a>.</Prose>

<H2>{"10. Time inside a video model"}</H2>
<Prose>Many networks only need to <em>use</em> motion, not to output it. A useful first question about any of them: could it tell a clip from the same clip played backwards?</Prose>
<Prose>Average the frames, and the order is gone. Average the <em>absolute</em> differences between neighbouring frames, and you learn how much changed and where, but still not in which direction: played backwards, every difference only changes its sign. (Keep the differences in frame order and the order is there again.) To see direction, a rule must compare a place in one frame with a <em>neighbouring</em> place in the next. The smallest such rule is a pair of weights, slanted in space-time.</Prose>
<KernelFigure />
<Prose>The kernel answers 0 to motion one pixel to the right and does not cancel for motion to the left. Section 2’s equation does the same job: the sign of the sum of <M>{"I_uI_t"}</M> is negative for motion to the right. In a test on sliding textures both told the direction in 100% of the clips at 1 or 2 pixels per frame, but in only 77% at 6. Kernels made for the right speed scored 100% at each. The reach of section 4 applies to networks too.</Prose>
<Program file="forwards_or_backwards.py" />
<Output file="forwards_or_backwards.py" />
<Prose>A <strong>3D convolution</strong> learns many such kernels, for example 3 frames × 3 × 3 pixels. If the frames are instead stacked as channels of an ordinary 2D convolution, its first layer can still compare them, but its output has no time axis left. <strong>Attention across space and time</strong> can compare any two patches of the clip, provided each is told its frame number; without that it sees a bag of frames. What these choices cost, and which tokens may look at which, is worked out in <a href={video('#4-which-tokens-may-look-at-which')}>Video Generation</a>.</Prose>
<Prose>Does motion matter for a given task? Test it. In the TimeSformer paper (2021), attention within single frames was nearly as good as attention over time on Kinetics, whose clips can often be named from one frame (76.9% against 78.0%). On Something-Something v2, where “pushing left to right” and its reverse are different labels, it fell far behind (36.6% against 59.5%). Flow can also be given to a network as input: in the I3D paper (2017), flow alone reached 63.4% on Kinetics, colour frames 71.1% and both together 74.2%.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Three new pixels — core"}</H3>
<Prose>A window has three pixels with slopes <M>{"(6,0)"}</M>, <M>{"(0,3)"}</M>, <M>{"(3,3)"}</M> and changes <M>{"I_t=6,\\,-1.5,\\,1.5"}</M>. (a) Find the flow. (b) The last change was misread by the sensor and is really 4.5. How far does each part of the flow move? (c) Explain the difference with the eigenvalues of <M>{"G"}</M>.</Prose>
<details><summary>Hint</summary><Prose>Only <M>{"h"}</M> changes between (a) and (b). For (c), find the direction in which the window objects least.</Prose></details>
<details><summary>Solution</summary><Prose>(a) <M>{"G=\\begin{bmatrix}45&9\\\\9&18\\end{bmatrix}"}</M> and <M>{"h=(-40.5,\\,0)"}</M>. The determinant is 729, so the flow is <M>{"(-1,\\,0.5)"}</M>. (b) Now <M>{"h=(-49.5,\\,-9)"}</M> and the flow is <M>{"(-1.11,\\,0.06)"}</M>: <M>{"dx"}</M> moves by 0.11 and <M>{"dy"}</M> by 0.44. (c) The eigenvalues are 47.7 and 15.3. The weak direction is <M>{"(0.29,-0.96)"}</M>, almost vertical, so the same error in the data shifts the vertical part four times as much.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Judge three windows blind — core"}</H3>
<Prose>Three window matrices, divided by the number of pixels, come from a picture whose noise has a standard deviation of 2 grey levels:</Prose>
<Equation label="Three window matrices">{"\\begin{gathered}A=\\begin{bmatrix}3&1\\\\1&2\\end{bmatrix},\\\\ B=\\begin{bmatrix}900&-850\\\\-850&820\\end{bmatrix},\\\\ C=\\begin{bmatrix}400&-60\\\\-60&350\\end{bmatrix}.\\end{gathered}"}</Equation>
<Prose>Order them by how far you would trust a measured flow. What kind of place is each? For B, which way does the uncertain direction run in the picture? Could A come from a completely plain wall?</Prose>
<details><summary>Hint</summary><Prose>For A: a slope is half the difference of two pixels, each with its own noise. What is its variance when the wall is plain?</Prose></details>
<details><summary>Solution</summary><Prose>Eigenvalues: A 3.6 and 1.4; B about 1711 and 9.1; C 440 and 310. Trust C (corner or rich texture), then B but only across its edge, then A. B’s largest entries have opposite signs, so its strong slope points right and up; the edge, and with it the uncertain direction, runs from the upper left to the lower right. On a plain wall a slope has variance <M>{"(2^2+2^2)/4=2"}</M>, so both diagonal entries would be about 2 from noise alone. A may well be a plain wall, and its flow would be made of noise.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. The belt that lost its arrows — core"}</H3>
<Prose>A camera looks down on a conveyor belt. At 60 frames per second the parcels move 2.5 pixels per frame, and Lucas-Kanade (window 11, ten steps, one level) works well. To save storage, someone keeps only every sixth frame. Now the arrows are useless. Proposed repairs: 60 steps; a window of 21; more pyramid levels. Which would you choose, with what setting, and how would you check it without a measured flow? What if the parcels carry a printed pattern that repeats every 12 pixels?</Prose>
<details><summary>Hint</summary><Prose>Write down the motion at each pyramid level. For the check, remember that you still own some 60-frame recordings.</Prose></details>
<details><summary>Solution</summary><Prose>The motion is now 15 pixels. More steps settle more firmly in the wrong valley, and a larger window does not make the motion shorter. Halving gives 7.5, 3.75 and 1.9 pixels, so four levels bring it back below what worked before. Check on an old recording: follow points through the six short steps, which work, and compare with the one long step; also shift a single frame by 15 pixels yourself. With the pattern, 15 pixels and 3 pixels look the same where nothing else is visible. Levels help only if something larger than the pattern, such as a parcel’s border, lies inside the window at a coarse size. Otherwise keep more frames, or tell the method roughly how fast the belt runs.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. A report from the forest — core"}</H3>
<Prose>“Our flow has a mean end-point error of 0.4 pixel. It is therefore accurate enough to find moving animals in wildlife films.” The camera is fixed. Animals cover about 2% of the picture and move about 15 pixels per frame. Is the conclusion justified? List what you would ask for.</Prose>
<details><summary>Hint</summary><Prose>What would a program score that never looks at the film?</Prose></details>
<details><summary>Solution</summary><Prose>No. The answer “nothing moves” has a mean error of <M>{"0.02\\times15=0.3"}</M> pixel, better than the report, and finds no animal. Ask for the error on the animals alone, near their outlines and on the pixels they cover up; for the score of “nothing moves”; for the median; and for results per film, since films with no animal lower the mean. Best of all, ask for what is really wanted: the share of animals found and the number of false alarms.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Fool the round trip — full route"}</H3>
<Prose>Construct a pair of pictures and a method for which the forward-backward error is zero at every pixel although the flow is wrong at every pixel. Then name a second, independent check that would catch your example, and say when that one fails too.</Prose>
<details><summary>Hint</summary><Prose>The check compares two estimates with each other, never with the pictures.</Prose></details>
<details><summary>Solution</summary><Prose>The laziest method always answers <M>{"(0,0)"}</M>. Its round trip closes perfectly whatever moved. A more respectable example: a fence whose bars repeat every 8 pixels moves by 8 pixels. The two pictures are equal, any sensible method answers 0 both ways, and the error is 8 pixels everywhere. Warping frame 2 back and comparing grey levels exposes the lazy method on textured surfaces. It does not expose the fence, because nothing in the two pictures can. A third frame at another moment, or something in view that does not repeat, is needed.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Can this look see it? — full route"}</H3>
<Prose>A network like the small one above has cells of 4 pixels, copies at full, half and quarter size, and reads 3 steps each way in each copy. Work along one row. A cell at <M>{"u=20"}</M> has the current estimate 5 cells to the right; the truth is 14 cells to the right. Which stretch of frame 2, in full-size cells, does each copy read? Is the true match in view? The next estimate is 12 cells. What has changed?</Prose>
<details><summary>Hint</summary><Prose>Place <M>{"u"}</M> is at <M>{"(u+0.5)/q-0.5"}</M> in the copy averaged over <M>{"q"}</M> cells. Convert the ends of the square back.</Prose></details>
<details><summary>Solution</summary><Prose>The square is centred on 25. Full size: 22 to 28. Half size: the centre is 12.25, so 9.25 to 15.25, which is 19 to 31. Quarter size: the centre is 5.875, so 2.875 to 8.875, which is 13 to 37. The true place is 34, seen by the quarter-size copy alone, blurred over 4 cells: enough to say “further right”, not exactly where. From the next estimate the centre is 32, the full-size square covers 29 to 35, and the match is in sharp view.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. A chain that notices — full route, main task"}</H3>
<Prose>Extend <Id>follow_points.py</Id>. After every step of the chain, compare the patch at the new place with the patch from frame 0. When the point seems lost, report it as hidden and search the whole frame; restart when the search is convincing. Choose the threshold on the clip of seed 0, then test it once on a clip with a different path of the cup. Report the share of all point-frames that are handled correctly, how many visible points are found again after the post, and how often a hidden point is called visible.</Prose>
<details><summary>Hint</summary><Prose>Two decisions use the score: “am I still on the point?” and “is this find convincing?” One threshold can serve both. A place counts only if it is also reported as visible.</Prose></details>
<details><summary>Solution</summary><Prose>One solution is <Id>restart_chain.py</Id>. A low threshold reports every hidden point as visible; a very high one rejects true finds. At 0.9, the best of six values on the first clip, 84% of all cases are right. On the other path, with 33 points, it is again 84%: 61% of the visible cases after the post are found, against 0% for the plain chain, and 4% of the hidden ones are called visible. Pure matching finds more after the post, because it never has to pass a threshold. But without one, such as the limit of 0.8 in section 9, it cannot say when a point is hidden. All of this rests on a cup that does not turn.</Prose><Program file="restart_chain.py" /><Output file="restart_chain.py" /></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. Opening or closing? — full route"}</H3>
<Prose>A sensor must report whether a door is opening or closing. Four designs are offered, each followed by a trained classifier: (a) the middle frame; (b) the features of every frame, combined by keeping the largest value of each feature over time; (c) the features of the frames, joined in order; (d) for every pixel two totals over the clip: all the brightness it gained from frame to frame, and all the brightness it lost. Suppose closing looked exactly like opening played backwards. Which designs cannot work, whatever the training? What does your argument not cover?</Prose>
<details><summary>Hint</summary><Prose>For each design, reverse the frames and ask whether the classifier receives anything different.</Prose></details>
<details><summary>Solution</summary><Prose>(b) cannot: the largest value over a set does not depend on the order, so both classes give the same input. (a) fails too if the clip has a true middle frame, since reversal leaves it in place. (c) can work, because joining keeps the order. (d) can work as well, although it keeps no order: reversal turns every gain into a loss, so the two totals change places. They differ wherever a pixel ends brighter or darker than it began, and an open door does not look like a closed one. The argument is exact for exact reversals only. A real door speeds up and slows down differently, and a hand may appear on one side; any design could learn such clues, which might vanish with another door. So test on doors, and on reversed clips, that were not used in training.</Prose></details></div></section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="https://visionbook.mit.edu/">Foundations of Computer Vision</a> (Torralba, Isola and Freeman), chapters 46 to 49. Free online: motion of a camera, gradient methods, and learning flow, with a more geometric route than this lesson.</li>
<li><a href="https://www.cs.ucf.edu/courses/cap4453/bouguetopticalflow.pdf">Bouguet’s note on the pyramidal Lucas-Kanade tracker</a>. Every step written out, with practical advice on windows and levels.</li>
<li><a href="https://arxiv.org/abs/2003.12039">The RAFT paper</a>. After section 8, read its sections 3 and 4.3 with the drawing beside you.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul><li>Lucas and Kanade (1981), An Iterative Image Registration Technique with an Application to Stereo Vision: repeated steps, the half-wavelength limit, coarse to fine.</li>
<li>Horn and Schunck (1981), Determining Optical Flow: the constraint line, smoothness, the plain turning sphere.</li>
<li><a href="https://vnav.mit.edu/material/12-13-featureDetectionAndTracking-notes.pdf">MIT 16.485 notes on feature detection and tracking</a>: the smaller eigenvalue as a score, credited there to Shi and Tomasi (1994), and Harris’s score.</li>
<li>Baker, Scharstein, Lewis, Roth, Black and Szeliski (2011), A Database and Evaluation Methodology for Optical Flow, International Journal of Computer Vision: motion field against flow, errors by region.</li>
<li>Sundaram, Brox and Keutzer (2010), Dense Point Trajectories by GPU-Accelerated Large Displacement Optical Flow: the forward-backward check and chaining.</li>
<li><a href="https://www.cvlibs.net/datasets/kitti/eval_scene_flow.php?benchmark=flow">KITTI 2015 flow benchmark</a>: the definition of Fl.</li>
<li><a href="https://arxiv.org/abs/2003.12039">Teed and Deng (2020), RAFT</a>: section 3 for the method, table 2 for the comparisons.</li>
<li>After RAFT: <a href="https://arxiv.org/abs/2405.14793">SEA-RAFT</a>, <a href="https://arxiv.org/abs/2506.21526">WAFT</a> (version of 6 February 2026) and <a href="https://arxiv.org/abs/2603.25739">MegaFlow</a> (version of 7 July 2026). For the last two only the abstracts were used.</li>
<li>Points: <a href="https://arxiv.org/abs/2211.03726">TAP-Vid</a> (table 3 for DAVIS), <a href="https://arxiv.org/abs/2204.04153">PIPs</a>, <a href="https://arxiv.org/abs/2306.08637">TAPIR</a> (sections 3.1 and 3.2), <a href="https://arxiv.org/abs/2307.07635">CoTracker</a> (sections 3.1, 3.2 and 4.2), <a href="https://arxiv.org/abs/2506.07310">AllTracker</a>.</li>
<li>Time in networks: <a href="https://arxiv.org/abs/1412.0767">C3D</a> (section 3.1), <a href="https://arxiv.org/abs/1705.07750">I3D</a>, <a href="https://arxiv.org/abs/2102.05095">TimeSformer</a> (table 1).</li>
<li>Scharstein and colleagues (2014), High-Resolution Stereo Datasets with Subpixel-Accurate Ground Truth: the <a href="https://vision.middlebury.edu/stereo/data/">Motorcycle pair</a>.</li>
<li><a href="/learn-code/optical-flow/data-provenance.md">About the pictures and data</a> and <a href="/learn-code/optical-flow/README.md">how to run the programs</a>. The pages above were read on 23 December 2026.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>In brief: flow is the motion of brightness, not of objects. If brightness is kept, one pixel gives one equation, <M>{"I_u\\,dx+I_v\\,dy+I_t=0"}</M>, for two unknowns. A window supplies more, and the eigenvalues of <M>{"G"}</M> tell whether they suffice. Repeating the step and shrinking the pictures extend the reach. Hidden pixels have no answer, and going there and back exposes many of them. RAFT compares all pairs once and corrects one field again and again with learned steps. Over a clip, a chain drifts and forgets, a fixed reference does not adapt, and a tracker needs both, and must also say when it cannot see.</Prose>
<Prose>You have the essentials if you can, without the page: derive the linear equation and say which step is an assumption about the world; look at a window and predict the direction in which its flow is uncertain; choose a number of pyramid levels from an expected motion; draw why a hidden pixel fails the round trip; explain to a colleague why a low mean error is not enough; and trace one RAFT update from estimate to correction.</Prose>
<Prose>As a last, optional step, film a toy or a cup that slides across a table, compute the flow of two frames with DIS, and look at the round trip. You will have no true answer, only the checks of this lesson, which is the usual situation.</Prose>
<Prose>Several lessons continue from here. <a href={vision('pose-estimation-action-recognition')}>Pose Estimation & Action Recognition</a> names what people do. <a href={vision('camera-geometry-calibration-stereo-vision')}>Camera Geometry, Calibration & Stereo Vision</a> treats two cameras, where matches lie on a known line. <a href={vision('visual-slam-visual-odometry')}>Visual SLAM & Visual Odometry</a> turns followed points into the camera’s own path, and <a href={vision('depth-estimation-monocular-3d-understanding', '#9-learn-from-the-next-picture-and-from-everything')}>Depth Estimation & Monocular 3D Understanding</a> uses motion to learn distance. <a href={video('')}>Video Generation Architectures & Training</a> makes motion instead of measuring it, and <a href={lesson('self-supervised-learning-for-video-videomae-v-jepa-2', 'self-supervised-learning')}>Self-Supervised Learning for Video (VideoMAE, V-JEPA 2)</a> (planned) learns from clips without labels.</Prose></section>
</div> };
