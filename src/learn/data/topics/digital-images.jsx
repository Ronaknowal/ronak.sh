import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { AgainFigure, BilinearFigure, BoxTurnFigure, BrickFigure, ChainFigure, CurveFigure, FeatureFigure, GridsFigure, HolesFigure, IdsFigure, MosaicFigure, OpeningFigure, PlanesFigure, RulerFigure, SensorFigure, StripesFigure, SymptomFigure, TurnFigure, TwoRulersFigure, WidenFigure, ZoomFigure } from '../../components/lesson-labs/digital-images-reading-flow/DiFigures.jsx';
import { MixerLab, MoveLab, RowLab, StripeLab } from '../../components/lesson-labs/digital-images-reading-flow/DiLabs.jsx';
import { Table } from '../../components/lesson-labs/digital-images-reading-flow/DiShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/digital-images/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-a-photograph-is-a-grid-of-samples", "1. A photograph is a grid of samples"], ["2-codes-are-not-light", "2. Codes are not light"], ["3-three-numbers-make-a-colour", "3. Three numbers make a colour"], ["4-where-is-a-pixel-edge-and-index-coordinates", "4. Where is a pixel? Edge and index coordinates"], ["5-a-value-between-samples", "5. A value between samples"], ["6-shrinking-can-invent-patterns", "6. Shrinking can invent patterns"], ["7-one-matrix-for-every-move", "7. One matrix for every move"], ["8-move-the-labels-with-the-picture", "8. Move the labels with the picture"], ["9-find-the-silent-mistake", "9. Find the silent mistake"], ["10-libraries-at-a-glance", "10. Libraries at a glance"], ["11-practice", "11. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Digital Images, Sampling, Color & Geometric Transforms', readTime: '~70 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="dimg-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Indexing and slicing a NumPy array, as in NumPy: Arrays, Broadcasting & Vectorization; and multiplying a matrix by a vector, as in Vectors, Matrices & Tensor Operations.">See what one stored number in a photograph means, then resize, crop, mirror and turn the photograph so that its colours stay true and its labels still fit.</LessonIntro>

<Prose>Someone has labelled a photograph of a coffee cup: an outline, and a box around it. A network wants a square of 224 × 224 pixels, so the photograph is resized, and every label coordinate is multiplied by 224/600. No error is raised. The arrays have the right shapes. And the labels no longer fit the cup.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 9 without the parts marked deeper. Run the programs of sections 5, 7 and 8 on the way. Section 10 is a table to come back to whenever two libraries disagree.</Prose>
<OpeningFigure />
<Prose>The width shrank from 600 to 224, but the height only from 400 to 224, so the two directions needed different factors. This mistake is easy to see once it is drawn. Others shift a label by half a pixel, darken every average or invent a class that is not in the picture, and they are just as silent. To catch them, start with what a single number in the array says.</Prose>

<H2>{"1. A photograph is a grid of samples"}</H2>
<Prose>A lens throws an image of the scene onto a sensor. The sensor is a grid of small cells, and each cell collects light over its whole area for a moment. What it keeps is one number: how much light arrived. Here is one row of eight cells.</Prose>
<SensorFigure />
<Prose>Two things were lost on the way, and each has a name. <strong>Sampling</strong> keeps one number per cell, so whatever varied inside a cell is gone. <strong>Quantisation</strong> rounds that number to one of a fixed set of codes, here the 256 whole numbers from 0 to 255 that fit in eight bits. The sampling decides <em>where</em> the picture has values, and the quantisation <em>how finely</em> they are written.</Prose>
<Prose>So a pixel is a <strong>sample</strong>: one value, standing for the light already averaged around one place. On screen it is drawn as a small flat square, but between two samples the picture simply has no record.</Prose>
<Prose>A cell counts light, not colour. To record colour, most cameras put a red, green or blue filter in front of each cell. In the pattern that Bayer patented in 1976, green gets every other cell, because our eyes are best at fine detail in brightness and green carries most of it. Each cell then knows one of the three values, and the camera estimates the other two from the neighbours.</Prose>
<MosaicFigure />
<Prose>The file you open has all three values at every pixel. In NumPy, a colour photograph is an array <Id>{"I"}</Id> of shape <M>{"(H, W, C)"}</M>: <M>{"H"}</M> rows, <M>{"W"}</M> columns and <M>{"C=3"}</M> channels in the order red, green, blue. One entry is <Id>{"I[r, c, k]"}</Id>: row <M>{"r"}</M> counted from the top, column <M>{"c"}</M> from the left, channel <M>{"k"}</M>. The cup photograph has 400 rows and 600 columns. Zoom in on its rim:</Prose>
<ZoomFigure />
<Prose>In row 100 the codes jump between columns 172 and 173. That is where the dark saucer ends and the white rim begins. An edge, a texture or a face is nothing more than a pattern of such differences.</Prose>
<Program file="pixels.py" />
<Output file="pixels.py output">{`shape (H, W, C): (400, 600, 3)  type: uint8  smallest and largest code: 0 255
one pixel, row 100, column 174: [233 208 183]  its green code: 208
red channel, rows 100-103, columns 170-175:
[[174 173 153 214 233 245]
 [173 173 147 216 236 247]
 [174 174 144 220 236 248]
 [176 175 144 222 239 245]]

The same photograph in four places
Pillow size           (600, 400)         width first
NumPy shape           (400, 600, 3)    height first
OpenCV shape          (400, 600, 3)    the pixel above is [183 208 233] = blue, green, red
PyTorch batch         (1, 3, 400, 600) image, channel, height, width

Swapping the axes: I[row, column] against I[x, y] at x = 280, y = 140
I[140, 280] = [228 146  56] coffee      I[280, 140] = [143  27   8] saucer, and no error

Storing the same light with fewer codes (red channel, one pixel of the coffee)
8 bits: 256 codes, stored as 228, shown as 228.0
4 bits:  16 codes, stored as  13, shown as 221.0
2 bits:   4 codes, stored as   3, shown as 255.0`}</Output>
<Prose>Two lines of this output cause many bugs. In words people say “600 × 400”, width first, and Pillow agrees; an array says (400, 600), height first. And <Id>{"I[280, 140]"}</Id>, with the numbers in the order x, y, is a legal entry of the array, just not the pixel that was meant. OpenCV also stores the channels as blue, green, red. <a href={topic('computer-vision-libraries', '#1-read-an-image-as-values-with-a-contract')}>Computer Vision Libraries</a> goes through these contracts tool by tool; this lesson explains the reasons behind them.</Prose>

<H2>{"2. Codes are not light"}</H2>
<Prose>Code 255 is the brightest a channel can be. Is code 128 half as bright? It looks roughly like a middle grey, but if you measured the light leaving the screen you would find much less than half. Ordinary image files store sRGB codes, and the sRGB standard ties code and light together with a curve, called a <strong>transfer curve</strong>.</Prose>
<CurveFigure />
<Prose>Write <M>{"V"}</M> for the stored code divided by 255 and <M>{"L"}</M> for the light, both from 0 to 1. <strong>Decoding</strong> goes from code to light:</Prose>
<Equation>{"L=\\begin{cases}V/12.92 & V\\le 0.04045\\\\[2pt]\\left(\\dfrac{V+0.055}{1.055}\\right)^{2.4} & V>0.04045\\end{cases}"}</Equation>
<Prose>For code 128, <M>{"V=0.502"}</M> and <M>{"L=(0.557/1.055)^{2.4}=0.216"}</M>. <strong>Encoding</strong> runs the curve the other way, and half of full light becomes code 187.5. The curve spends its codes on the dark end: 118 of the 256 codes lie below 18% of full light, which is roughly what people judge to be halfway between black and white. With codes spaced evenly in light, only 46 would.</Prose>
<Prose>This matters whenever pixels are averaged, and shrinking, blurring and turning all average pixels. Light adds up: from far away, a fine pattern of black and white sends your eye the average of the two amounts of light. Codes do not add up like that.</Prose>
<Prose><strong>Which flat grey matches a fine pattern of black and bright pixels?</strong> Step back from the screen, or half close your eyes, until the pattern in the middle blurs. Then change how many of its pixels are bright.</Prose>
<MixerLab />
<Prose>With 8 of 16 pixels at code 255, averaging the codes gives 127.5, which holds only about a fifth of full light. The pattern sends out half. The right grey is 187.5. The two answers agree only when all pixels are equal, at 0 or 16 of 16.</Prose>
<Program file="light.py" />
<Output file="light.py output">{`code  64 holds 0.051 of full light
code 128 holds 0.216 of full light
code 192 holds 0.527 of full light
code 255 holds 1.000 of full light
half of full light is code 187.5
codes below 18% light: sRGB 118 of 256, evenly spaced light 46

fine black and white check, averaged
average of the codes: 127.5    average of the light: code 187.5

coffee photograph shrunk by q: codes averaged against light averaged, difference in codes
q =  4: mean 1.3   largest 59
q =  8: mean 2.4   largest 59
q = 20: mean 5.1   largest 54

                     luma Y' (from codes)   luminance Y (from light)   Y as a code
full red                   76.2                     0.213             127.1
full green                149.7                     0.715             219.9
full blue                  29.1                     0.072              76.0
saucer pixel               78.7                     0.105              91.1`}</Output>
<Prose>In a real photograph neighbouring pixels are mostly similar, so the average difference is a few codes, but at sharp edges it reaches 59. To be exact: decode, average, encode.</Prose>
<Prose>Pillow, OpenCV and torchvision do not do this. They average the codes. Many networks were trained on pictures prepared that way, so when you use a trained network, do what its authors did, even though it is not physically right. Decode first when the light itself matters: measuring brightness, mixing exposures, rendering, or making small pictures for people to look at.</Prose>

<H2>{"3. Three numbers make a colour"}</H2>
<Prose>A screen makes every colour from three lamps per pixel: a red, a green and a blue one, the <strong>primaries</strong>. The three codes say how strongly each one shines. That only names a colour if you know <em>which</em> red, green and blue are meant. A <strong>colour space</strong> such as sRGB fixes the three primaries, the white they add up to, and the transfer curve. The same triple in the wider Display P3 space is a visibly stronger colour. A file can carry a profile that says which space it uses; assume sRGB only when it does not.</Prose>
<Prose>Often one number for brightness is enough, and there are two candidates. Green light looks much brighter to us than the same amount of blue, so both are weighted sums:</Prose>
<Equation>{"\\begin{aligned}Y&=0.2126\\,L_R+0.7152\\,L_G+0.0722\\,L_B\\\\Y'&=0.299\\,V_R+0.587\\,V_G+0.114\\,V_B\\end{aligned}"}</Equation>
<Prose><strong>Luminance</strong> <M>{"Y"}</M> is computed from light. <strong>Luma</strong> <M>{"Y'"}</M> is computed straight from the codes. It is quicker, and it is what the grey conversions of Pillow, OpenCV and torchvision return. The table that <Id>{"light.py"}</Id> printed shows how far apart they can be: full red has luma 76, but its luminance corresponds to code 127.</Prose>
<Prose>Subtracting luma from blue and from red leaves two numbers that carry only colour, called <strong>chroma</strong>. Here the photograph is taken apart in that way, with middle grey for “no difference”:</Prose>
<PlanesFigure />
<Prose>Nearly all outlines and texture are in the luma picture. JPEG makes use of that: it usually stores chroma with fewer samples than luma. On photographs this is hard to see. On thin coloured lines, such as red text on blue, it smears the colours together.</Prose>
<Table caption="Other ways to write the same colour. Each is computed from the red, green and blue values and answers its own question." headings={['Description', 'Question it answers', 'A use', 'A trap']} rows={[
  ['HSV: hue, saturation, value', 'Which colour, how strong, how bright?', 'picking out “the orange parts” by a range of hues', 'hue is an angle, so 359° and 1° are neighbours; for greys it is meaningless. OpenCV stores 8-bit hue as 0 to 179, Pillow as 0 to 255'],
  ['Luma and chroma (YCbCr)', 'What is brightness and what is only colour?', 'JPEG and video', 'OpenCV orders the parts Y, Cr, Cb; Pillow Y, Cb, Cr'],
  ['CIE Lab', 'How different do two colours look?', 'measuring a colour error', 'must be computed from linear light and a known white, not from raw codes'],
]} />
<Prose>Some files have a fourth channel, <strong>alpha</strong>, which says how opaque a pixel is. It brings the averaging problem back in another form: a fully transparent pixel still has some colour stored, and a plain average mixes that invisible colour in. So multiply the colours by alpha before resizing and divide afterwards.</Prose>

<H2>{"4. Where is a pixel? Edge and index coordinates"}</H2>
<Prose>So far a pixel had a row and a column. A box corner or the tip of a spoon can lie anywhere, also between pixels, so we need positions with decimals. That takes one decision: where is zero? Lay a ruler along a row of six pixels, starting at the outer edge of the picture.</Prose>
<RulerFigure />
<Prose>These are <strong>edge coordinates</strong> <M>{"(x, y)"}</M>, measured in pixels from the outer top-left corner of the picture, <M>{"x"}</M> to the right and <M>{"y"}</M> <em>down</em>. A picture that is <M>{"W"}</M> wide covers exactly 0 to <M>{"W"}</M>. The pixel in column <M>{"c"}</M> covers <M>{"c"}</M> to <M>{"c+1"}</M>, so its centre is at <M>{"c+0.5"}</M>. To find the pixel that holds a point, round down: the point (2.3, 0.9) lies in column 2, row 0.</Prose>
<Prose>This lesson writes boxes, outlines and keypoints in edge coordinates, because the arithmetic is then free of corrections. A box <M>{"[x_1, y_1, x_2, y_2]"}</M> is <M>{"x_2-x_1"}</M> wide. With whole numbers it covers <Id>{"I[y1:y2, x1:x2]"}</Id>. Scaling the picture by <M>{"s"}</M> scales every <M>{"x"}</M> by <M>{"s"}</M>. Mirroring sends <M>{"x"}</M> to <M>{"W-x"}</M>, so the box from 1 to 4 becomes the box from 2 to 5. (A column <em>number</em> goes to <M>{"W-1-c"}</M> instead: column 0 becomes column 5.)</Prose>
<Prose>There is a second useful ruler. An array has no value at <M>{"x=2"}</M>, which is the line between two pixels. Its values sit at the centres. For reading the array it is handy to have the whole numbers there:</Prose>
<TwoRulersFigure />
<Prose>These are <strong>index coordinates</strong> <M>{"(u, v)"}</M>. The centre of the top-left pixel is (0, 0), and a whole-numbered <M>{"(u, v)"}</M> is the entry <Id>{"I[v, u]"}</Id>. The two rulers are the same ruler, half a pixel apart:</Prose>
<Equation>{"u=x-0.5\\qquad v=y-0.5"}</Equation>
<Prose>Neither is wrong, and both are in daily use. OpenCV’s warps and corner finder, and the formulas for cameras, count from pixel centres. torchvision’s boxes, Pillow’s transforms and COCO’s boxes measure from the edge. The trouble starts when a number moves from one to the other without the half. Take the middle of a picture 640 pixels wide, and shrink the picture to half its size:</Prose>
<ul><li>In edge coordinates the middle is <M>{"x=320"}</M>. Half of that, 160, is the middle of the small picture.</li><li>In index coordinates the middle is <M>{"u=319.5"}</M>. Half of that is 159.75. But the middle of the small picture is at <M>{"u=160-0.5=159.5"}</M>.</li></ul>
<Prose>Scaling an index coordinate directly misses by a quarter of a pixel here. The safe way is to add the half, scale, and subtract it again: <M>{"0.5\\,(319.5+0.5)-0.5=159.5"}</M>. Widths, shifts and other <em>differences</em> between positions need no correction, because the half cancels.</Prose>
<FlowCheck prompt="A tool reports a corner at (u, v) = (9, 4). Your box format uses edge coordinates. Which point do you store, and which array entry holds it?"><Prose>Store <M>{"(x, y)=(9.5, 4.5)"}</M>. The entry is <Id>{"I[4, 9]"}</Id>: row first.</Prose></FlowCheck>
<Prose>Now the question that every resize has to answer. Eight pixels shrink to four. Which position of the input does each output pixel read? Both pictures show the same scene, so their <em>edges</em> should line up. Output pixel <M>{"k"}</M> has its centre at <M>{"k+0.5"}</M> on its own ruler. One output pixel spans <M>{"q=8/4=2"}</M> input pixels, so on the input’s ruler this is <M>{"x=q\\,(k+0.5)"}</M>: 1, 3, 5 and 7. Here is that rule beside two others that are also in use.</Prose>
<GridsFigure />
<Prose>The second rule makes the centres of the outer pixels meet. Its spacing is 7/3 instead of 2, so the content is squeezed a little toward the middle of the small picture: a detail at <M>{"x=2"}</M> of the input lands at 1.14, while its label, scaled by a half, says 1. (When enlarging, the same rule stretches the content away from the middle.) PyTorch calls it <Id>{"align_corners=True"}</Id>. The third just takes <Id>{"I[::2]"}</Id>: the spacing is right, but every position is half a pixel too far to the left. When shrinking <M>{"q"}</M> times, it is off by <M>{"(q-1)/2"}</M> input pixels, which is 3.5 for <M>{"q=8"}</M>. Labels that were scaled with the first rule then sit beside their objects.</Prose>
<Prose>The first rule is the default for the linear resize of Pillow, OpenCV, torchvision and PyTorch, and the one to use. In index coordinates it reads <M>{"u=q\\,(k+0.5)-0.5"}</M>, the form you will meet in library code.</Prose>

<H2>{"5. A value between samples"}</H2>
<Prose>Reading positions such as 1 and 3 fall on the line between two pixels, where the array has no value. We have to make one up from the pixels nearby. This is <strong>resampling</strong>, and the simplest choice, <strong>nearest</strong>, copies the pixel that holds the position.</Prose>
<Prose><strong>Linear</strong> interpolation mixes the two pixels whose centres are on either side, the closer one counting more. Take the row 10, 20, 60, 200 and read it at <M>{"x=1.75"}</M>. In index coordinates that is <M>{"u=1.25"}</M>: a quarter of the way from pixel 1 to pixel 2. So the value is <M>{"0.75\\cdot20+0.25\\cdot60=30"}</M>.</Prose>
<Prose>In a picture there are two directions. Mix along the rows first, then mix the two results down the column. That is <strong>bilinear</strong> interpolation, and it gives each of the four pixels around the point a weight:</Prose>
<BilinearFigure />
<Prose>Along the top edge, <M>{"0.75\\cdot10+0.25\\cdot50=20"}</M>; along the bottom, <M>{"0.75\\cdot30+0.25\\cdot90=45"}</M>. Between those, four tenths of the way down, <M>{"0.6\\cdot20+0.4\\cdot45=30"}</M>. The weight of each pixel equals the area of the part <em>opposite</em> to it, so the four weights always add up to 1.</Prose>
<Prose>A whole resize is a table of such weights: one line per output pixel, one entry per input pixel. For a picture, one table works on the rows and another on the columns. <strong>Which input pixels does an output pixel read, and with what weights?</strong> Start with 32 output pixels and follow one along the row. Then make the output shorter than the input.</Prose>
<RowLab />
<Prose>Enlarging works well. Every input pixel is used, and linear values run smoothly between them. Nothing new appears, though: enlarging adds pixels, not detail. (What a trained network may add, and when that is dangerous, is the subject of <a href="/learn/topic/super-resolution-image-restoration#2-many-sharp-pictures-one-small-one">Super-Resolution</a>.) Shrinking behaves differently. With 4 output pixels, linear reads 8 of the 16 input pixels and nearest reads 4. The rest have no influence at all, however bright they are. The third filter, <em>widened linear</em>, reads all of them; the next section explains it.</Prose>
<Program file="resize.py" />
<Output file="resize.py output">{`row [ 10.  20.  60. 200.] read at x = 1.75: 30.0  weights [0.   0.75 0.25 0.  ]
4 to 8 values: [ 10.   12.5  17.5  30.   50.   95.  165.  200. ]
weights for 12 to 4 values, output pixel 1
  plain   [0. 0. 0. 0. 1. 0. 0. 0. 0. 0. 0. 0.]
  widened [0.    0.    0.111 0.222 0.333 0.222 0.111 0.    0.    0.    0.    0.   ]

[0, 100] enlarged to 4 values
  this file, OpenCV, Pillow    [  0.  25.  75. 100.] [  0.  25.  75. 100.] [  0.  25.  75. 100.]
  PyTorch, align_corners False [  0.  25.  75. 100.]
  PyTorch, align_corners True  [  0.     33.333  66.667 100.   ]

one bright pixel, number 7 of 16, shrunk to 4 values
  OpenCV INTER_LINEAR        [0. 0. 0. 0.]
  PyTorch default            [0. 0. 0. 0.]
  PyTorch, antialias=True    [0.    0.156 0.094 0.   ]
  Pillow BILINEAR            [0.    0.156 0.094 0.   ]
  OpenCV INTER_AREA          [0.   0.25 0.   0.  ]

red channel of the photograph, largest difference from this file (0 to 255 scale)
  100 x 150: plain against OpenCV 0.000, PyTorch 0.000; widened against PyTorch 0.000, Pillow 0.000
  224 x 224: plain against OpenCV 0.000, PyTorch 0.004; widened against PyTorch 0.002, Pillow 0.000
  700 x 900: plain against OpenCV 0.000, PyTorch 0.006; widened against PyTorch 0.006, Pillow 0.000

a step from 0 to 100, enlarged to 12 values with cubic weights
  a = -0.5 : smallest -7.03, largest 107.03, largest difference from the library 0.0000
  a = -0.75: smallest -10.55, largest 110.55, largest difference from the library 0.0000`}</Output>
<Prose>The weight tables of this file give the same photograph as OpenCV, PyTorch and Pillow, to within 0.006 of a code. Note the single bright pixel, though. OpenCV’s linear resize and PyTorch’s default lose it completely; the others keep a trace.</Prose>
<Prose><strong>Deeper: cubic weights.</strong> A cubic filter reads four pixels in each direction instead of two and gives the outer ones slightly negative weights. That keeps edges crisper. It also overshoots: next to a step from 0 to 100, the output above falls to −7 and rises to 107. Clip the result to 0–255 before storing it in eight bits, or the values will wrap round. Libraries choose different cubics: OpenCV and PyTorch’s default behave as <M>{"a=-0.75"}</M>, Pillow and PyTorch with <Id>{"antialias=True"}</Id> as <M>{"a=-0.5"}</M>.</Prose>

<H2>{"6. Shrinking can invent patterns"}</H2>
<Prose>Skipped pixels do worse than lose detail. They can produce patterns that were never there. Read every fourth pixel of two striped pictures:</Prose>
<StripesFigure />
<Prose>In the first, the samples follow the stripes. In the second, each step of 4 pixels jumps over most of a stripe of 5, and lands a little earlier in the next one. The samples show a slow, wide wave. A false pattern of this kind is called <strong>aliasing</strong>. The result alone cannot tell you that it is false: a picture that really had 20-pixel stripes would give exactly the same samples. So it cannot be repaired afterwards. Sound has the same problem: <a href={topic('audio-sampling-spectrograms-speech-data-pipelines', '#3-what-a-sample-rate-cannot-hold')}>Audio Sampling</a> lets you hear it.</Prose>
<Prose>There is a simple rule. To follow a wave you need more than two samples per period. <strong>Reading one pixel in every <M>{"q"}</M> keeps a stripe only if its period is longer than <M>{"2q"}</M> pixels.</strong> For <M>{"q=4"}</M> the limit is 8: a period of 12 is safe, a period of 5 is not. <a href={topic('complex-numbers-fourier-laplace-transforms', '#7-distinguish-a-signal-from-its-samples')}>The lesson on Fourier transforms</a> proves this and finds the false period by arithmetic.</Prose>
<Prose><strong>When does a stripe turn into a false stripe?</strong> The lab shrinks a picture by 4 in two ways. Shorten the period, then tilt the pattern: what counts is the period along the rows and along the columns, not across the stripes.</Prose>
<StripeLab />
<Prose>Just below the limit the false stripes are as strong as the real ones, and with some tilt they lean the wrong way. Averaging first fades them: at period 6 without tilt, the wave keeps 16% of its height. Near the limit, on either side, the enlarged squares look uneven, because fewer than three samples fall in each period. Above the limit they still determine the right stripes. Fading is the honest answer, since the small picture has no room for such stripes.</Prose>
<Prose>The repair follows from that: let every input pixel contribute. When shrinking <M>{"q"}</M> times, make the filter <M>{"q"}</M> times wider. For 12 pixels shrunk to 4, the linear weights then reach across six pixels, and five of them get a share:</Prose>
<WidenFigure />
<Prose>This is called <strong>antialiasing</strong>. It is built into Pillow’s <Id>{"resize"}</Id> for every filter except nearest. It is also what torchvision’s <Id>{"Resize"}</Id> does by default for linear and cubic, and what PyTorch’s <Id>{"interpolate"}</Id> does with <Id>{"antialias=True"}</Id>. OpenCV’s linear resize never does; there, use <Id>{"INTER_AREA"}</Id> for shrinking, which averages the block of pixels behind each output pixel. None of this applies to a warp, the kind of call that turns or shears a picture: <a href="#when-a-move-shrinks-average-first">section 7</a> comes back to that. Here is the difference on a brick wall shrunk 8 times:</Prose>
<BrickFigure />
<Program file="aliasing.py" />
<Output file="aliasing.py output">{`one sample every 4 pixels: a wave survives only if its period is above 8 pixels
period   read every 4th: period found, height of the wave     widened filter: height
  32 px               32.0 px                0.96                              0.88
  12 px               12.0 px                0.84                              0.51
  10 px               10.0 px                0.95                              0.51
   6 px               12.0 px                0.87                              0.12
   5 px               20.0 px                0.90                              0.05

brick wall, 512 x 512: root-mean-square distance from the block average, in codes
      every q-th pixel          OpenCV   Pillow     Pillow    spread of the
  q   from 0   from the middle  linear   bilinear   bicubic   block average
  4     16.1               8.0     4.4        3.5       2.0            22.6
  8     23.6              14.6    13.2        4.5       3.4            17.9
 16     25.4              21.7    20.8        4.6       3.5            11.5

q = 8, OpenCV linear equals the mean of the 4 pixels in the middle of each 64: True`}</Output>
<Prose>At <M>{"q=8"}</M>, OpenCV’s linear resize reads the middle 4 pixels of each block of 64 and ignores the other 60. Reading only the pixel in the middle of each block is worse still: it lands 14.6 codes from the block average, when the average itself varies by only 17.9 (its standard deviation). Starting at pixel 0 instead, as <Id>{"I[::8]"}</Id> does, adds the shift of 3.5 pixels from section 4 to the false patterns, and the distance grows to 23.6. The block average is the reference chosen here, so filters that resemble it score well by design; the crooked joints in the picture need no reference.</Prose>
<Prose>Widening reduces false patterns but does not remove them. In the first table, the stripe with period 5 still leaves a faint wave, 0.05 high instead of 0.90. The same problem appears inside networks wherever a layer skips positions; <a href={topic('convolution-pooling-receptive-fields', '#4-plan-the-geometry-before-stacking-layers')}>Convolution, Pooling & Receptive Fields</a> covers strides.</Prose>

<H2>{"7. One matrix for every move"}</H2>
<Prose>Resizing is one way to move a picture. Cropping, mirroring and turning are others, and a training pipeline chains several. If each step has its own label arithmetic, there are many places for a mistake. It is safer to write every step in the same form.</Prose>
<Prose>In edge coordinates each move is short. Scaling multiplies: <M>{"x'=s_x\\,x"}</M>. Cropping at <M>{"x_0"}</M> subtracts: <M>{"x'=x-x_0"}</M>. A 2 × 2 matrix can scale, mirror and turn, but it always leaves (0, 0) where it is, so it cannot shift. The remedy is a third coordinate that is always 1. A shift is then “add <M>{"t_x"}</M> times that 1”:</Prose>
<Equation>{"\\begin{bmatrix}x'\\\\y'\\\\1\\end{bmatrix}=\\underbrace{\\begin{bmatrix}s_x&0&t_x\\\\0&s_y&t_y\\\\0&0&1\\end{bmatrix}}_{M}\\begin{bmatrix}x\\\\y\\\\1\\end{bmatrix}"}</Equation>
<Prose>The three numbers <M>{"(x, y, 1)"}</M> are the point’s <strong>homogeneous coordinates</strong>. A map of this kind, with last row 0, 0, 1, is an <strong>affine map</strong>: straight lines stay straight and parallel lines stay parallel. (A camera’s view of a tilted plane needs a different last row; the lesson on camera geometry takes that up.) In this lesson <M>{"M"}</M> always goes from the source picture to the output. The building blocks are a shift <M>{"T(t_x, t_y)"}</M>, a scaling <M>{"S(s_x, s_y)"}</M> and a turn <M>{"R(\\theta)"}</M>. Mirroring a picture of width <M>{"W"}</M> is <M>{"T(W, 0)\\,S(-1, 1)"}</M>.</Prose>
<Prose>Moves are chained by multiplying their matrices, and the first move stands on the <em>right</em>, next to the point. Follow the bottom of the cup’s handle through a crop from <M>{"x=150"}</M> and then a resize to half:</Prose>
<ChainFigure />
<Equation>{"M=S(0.5, 0.5)\\,T(-150, 0)=\\begin{bmatrix}0.5&0&-75\\\\0&0.5&0\\\\0&0&1\\end{bmatrix}"}</Equation>
<Prose>One multiplication gives <M>{"0.5\\cdot212-75=31"}</M> and <M>{"0.5\\cdot305=152.5"}</M>, the same as the two steps. The order matters. Halving first and then cropping at 150 would send the point to <M>{"106-150=-44"}</M>, outside the picture. And use the real sizes for the scales, <M>{"s_x=W'/W"}</M> and <M>{"s_y=H'/H"}</M>. Sizes are rounded to whole pixels, so the two can differ slightly even when the shape was meant to stay the same.</Prose>
<Prose>A turn has the matrix from <a href={topic('geometry-trigonometry-coordinate-reasoning', '#5-follow-a-point-around-a-circle')}>the geometry lesson</a>, and it turns about the corner (0, 0). To turn about the middle, shift the middle to the corner, turn, and shift back:</Prose>
<TurnFigure />
<Equation>{"R(\\theta)=\\begin{bmatrix}\\cos\\theta&-\\sin\\theta&0\\\\\\sin\\theta&\\cos\\theta&0\\\\0&0&1\\end{bmatrix}"}</Equation>
<Prose>For a turn about the middle of our photograph, <M>{"M=T(300, 200)\\,R(\\theta)\\,T(-300, -200)"}</M>.</Prose>
<Prose>A positive angle turns the <M>{"x"}</M> axis toward the <M>{"y"}</M> axis. In mathematics class that is anticlockwise, because <M>{"y"}</M> points up. In a picture <M>{"y"}</M> points down, so it is <strong>clockwise on the screen</strong>. Libraries do not agree on this. For the clockwise turn above you write:</Prose>
<ul><li>torchvision <Id>{"affine"}</Id>: angle <strong>+30</strong>.</li><li>torchvision <Id>{"rotate"}</Id>, Pillow <Id>{"rotate"}</Id> and OpenCV <code>getRotation<wbr />Matrix2D</code>: angle <strong>−30</strong>.</li></ul>
<H3>{"Read backwards"}</H3>
<Prose>The matrix says where each source pixel goes, so it is tempting to send every pixel there. But the arrivals do not fill the output grid evenly:</Prose>
<HolesFigure />
<Prose>The remedy is to go through the <em>output</em> pixels instead. For each output centre, ask where it came from, <M>{"M^{-1}(x', y', 1)"}</M>, and read the source there with the interpolation from section 5. Every output pixel then gets exactly one value, or the fill value if it came from outside. This is <strong>inverse mapping</strong>, and all the libraries work this way inside. <a href="/learn/topic/optical-flow-video-understanding#1-a-moving-picture-measured">Optical Flow &amp; Video Understanding</a> reads a second video frame backwards in the same way, with a different movement for every pixel.</Prose>
<Prose>Linear reading mixes neighbours, so each resampling blurs a little. Do not resample at every step. Multiply the matrices first, then read the photograph once. (One exception, for matrices that shrink, comes at the end of this section.) Thirty-six turns of 10° should bring the picture back unchanged:</Prose>
<AgainFigure />
<Program file="warp.py" />
<Output file="warp.py output">{`crop, then halve: M =
 [[  0.5   0.  -75. ]
 [  0.    0.5   0. ]
 [  0.    0.    1. ]]
points [[173, 107], [362, 325]] -> [[11.5, 53.5], [106.0, 162.5]] -> back [[173.0, 107.0], [362.0, 325.0]]
halve, then crop sends the first point to [-63.5  53.5]

turn by +30 (clockwise) about the middle; largest difference from this file's warp, away from the border
  torchvision rotate(angle=-30)                      0.003
  torchvision affine(angle=+30)                      0.003
  Pillow rotate(-30)                                 0.000
  Pillow transform, inverse matrix                   0.000
  OpenCV getRotationMatrix2D((299.5, 199.5), -30)    0.003
  OpenCV warpAffine, converted matrix                0.003
  OpenCV warpAffine, M as it is                     48.093

[0, 100, 200] enlarged by 2 with warpAffine
  M as it is [  0.  50. 100. 150. 200. 200.]
  converted  [  0.  25.  75. 125. 175. 200.]

thirty-six turns of 10 degrees: distance from the photograph inside a centred disc, in codes
  resampled 36 times 13.5     matrices multiplied, resampled once 0.0

one bright pixel (255) in 16 x 16, shrunk 4 times by a warp: brightest output pixel
  this file 0.0   OpenCV warpAffine 0.0   with INTER_AREA 0.0 
  Pillow transform 0.0   torchvision affine 0.0

brick wall, 512 to 64: distance from the average over the area behind each output pixel, in codes
                                      no turn   turn by 30
  warp alone                             13.5        12.5
  averaging resize to 128, then warp      1.5         2.4
  blur (sigma 4), then warp               6.7         6.4`}</Output>
<Prose>Seven library routes run the same turn. Six agree with this file to a few thousandths of a code. The seventh hands <M>{"M"}</M> to OpenCV’s <Id>{"warpAffine"}</Id> without adapting it to pixel centres, and is off by up to 48 codes. Section 10 shows the one-line conversion.</Prose>
<div id="when-a-move-shrinks-average-first"><H3>{"When a move shrinks, average first"}</H3></div>
<Prose><strong>A warp does not average.</strong> For each output pixel it reads the few source pixels around one position, however far apart those positions are. If <M>{"M"}</M> makes the picture 8 times smaller, linear reading uses 4 pixels of every 64 and skips the rest. That is the plain shrinking of section 6, with its false patterns and lost details. The second-last block of the output shows a bright pixel vanishing in the warp of this file and in those of OpenCV, Pillow and torchvision. OpenCV’s <Id>{"warpAffine"}</Id> accepts the flag <Id>{"INTER_AREA"}</Id> and still does not average.</Prose>
<Prose>So when <M>{"M"}</M> shrinks to less than about half, do the shrinking in two steps:</Prose>
<ol><li>Shrink the source with an averaging resize until about a factor of 2 is left. From 512 to 64 pixels, resize to 128 first.</li><li>Warp that smaller picture with a matrix that knows about it: <M>{"M\\,S(4, 4)"}</M>, because its positions must be multiplied by 4 to be positions in the source.</li></ol>
<Prose>Labels still go through <M>{"M"}</M> itself, since they are measured on the source. On the brick wall, turned by 30° and shrunk 8 times, the result lies 2.4 codes from a true average (root mean square), against 12.5 for the warp alone. Blurring the source before the warp also helps (6.4 here), but the width of the blur must be chosen to fit the shrinking. Down to about half size, the four pixels that linear reads cover the area by themselves.</Prose>

<H2>{"8. Move the labels with the picture"}</H2>
<Prose>The matrix that moves the picture also moves everything drawn on it. What to do depends on the kind of label.</Prose>
<Prose><strong>Points and outlines</strong> are the easy case: multiply each point by <M>{"M"}</M>.</Prose>
<Prose><strong>Boxes</strong> need care. A turned box is no longer upright, and an upright box is all that <M>{"[x_1, y_1, x_2, y_2]"}</M> can say. Moving only two opposite corners gives a wrong box. Move all four and put a new upright box around them:</Prose>
<BoxTurnFigure />
<Prose>That box is safe, since the cup is certainly inside, but it is loose. At 30° it has 1.76 times the area of the box around the cup itself. If you have the outline or the mask, turn that and box it afresh. If you only have the box, keep the angles small, and never box a box again and again, because it grows every time.</Prose>
<Prose><strong>Do the outline and the box still fit after the same matrix?</strong> The lab turns, scales and shifts a tiny copy of the photograph. The last control leaves out the half pixel between edge and index coordinates in the picture’s warp, but not in the labels.</Prose>
<MoveLab />
<Prose>At 90° and 180° the two boxes agree. In between, the box around the corners is larger. Forgetting the half pixel does nothing to a pure shift. With scale 3 and no turn, the picture sits 1.41 pixels away from its labels: one pixel across and one down. In a picture this small you can see that. In a large one you would only notice slightly worse results.</Prose>
<Prose><strong>Masks</strong> store a class ID in every pixel, here 0 for table, 1 for saucer, 2 for cup and 3 for spoon. They go through the same matrix as the picture, but IDs are names, not amounts. Mixing them is meaningless:</Prose>
<IdsFigure />
<Prose>Halfway between “table” and “spoon” is not “saucer”. So read masks with nearest, never with linear, cubic or area filters. Nearest skips pixels when shrinking, like any filter that is not widened, and can drop a thin object entirely. If thin objects matter, make one picture per class, with 1 inside and 0 outside, shrink these with averaging, and give each output pixel to the class with the largest share, or keep the shares.</Prose>
<Prose>After a turn, some output pixels came from outside the photograph. Do not fill them with 0, which would claim “table”. Use an <strong>ignore ID</strong> such as 255 and tell the loss and the metrics to skip it.</Prose>
<Program file="annotate.py" />
<Output file="annotate.py output">{`share of pixels: {'table': 0.524, 'saucer': 0.24, 'cup': 0.206, 'spoon': 0.03}
cup box from the mask [173  19 407 308]  torchvision masks_to_boxes [173.  19. 406. 307.]

after one matrix for everything
mask IDs [  0   1   2   3 255]  share with no source pixel 0.002
saucer  four corners [  0.   0. 480. 360.]   outline [ 15.1  27.1 480.  360. ]   mask [ 15  27 480 360]
cup     four corners [ 75.2   0.  457.5 353.8]   outline [141.3   0.  425.3 335.6]   mask [145   0 426 336]
spoon   four corners [ 48.5   0.  264.6 311. ]   outline [ 83.7   0.  183.6 297.4]   mask [ 83   0 179 297]
rim left   [173.0, 107.0] -> ( 421.4,  127.3)  inside
rim right  [407.0, 119.0] -> ( 152.6,   44.7)  inside
handle     [212.0, 305.0] -> ( 296.1,  334.5)  inside
spoon tip  [362.0, 325.0] -> ( 118.8,  295.5)  inside

area of the box around the turned corners, divided by the area of the outline's own box
   0 degrees: cup 1.00   spoon 1.00
  10 degrees: cup 1.39   spoon 1.16
  30 degrees: cup 1.76   spoon 1.44
  45 degrees: cup 1.85   spoon 1.64
  90 degrees: cup 1.00   spoon 1.00

mixing class IDs: the row [0, 0, 3, 3] enlarged to 8
  linear, as numbers [0.0, 0.0, 0.0, 0.75, 2.25, 3.0, 3.0, 3.0]  stored as IDs [0 0 0 1 2 3 3 3]
  nearest            [0 0 0 0 3 3 3 3]

the same sizes through torchvision's typed tensors
  box [ 96.6   9.2 213.4 154. ]  this file [ 96.6   9.2 213.4 154. ]   mask IDs [0 1 2 3]`}</Output>
<Prose>Compare the three boxes for the cup. The outline’s box starts at 141.3 and the mask’s at 145, because part of the cup’s outline is hidden behind the spoon, and the mask only counts what is visible. Decide which of the two your labels mean. The outlines and keypoints in this file are in edge coordinates.</Prose>
<Prose>A move can also change what a label <em>says</em>. After mirroring, the point called “rim left” is on the right, at <M>{"x=421"}</M>, so the names must be exchanged as well as the positions. The same holds for left and right wrists in <a href={topic('pose-estimation-action-recognition', '#1-a-pose-is-a-list-of-named-points')}>Pose Estimation & Action Recognition</a>. A mirrored line of text can no longer be read, and a 6 turned by 180° is a 9. A crop can cut an object away: clip its box to the picture, and drop the label if too little remains. For every augmentation ask three questions. Is the label still true? If not, can it be corrected? Is the object still there?</Prose>

<H2>{"9. Find the silent mistake"}</H2>
<Prose>Before the network sees a picture, the loading code usually does three more things. It divides the codes by 255. It subtracts a fixed mean from each channel and divides by a fixed standard deviation, the same ones as in training. And it moves the channel axis to the front, from <M>{"(H, W, C)"}</M> to <M>{"(C, H, W)"}</M>. The right call for that is <Id>{"permute"}</Id>, which reorders the axes. <Id>{"reshape"}</Id> gives the same shape, but only cuts the same list of numbers into new rows, so almost every value ends up in the wrong place.</Prose>
<Prose>Most mistakes in this lesson leave the shapes intact and raise no error. The first defence is to look at the picture exactly as the network will get it. Here are five mistakes on the small photograph:</Prose>
<SymptomFigure />
<Table caption="From symptom to likely cause" headings={['What you see', 'Likely cause', 'Check']} rows={[
  ['reds are blue, skin is blue', 'channels read as blue, green, red', 'print one pixel of a known colour'],
  ['a coloured mesh instead of a picture', 'reshape used where permute was needed', 'compare one entry before and after'],
  ['bright areas turn dark or gaudy', '8-bit codes ran past 255 and started again at 0', 'compute in floating point, clip, then store'],
  ['everything too dark or too pale', 'sRGB decoded or encoded once too often', 'follow code 128 through the pipeline'],
  ['picture on its side, labels upright', 'the file stores a turned picture and an orientation tag, and one tool ignored the tag', 'compare width and height with the labels’ own size'],
  ['labels fit near one corner and drift away', 'one scale used for both directions, or the wrong size used for the scale', 'overlay the labels near all four corners'],
  ['labels off by the same small amount everywhere', 'half a pixel lost between edge and index coordinates', 'compare one known pixel of the output picture with its moved label'],
  ['objects of a class that is not there, along borders', 'mask resized with mixing', 'compare the sets of IDs before and after'],
]} />
<Prose>The sideways picture deserves a word, since phones produce it all the time. They store the pixels as the sensor saw them and add a note, the <strong>EXIF orientation</strong>, that says how to turn them for viewing. OpenCV’s normal colour reading obeys the note. Pillow’s <Id>{"open"}</Id> does not, until you call <Id>{"ImageOps.exif_transpose"}</Id>. If the labels were drawn on the upright view, one of the two is wrong for you, so turn the picture once, on loading.</Prose>
<Prose>Four small tests catch most of the table. Keep them beside the loading code:</Prose>
<ol><li><strong>One known pixel.</strong> Make a picture with one coloured pixel at a known row and column and check where it ends up, and in which channel.</li><li><strong>One mark off centre.</strong> A mark in the middle survives a mirror, a swap of the axes and a half turn. A mark near one corner does not.</li><li><strong>There and back.</strong> Send points through <M>{"M"}</M> and <M>{"M^{-1}"}</M>; they must return to within rounding. This cannot find a wrong <M>{"M"}</M>, only a wrong inverse, so the fourth test is still needed.</li><li><strong>Overlay.</strong> Draw the final labels on the final picture for a handful of examples, and look.</li></ol>
<H3>{"Deeper: what a trained network notices"}</H3>
<Prose>How much do such mistakes matter to a network? This test uses <a href="/learn/topic/clip-language-supervised-visual-learning#3-two-encoders-one-space">CLIP</a>, a network that turns a picture into a list of 512 numbers describing its content, so that similar pictures get lists that point in similar directions. The program prepares twelve pictures correctly and then wrongly, and compares the two lists: 1 means the same direction.</Prose>
<FeatureFigure />
<Prose>Two comparisons give the scale. Moving a picture one pixel sideways (the column pushed out on one side comes back in on the other) is no mistake at all, and gives 0.992. Two entirely different pictures give 0.54 on average, and 0.89 for the closest pair. Two mistakes land close to “a different picture”: codes not divided by 255, and reshape in place of permute, both at 0.60. The others stay above 0.9 on average. The linear resize without averaging, at 0.985, costs little more than the one-pixel move; the nearest resize, at 0.961, costs more. Every version ran without an error. This is one network and twelve pictures, and it says how far the numbers move, not how many answers would change.</Prose>
<Program file="silent_errors.py" />
<Output file="silent_errors.py output">{`similarity to the correct input              mean    lowest picture
one pixel sideways (for comparison)          0.992   0.973
OpenCV linear resize, no averaging           0.985   0.960
linear light sent instead of codes           0.974   0.959
nearest resize                               0.961   0.898
red and blue swapped (6 colour pictures)     0.939   0.842
height and width swapped                     0.923   0.760
mean and deviation left out                  0.905   0.833
reshape used instead of permute              0.605   0.349
not divided by 255                           0.601   0.330
two different pictures (for comparison)      0.543   0.331   closest pair 0.889`}</Output>
<Prose>This program needs the CLIP weights on your computer. Nothing else in the lesson depends on it.</Prose>

<H2>{"10. Libraries at a glance"}</H2>
<Prose>This section is for looking things up. Every line was run with Pillow 10.2, OpenCV 5.0, PyTorch 2.6 and torchvision 0.21, except the COCO line, which comes from the source of a widely used loader.</Prose>
<Table caption="Which ruler, which grid, which direction?" limit={20} headings={['Call', 'What it does']} rows={[
  ['Sizes', 'Pillow size and OpenCV dsize are (width, height). NumPy shapes and torchvision Resize are (height, width).'],
  ['Linear resize: Pillow, OpenCV, torchvision, PyTorch with align_corners=False', 'Edges line up, the first rule of section 4.'],
  ['PyTorch align_corners=True', 'Outer centres line up, the second rule.'],
  ['Averaging when shrinking', 'Pillow resize and torchvision Resize: yes, except with nearest. PyTorch interpolate: only with antialias=True. OpenCV resize: only INTER_AREA. Warps (OpenCV warpAffine, Pillow transform, torchvision affine): never, so shrink with an averaging resize first, as at the end of section 7.'],
  ['Nearest: OpenCV INTER_NEAREST, PyTorch nearest', 'Read too far to the left, by up to half a step. [0, 10, …, 70] shrunk to 4 gives 0, 20, 40, 60.'],
  ['Nearest: Pillow, OpenCV INTER_\u200bNEAREST_\u200bEXACT, PyTorch nearest-exact', 'Read the pixel at the output centre: 10, 30, 50, 70.'],
  ['OpenCV warpAffine, getRotation\u200bMatrix2D, cornerSubPix', 'Index coordinates. The matrix goes from source to output.'],
  ['Pillow transform with AFFINE', 'Edge coordinates. The matrix goes from output to source.'],
  ['Turn by a positive angle', 'Clockwise: torchvision affine. Anticlockwise: torchvision rotate, Pillow rotate, OpenCV getRotation\u200bMatrix2D.'],
  ['torchvision boxes in v2 transforms', 'Edge coordinates. After a rotation: the box around the turned corners.'],
  ['torchvision masks_to_boxes', 'Returns the last pixel’s index. Columns 3 to 6 and rows 2 to 4 give [3, 2, 6, 4]; the edge box is [3, 2, 7, 5]. Add 1 to the last two numbers.'],
  ['COCO files', 'Boxes are [x, y, width, height] in edge coordinates. Keypoints are pixel indices, so detectron2 adds 0.5 when it loads them.'],
  ['EXIF orientation', 'Applied by OpenCV’s IMREAD_COLOR. Not applied by IMREAD_\u200bUNCHANGED, Pillow open or torchvision decode_image.'],
]} />
<Prose>For OpenCV’s warps, change the coordinates of the matrix itself. Read from the right: turn index into edge coordinates, move, and turn back.</Prose>
<Equation>{"M_{uv}=T(-\\tfrac12, -\\tfrac12)\\;M\\;T(\\tfrac12, \\tfrac12)"}</Equation>
<Prose>This is the <M>{"u=x-0.5"}</M> of section 4, written as a matrix. Enlarging the row 0, 100, 200 to six pixels with the plain <M>{"M"}</M> gives 0, 50, 100, 150, 200, 200, a picture that has slid to the left. The converted matrix gives 0, 25, 75, 125, 175, 200, the same as a resize. The programs do this in <Id>{"for_opencv"}</Id>. When you meet a call that is not in the table, send one known point through it. That takes a minute and settles the question.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"11. Practice"}</H2>
<Prose>Work on paper or with the programs, then open the solution.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Find the pixel — core"}</H3>
<Prose>A frame from a dashboard camera is described as 1280 × 720 and loaded with NumPy. A road sign is at edge coordinates (900.2, 300.7), with the box [850, 260, 950, 420]. Give the array’s shape, the entry that holds the point, the slice that cuts out the box, and the index coordinates of the centre of the point’s pixel. A colleague writes <Id>{"frame[900, 300]"}</Id>. What happens? What would happen for a sign at (400, 300)?</Prose>
<details><summary>Hint</summary><Prose>Rows come first. Round down to find the pixel, and compare each number with the length of the axis it is used on.</Prose></details>
<details><summary>Solution</summary><Prose>The shape is (720, 1280, 3). The point is in <Id>{"frame[300, 900]"}</Id>, and the box is <Id>{"frame[260:420, 850:950]"}</Id>, 160 rows by 100 columns. The pixel’s centre is <M>{"(u, v)=(900, 300)"}</M>, which is (900.5, 300.5) in edge coordinates. <Id>{"frame[900, 300]"}</Id> asks for row 900 of 720 and raises an error. <Id>{"frame[400, 300]"}</Id> would run and return a pixel 100 rows lower and 100 columns to the left of the sign. The second case is the dangerous one.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Mix two exposures — core"}</H3>
<Prose>Two photographs of a street at night were taken from a tripod, with different exposure times. A lamp post has code 40 in one and 210 in the other. You want the average of the two exposures. What do you get by averaging the codes, and what by averaging the light? By how much does the first result fall short in light?</Prose>
<details><summary>Hint</summary><Prose>Decode both codes, average, encode. Then decode the average of the codes to compare light with light.</Prose></details>
<details><summary>Solution</summary><Prose>The codes average to 125. In light, 40 decodes to 0.0212 and 210 to 0.6445; the mean is 0.3328, which encodes to code 156. Code 125 holds only 0.2051, so averaging the codes loses 38% of the light. The mixture looks too dark, and most so where the two exposures differ most.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Which grid was it? — core"}</H3>
<Prose>The row 20, 80, 140, 40, 100, 60 is shrunk to four values with plain linear interpolation. Compute the result with edges lined up. Another tool returns 20, 120, 60, 60. Which rule does it use, and how can you tell without computing all of it?</Prose>
<details><summary>Hint</summary><Prose>Now <M>{"q=6/4"}</M>. Find the four reading positions, subtract 0.5, and split each into a whole number and a fraction.</Prose></details>
<details><summary>Solution</summary><Prose>The positions are <M>{"x=0.75, 2.25, 3.75, 5.25"}</M>, or <M>{"u=0.25, 1.75, 3.25, 4.75"}</M>. The values are <M>{"0.75\\cdot20+0.25\\cdot80=35"}</M>, <M>{"0.25\\cdot80+0.75\\cdot140=125"}</M>, <M>{"0.75\\cdot40+0.25\\cdot100=55"}</M> and <M>{"0.25\\cdot100+0.75\\cdot60=70"}</M>. The other tool returns the first and last input values unchanged, 20 and 60, so it lines up the outer centres. Its positions are <M>{"u=0, 5/3, 10/3, 5"}</M>, and the inner two check: <M>{"80+\\tfrac23\\cdot60=120"}</M> and <M>{"40+\\tfrac13\\cdot60=60"}</M>.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. The blinds that grew — core"}</H3>
<Prose>A security system makes thumbnails by keeping every tenth pixel in both directions. A window with fine horizontal blinds, 12 pixels apart, shows broad bands in the thumbnail. A colleague blames JPEG compression. Explain the bands, predict how far apart they are, name one test that separates the two explanations, and give a repair. Does your repair remove the bands completely?</Prose>
<details><summary>Hint</summary><Prose>After 10 pixels, how far short of a full period of 12 are you? How many samples until you are back in step?</Prose></details>
<details><summary>Solution</summary><Prose>With <M>{"q=10"}</M> only periods above 20 pixels survive, and 12 is below that. Each step of 10 stops 2 pixels short of a full period, so after 6 samples the pattern repeats: bands 6 thumbnail pixels apart, or 60 pixels of the full picture. As a test, make the thumbnail from the uncompressed frame: the bands stay, so JPEG is not the cause. As a repair, average before shrinking, and prefer a widened filter. If the blinds are half black and half white, the thumbnail that keeps every tenth pixel swings over all 255 codes. <Id>{"INTER_AREA"}</Id> leaves bands of 153 and 102, still 6 thumbnail pixels apart, because a block of 10 never holds exactly one full period of 12. Pillow’s widened linear leaves only 122 to 133, a nearly even grey. So the bands become much weaker without quite vanishing.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. One matrix, there and back — core"}</H3>
<Prose>From a 640 × 480 picture, cut the square from (120, 40) to (440, 360), resize it to 224 × 224 and mirror it left to right. Write the single matrix. Where does the point (200, 100) go? Check by sending it back. Then give the matrix that <Id>{"cv2.warpAffine"}</Id> needs.</Prose>
<details><summary>Hint</summary><Prose>The scale is 224/320. The first move stands on the right. Mirroring needs the width of the picture as it is at that moment.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"M=T(224, 0)\\,S(-1, 1)\\,S(0.7, 0.7)\\,T(-120, -40)"}</M>, which gives <M>{"x'=-0.7x+308"}</M> and <M>{"y'=0.7y-28"}</M>. The point goes to (168, 42). Back: <M>{"(308-168)/0.7=200"}</M> and <M>{"(42+28)/0.7=100"}</M>. For OpenCV the scales stay and the shifts change: <M>{"308-0.7\\cdot0.5-0.5=307.15"}</M> and <M>{"-28+0.7\\cdot0.5-0.5=-28.15"}</M>.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Bring predictions home — main task"}</H3>
<Prose>Many detectors take a square but must not distort the picture. The photograph is shrunk until its longer side fits and the rest is padded, which is called a <strong>letterbox</strong>. The network’s boxes, masks and keypoints then belong to the square, and the user wants them on the photograph.</Prose>
<Prose>Write <Id>{"fit(H, W, side)"}</Id>, which returns the matrix from photograph to square, and <Id>{"give_back"}</Id>, which returns a mask, a box and points from the square to the photograph. Test them with the coffee photograph and a square of 320, using the moved labels as if they were predictions. Your code passes if</Prose>
<ul><li>points return to within <M>{"10^{-6}"}</M> pixels;</li><li>the returned mask has the photograph’s size and only IDs 0 to 3, and more than 99% of its pixels agree with the photograph’s mask;</li><li>the cup’s returned box is within one pixel of the box taken from the photograph’s mask;</li><li>a predicted box that reaches into the padding comes back clipped to the photograph.</li></ul>
<details><summary>Hint</summary><Prose>Round the inner size to whole pixels first and compute the two scales from the rounded sizes. The way back is one inverse matrix. <Id>{"warp"}</Id>, <Id>{"move"}</Id>, <Id>{"corners"}</Id> and <Id>{"around"}</Id> from the lesson’s programs do the rest. Fill the padding of the mask with 255.</Prose></details>
<details><summary>Solution</summary><CodeBlock language="python" filename="letterbox.py">{`import json
import numpy as np
from PIL import Image
from annotate import IGNORE, around, box_of, corners, draw_mask
from warp import S, T, move, warp


def fit(H, W, side):
    """The matrix from an H x W photograph into a padded square, and the rectangle it fills."""
    h, w = round(H * side / max(H, W)), round(W * side / max(H, W))
    top, left = (side - h) // 2, (side - w) // 2
    return T(left, top) @ S(w / W, h / H), [left, top, left + w, top + h]


def give_back(M, mask, box, points, H, W):
    """Predictions made on the square, returned to the photograph."""
    back = np.linalg.inv(M)
    box = np.clip(around(move(back, corners(box))), 0, [W, H, W, H])
    return warp(mask, back, H, W, order="nearest", fill=IGNORE), box, move(back, points)


photo = np.asarray(Image.open("coffee.png").convert("RGB"))
labels = json.load(open("coffee-labels.json"))
H, W = photo.shape[:2]
mask = draw_mask(labels["outlines"], H, W)
points = np.array(list(labels["keypoints"].values()))
M, filled = fit(H, W, 320)

square = warp(mask, M, 320, 320, order="nearest", fill=IGNORE)
print("filled rectangle", filled, " scale across", M[0, 0].round(4), " down", M[1, 1].round(4))
print("IDs on the square", np.unique(square), " padding share", (square == IGNORE).mean().round(3))

returned, box, back = give_back(M, square, box_of(square == 2), move(M, points), H, W)
print("largest keypoint error", np.abs(back - points).max())
print("cup box returned", box.round(1), " from the photograph's mask", box_of(mask == 2))
print("IDs returned", np.unique(returned), " pixels that agree", (returned == mask).mean().round(4))
print("a box that reaches into the padding, [20, 30, 100, 90] ->", give_back(M, square, [20, 30, 100, 90], points, H, W)[1].round(1))`}</CodeBlock>
<Output file="letterbox output">{`filled rectangle [0, 53, 320, 266]  scale across 0.5333  down 0.5325
IDs on the square [  0   1   2   3 255]  padding share 0.334
largest keypoint error 1.4210854715202004e-14
cup box returned [172.5  18.8 406.9 308. ]  from the photograph's mask [173  19 407 308]
IDs returned [0 1 2 3]  pixels that agree 0.9953
a box that reaches into the padding, [20, 30, 100, 90] -> [ 37.5   0.  187.5  69.5]`}</Output>
<Prose>The inner picture is 213 pixels high, not 213.3, so the two scales differ in the third decimal. A single scale would shift the bottom of the picture. The mask loses a little along its borders, because it went through the small square; the points lose nothing, because no pixels were involved.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Is the label still true? — deeper"}</H3>
<Prose>For each pair, say whether the label stays true, can be corrected, or must be given up: (a) satellite pictures, north up, labelled with the direction in which a smoke plume drifts, as an angle clockwise from north, mirrored left to right; (b) tomatoes graded green, orange or red, with random hue shifts; (c) a dish of seeds labelled with their number, cropped to the middle half; (d) clock faces labelled with the time, turned by 90°. For each, suggest a safer way to vary the picture.</Prose>
<details><summary>Hint</summary><Prose>Ask what the label claims: a thing, a side, a colour, a count or a direction. Then ask whether the move changes exactly that.</Prose></details>
<details><summary>Solution</summary><Prose>(a) It can be corrected: the angle becomes 360° minus the old one, so 70° turns into 290°. A small shift or scale leaves it true. (b) It must be given up, since the grade <em>is</em> the hue. Change the brightness slightly instead, as changing light would. (c) The number is no longer true. If every seed has a point, count the points inside the crop; without points, give the label up, and mirror or turn the whole dish instead. (d) With numerals on the face, a reader could still tell the time from the turned picture, so the label is true, but real clocks do not hang that way and the network would train on pictures it will never meet. Without numerals the face seems to show another time. Only the hour hand gives it away, a quarter of an hour out of step with the minute hand, and few people or labels would catch that. Small tilts of a few degrees are safer.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://visionbook.mit.edu/">Torralba, Isola and Freeman, Foundations of Computer Vision</a>, free online. The chapters on sampling and aliasing go with section 6, the one on homogeneous coordinates with section 7, and the one on colour with section 3.</li>
<li><a href="https://ppwwyyxx.com/blog/2021/Where-are-Pixels/">Yuxin Wu, Where are pixels?</a> A detector author’s account of half-pixel mistakes in real code, and what fixing them was worth. Read it after section 4.</li>
<li><a href="https://alvyray.com/Memos/CG/Microsoft/6_pixel.pdf">Alvy Ray Smith, A Pixel Is Not a Little Square</a>. A lively argument for pixels as samples. Smith prefers whole numbers at the pixel centres, the index coordinates of section 4.</li>
<li><a href="https://pbr-book.org/4ed/Sampling_and_Reconstruction/Sampling_Theory">Pharr, Jakob and Humphreys, Physically Based Rendering, section 8.1</a>. Sampling and aliasing with the mathematics, from the side of making pictures.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://www.w3.org/TR/css-color-4/">W3C, CSS Color Module Level 4</a>: the sRGB curve, luminance from linear light, why light is mixed linearly, premultiplied alpha.</li>
<li><a href="https://www.itu.int/rec/R-REC-BT.709">ITU-R BT.709</a> and <a href="https://www.itu.int/rec/R-REC-BT.601">BT.601</a>: the two sets of weights in section 3.</li>
<li><a href="https://www.w3.org/Graphics/JPEG/jfif3.pdf">JPEG File Interchange Format 1.02</a>: luma and chroma in JPEG files, chroma with fewer samples.</li>
<li><a href="https://patents.google.com/patent/US3971065A/en">Bayer (1976), Color imaging array</a>, US patent 3,971,065: the filter pattern of section 1.</li>
<li><a href="https://docs.pytorch.org/docs/2.6/generated/torch.nn.functional.interpolate.html">PyTorch 2.6, interpolate</a>: align_corners, antialias, and the difference between nearest and nearest-exact.</li>
<li><a href="https://docs.pytorch.org/vision/0.21/transforms.html">torchvision 0.21, transforms</a>: boxes and masks moved together with images, directions of rotation.</li>
<li><a href="https://pillow.readthedocs.io/en/stable/handbook/concepts.html">Pillow handbook, concepts</a>: coordinates, filters and which pixels they read.</li>
<li><a href="https://github.com/opencv/opencv/blob/5.x/modules/imgproc/include/opencv2/imgproc.hpp">OpenCV, imgproc.hpp</a>: resize and warp documentation in the source.</li>
<li><a href="https://github.com/facebookresearch/detectron2/blob/main/detectron2/data/datasets/coco.py">detectron2, COCO loader</a>: keypoints as pixel indices and the added 0.5.</li>
<li><a href="https://arxiv.org/abs/2104.11222">Parmar, Zhang and Zhu (2021), On Aliased Resizing and Surprising Subtleties in GAN Evaluation</a>: resizing in several libraries compared, and the effect on a quality score.</li>
<li>Photographs: coffee by Rachel Michetti (CC0) and brick from CC0 Textures, both shipped with <a href="https://scikit-image.org/docs/stable/api/skimage.data.html">scikit-image</a>; <a href={files + 'data-provenance.md'}>about the data</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say what one number in a photograph is and what an average of codes gets wrong; convert between edge and index coordinates; compute a resized pixel by hand and say which pixels it ignored; decide when shrinking will invent a pattern; write crop, resize, mirror and turn as one matrix and undo it; move points, boxes and masks with the picture; and catch a silent mistake with a small test.</Prose>
<Prose>Related lessons: <a href={topic('computer-vision-libraries')}>Computer Vision Libraries</a> turns these rules into habits for each tool. <a href={topic('convolution-pooling-receptive-fields')}>Convolution, Pooling & Receptive Fields</a> shows what a network does with the grid. <a href={topic('data-annotation-labeling')}>Data Annotation & Labeling</a> is about where the labels come from. <a href={topic('vision-transformers-vit-deit-swin-dinov2', '#3-change-resolution-deliberately')}>Vision Transformers</a> uses the resize rule of section 4 on position embeddings.</Prose>
<Prose><a href={topic('camera-geometry-calibration-stereo-vision')}>Camera Geometry, Calibration & Stereo Vision</a> continues with index coordinates and the third row of the matrix. Lessons that build on this one: <a href={topic('image-classification')}>Image Classification</a> asks which augmentations help; <a href={topic('object-detection-yolo-detr-rt-detr')}>Object Detection</a> and <a href={topic('semantic-instance-panoptic-segmentation')}>Segmentation</a> predict the boxes and masks moved here; <a href={topic('super-resolution-image-restoration')}>Super-Resolution & Image Restoration</a> tries to guess the detail that enlarging cannot add.</Prose>
</section>
</div> };
