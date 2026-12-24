import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { DirectionFigure, EditFigure, FocusFigure, ForwardFigure, GridFigure, NoticeFigure, OrderFigure, PathsFigure, RegionFigure, RowsFigure, SkipFigure, StepsFigure, StopFigure, TwoFigure, ZoomFigure } from '../../components/lesson-labs/ocr-reading-flow/OcrFigures.jsx';
import { CleanLab, CutLab, ListLab, PathsLab } from '../../components/lesson-labs/ocr-reading-flow/OcrLabs.jsx';
import { Table } from '../../components/lesson-labs/ocr-reading-flow/OcrShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/ocr/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-from-a-picture-to-text-you-can-use", "1. From a picture to text you can use"], ["2-how-wrong-is-a-reading", "2. How wrong is a reading?"], ["3-prepare-the-page-without-erasing-it", "3. Prepare the page without erasing it"], ["4-find-the-lines", "4. Find the lines"], ["5-read-a-line-without-knowing-where-its-letters-are", "5. Read a line without knowing where its letters are"], ["6-a-reader-that-writes-one-character-at-a-time", "6. A reader that writes one character at a time"], ["7-when-the-reader-knows-the-language", "7. When the reader knows the language"], ["8-put-the-page-back-together", "8. Put the page back together"], ["9-other-scripts-and-handwriting", "9. Other scripts and handwriting"], ["10-can-this-amount-be-trusted", "10. Can this amount be trusted?"], ["11-practice", "11. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'OCR & Document Understanding', readTime: '~75 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="ocr-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Pixel positions and resizing, as in Digital Images; feature maps, as in Convolution, Pooling & Receptive Fields; two-way recurrent layers, as in RNNs, LSTMs & GRUs; and the edit table of Dynamic Programming. Section 6 also uses the Attention Mechanism.">Follow one page from its picture to text that can be used: straighten it, find its lines, read them, put them in order, and know which words and amounts still need a second look.</LessonIntro>

<Prose>A seed library pins a notice to its shed door. Someone wants its text: how much money has come in, and whom to send the seed to. Below the notice are two places from a reading of it.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 5, 7, 8 and 10, without the parts marked deeper. Section 6 (a second kind of reader) and section 9 (other scripts and handwriting) can wait. The library, its members and all amounts are invented, and the page was drawn by a program.</Prose>
<NoticeFigure />
<Prose>Nothing in that reading looks wrong. Every word is a word, and the amount is a plausible amount. Now look at the page itself:</Prose>
<ZoomFigure />
<Prose>The name was turned into a vegetable, and five pounds went missing. We put these two mistakes in by hand: the program used in this lesson reads this clean page without a wrong word. But both kinds do happen. Section 7 counts words that were quietly turned into others, and section 10 counts wrong amounts.</Prose>
<Prose>Turning a picture of writing into text is called <strong>optical character recognition</strong>, OCR. This lesson builds it up step by step, and at each step asks the same two questions: what can go wrong here, and would anyone notice?</Prose>

<H2>{"1. From a picture to text you can use"}</H2>
<Prose>Reading a page is several jobs, and letters are only one of them. The program has to find where the lines are. It has to read each one. Then it must decide which line comes after which, because the notice has two columns, a table and a footnote.</Prose>
<StepsFigure />
<Prose>A string of characters is therefore a poor result. A useful one keeps, for every line, its text, its place on the page, its place in the <strong>reading order</strong>, and a <strong>confidence</strong>, the program’s own number for how sure it is. With the box you can go back and look. Without it, nobody can check the 403.50.</Prose>
<Table caption="The usual chain of steps. Each one works on what the step before it left over." headings={['Step', 'Takes', 'Hands on', 'A mistake here looks like']} rows={[
  ['prepare', 'a photograph or scan', 'a straight, even page', 'lost dots and commas'],
  ['find lines', 'the page', 'one box or outline per line', 'missing text, or two lines read as one'],
  ['read', 'one line as a picture', 'characters and a confidence', 'a wrong letter or digit'],
  ['order', 'all lines with their boxes', 'one text', 'right words in the wrong place'],
  ['check', 'the text', 'accept, or ask a person', 'an error that everybody trusts'],
]} />
<Prose>Some systems do several steps inside one network, and section 10 comes to them. The questions stay the same. Boxes are written <M>{"[x_1, y_1, x_2, y_2]"}</M> in the edge coordinates of <a href={topic('digital-images-sampling-color-geometric-transforms', '#4-where-is-a-pixel-edge-and-index-coordinates')}>Digital Images</a>: x to the right, y down, in pixels from the top left corner.</Prose>
<Prose>Before improving any step we need a number that says how wrong a reading is.</Prose>

<H2>{"2. How wrong is a reading?"}</H2>
<Prose>Lay the true text and the reading beside each other so that as few places as possible differ. Three things can happen at a place: a character is <strong>wrong</strong>, <strong>missing</strong>, or <strong>extra</strong>.</Prose>
<EditFigure />
<Prose>The smallest total of such changes is the edit distance, and <a href={topic('dynamic-programming-states-transitions-optimization', '#4-align-two-sequences')}>Dynamic Programming</a> shows the table that finds it. Divide it by the length of the <em>true</em> text and you have the <strong>character error rate</strong>, CER. Do the same with whole words instead of characters and you have the <strong>word error rate</strong>, WER.</Prose>
<Equation>{"\\text{CER}=\\frac{\\text{wrong}+\\text{missing}+\\text{extra}}{\\text{characters in the true text}}"}</Equation>
<Prose>For “Total 408.50” read as “Total 403.50” that is 1 of 12 characters, 8%, and 1 of 2 words, 50%. The other example shows that the rate is not a percentage of anything that could be full: 14 read as “l4 kg net” has 8 errors for 2 true characters, so its CER is 400%. A reader that invents text can go far above 100%.</Prose>
<Program file="scores.py" />
<Output file="scores.py output">{`true text                 text read                  wrong missing extra   CER            WER
Total 408.50              Total 403.50                  1       0     0   1/12 =    8%  1/2 =   50%
Total 408.50              Tota1 4O8,50                  3       0     0   3/12 =   25%  2/2 =  100%
14                        l4 kg net                     1       0     7   8/2 =  400%  3/1 =  300%
Kole Marsh owes 14.20     kale Marsh owes 142.0         2       1     1   4/21 =   19%  2/4 =   50%

one reading, three normalisations: 'bring a tin dry the seed first'
  spaces and accents only  7/31
  and case ignored         1/31
  and punctuation dropped  0/30

two lines, pooled: 1/38  mean of the two rates: 0.25

right-hand column: 5 lines, 4 reported, 3 found, 2 found and read
  precision 0.50  recall 0.40`}</Output>
<Prose>Compare the first two rows. The second reading has three times the errors, but anyone can see that “Tota1 4O8,50” is damaged. The first has the lowest rate in the table, and it is the one that does harm. <strong>An error rate counts characters. It does not know which of them matter.</strong></Prose>
<Prose>Two choices are hidden in every such number. The first is the <strong>normalisation</strong>: what is made equal before counting. The same reading of “Bring a tin.” scores 7, 1 or 0 errors above, depending on whether capitals and punctuation count. Here only accents and spaces are tidied: each accented letter becomes one character, and every run of spaces or line ends becomes one space. <a href={topic('text-preprocessing-cleaning-tokenization-normalization-deduplication')}>Text Preprocessing</a> explains the forms of Unicode behind this. The second choice is how lines are combined. Pooling adds up all errors and all characters: 1 of 38. Averaging the two rates gives 25%, because the two-letter line counts as much as the long one. This lesson pools.</Prose>
<FlowCheck prompt="A page holds only “OK”. A program returns an empty text for it, and another returns “OK OK OK”. What are the two character error rates?"><Prose>The empty text misses both characters: 2/2 = 100%. The other has 6 extra characters, two spaces and four letters: 6/2 = 300%. Saying nothing can never score worse than 100%.</Prose></FlowCheck>

<H2>{"3. Prepare the page without erasing it"}</H2>
<Prose>Photographs of pages are grainy, dark in one corner, and turned. Cleaning them sounds like a free improvement. Here is one full stop in two common fonts, before and after a <strong>median filter</strong>, which replaces every pixel by the middle value of its neighbourhood and is a standard cure for grain.</Prose>
<StopFigure />
<Prose>The larger the neighbourhood, the larger the marks it removes. A full stop is just a small mark. In Source Sans it is about 6 pixels wide on this page, with rounded corners, so in a 7 × 7 neighbourhood the ink is never the majority. In Noto Serif a grey rest survives. That is enough to change the text:</Prose>
<Table caption="A clean page and a 7 × 7 median filter, read by Tesseract 5.4.0. Three generated text columns per font, 42-pixel type, 300 dots per inch." headings={["Font", "Full stops wrong or missing", "CER before", "CER after the filter"]} rows={[["Source Sans", "30 of 30", "0.14%", "4.1%"], ["STIX", "30 of 30", "0.07%", "14.2%"], ["Poppins", "29 of 30", "0.07%", "2.8%"], ["DejaVu Serif", "27 of 30", "0%", "4.1%"], ["Roboto", "22 of 30", "0.07%", "2.3%"], ["Inter", "5 of 30", "0.07%", "1.2%"], ["Fira Code", "0 of 30", "0.48%", "1.5%"], ["Noto Serif", "0 of 30", "0.07%", "0.97%"]]} />
<Prose>Over all 8 fonts the error rate after the filter is 3.9%. That looks like a small price. In Source Sans it means that no sentence ends, and that 611.90 is read as 611 90; in Poppins it became 61190. An average over fonts hides this, so look at the marks you need, in the font you have.</Prose>
<Prose><strong>When does cleaning remove the text?</strong> The lab shows a piece of the page and what the reading program Tesseract, version 5.4.0, makes of three such pages. Start with the clean page, then give each damaged page its fitting step, and then a wrong one.</Prose>
<CleanLab />
<Prose>The same step can rescue one page and ruin the next. Over all fonts a limit for each place takes the page in shadow from 23.0% to 0.08%, and the grainy page from 5.9% to 66.4%, because it turns every speck of grain into ink. Straightening a straight page changes next to nothing. And even where the 7 × 7 filter helps, on the grainy page, it costs 23 of 240 full stops, while 3 × 3 costs none.</Prose>
<H3>{"Resolution, angle and light"}</H3>
<Prose>Grain is only one of the damages. Three others are common, and each has its own remedy.</Prose>
<Table caption="Damage and remedy: character error rate of Tesseract 5.4.0, all fonts of the table above pooled." headings={["Page", "CER as it is", "Step", "CER after it"]} rows={[["grainy", "5.9%", "median filter 3 × 3", "0.10%"], ["turned 3°", "0.98%", "none tried", "–"], ["turned 8°", "7.6%", "straightened", "0.09%"], ["in shadow", "23.0%", "one limit, chosen by Otsu’s method", "23.1%"], ["in shadow", "23.0%", "one limit, middle grey (128)", "10.8%"], ["in shadow", "23.0%", "one limit, 60", "0.17%"], ["in shadow", "23.0%", "a limit for each place", "0.08%"], ["grainy", "5.9%", "a limit for each place", "66.4%"]]} />
<Prose><strong>Resolution</strong> is given in dots per inch, dpi: how many pixels one inch of paper gets. The type in this test is 42 pixels high at 300 dpi, about ten points. Reading stays easy for a long time and then breaks down: the error rate is 0.12% at 300 dpi, 0.07% at 150, 0.35% at 100, 4.0% at 75 and 31.5% at 60. Enlarging a small picture afterwards adds pixels but no detail, and a network that “restores” detail has to guess it, as <a href={topic('super-resolution-image-restoration')}>Super-Resolution & Image Restoration</a> shows. A guessed digit is the last thing we want here. Scan again if you can.</Prose>
<Prose><strong>Angle.</strong> The angle by which a page is turned is called its <strong>skew</strong>; positive means clockwise as you see it. A few degrees are enough to do harm, as the table shows, and the harm is nearly gone after straightening. To find the angle, turn a small copy of the page a little at a time and add up the ink in each pixel row. When the lines lie flat, rows of ink alternate sharply with empty rows. The program keeps the angle at which neighbouring rows differ most. On these pages, which are clean and have straight lines, it is right to a tenth of a degree. A photograph of a curled page has no single angle, and needs a bent correction.</Prose>
<Prose><strong>Light.</strong> Many programs first turn the page into pure black and white by a limit: darker is ink, lighter is paper. With a shadow over one corner the two usual choices fail. The middle grey, 128, leaves 10.8% of the characters wrong. The method of Otsu picks the limit that splits the pixels into two groups, each as even as possible, and leaves 23.1%, no better than the untouched page. Both turn shaded paper into ink.</Prose>
<Prose>A much lower limit works. With 50, 60 or 70 the error rate over all 8 fonts is 0.15%, 0.17% or 0.15%. On these pages the darkest paper still has the value 77 and the ink is about 20 or darker, so there is room between them. That room has to be found for each page, and it can vanish: once the paper in the shadow is as dark as ink in the light, no single limit can separate the two. A limit computed for each place, from the average of its surroundings, follows the shadow and does not need this search. It gave 0.08% here.</Prose>
<Program file="prepare.py" />
<Output file="prepare.py output">{`turned   0 degrees: found   0.0, rows without ink 61% before, 61% after
turned   2 degrees: found   2.0, rows without ink 33% before, 62% after
turned  -7 degrees: found  -7.0, rows without ink 33% before, 70% after

shadow 0.7: of the page's ink pixels, how many are kept; of its paper, how much turns into ink
  one limit, 128             100.0%   20.3%
  one limit, chosen (Otsu)   100.0%   43.8%
  one limit, 60               93.7%    0.0%
  a limit for each place     100.0%    0.4%

inner size of a full stop in 42-pixel type, and its dark pixels after a median filter
  font               size     before   3x3   5x5   7x7
  DejaVuSans         4 x 5        20    16     8     0
  DejaVuSerif        5 x 5        21    21    13     0
  DejaVuSansMono     5 x 6        30    26    18    12
  STIXGeneral        5 x 5        21    21    13     0`}</Output>
<Prose>The last table of the program uses fonts that come with matplotlib, so you can run it as it is. The stop of DejaVu Sans Mono survives the 7 × 7 filter, and the other three do not. So treat every cleaning step as a change to the text. Use it for the damage it is meant for, and afterwards count full stops, commas and dots on the i.</Prose>

<H2>{"4. Find the lines"}</H2>
<Prose>The sums of ink that straighten a page also find its lines. Between two lines there is a row with no ink.</Prose>
<RowsFigure />
<Prose>This is quick and needs no training. It also breaks easily. Turn the page by three degrees and the end of one line reaches the height of the next, so no row between them is empty. And it knows nothing about columns: in the straight picture both columns of the notice fall into the same five peaks. For scanned pages that can be handled with a few rules. For a photograph of a shop front it cannot.</Prose>
<Prose>Modern detectors train a network to mark text pixel by pixel. Two neighbouring lines then easily melt into one mark. Two well-known designs avoid that in different ways.</Prose>
<ul><li><strong>Characters and links.</strong> CRAFT (2019) predicts two pictures: one is bright at the centre of each character, the other is bright <em>between</em> characters that belong together. Joining the bright parts gives words of any shape. Its authors report trouble with Bangla and Arabic, where letters join and have no clear centres.</li>
<li><strong>Shrunken regions.</strong> DBNet (2019) is trained to mark only the core of each piece of text, its outline moved inwards. Cores of neighbouring lines do not touch. Afterwards each core is grown back by a distance computed from its area and outline.</li></ul>
<RegionFigure />
<Prose>The result can be a straight box, a turned box or a <strong>polygon</strong>, an outline with many corners. For a scanned page a straight box is enough. For curved or slanted writing, a straight box includes parts of other lines, and the reader will read those too. With a polygon, the strip can be cut out and straightened before reading. <a href={topic('semantic-instance-panoptic-segmentation')}>Semantic, Instance & Panoptic Segmentation</a> explains how networks that mark pixels are trained, and <a href={topic('object-detection-yolo-detr-rt-detr')}>Object Detection</a> how boxes are compared.</Prose>
<Prose>From here on, each line is a picture of its own, 32 pixels high in our case, and as wide as it needs to be.</Prose>

<H2>{"5. Read a line without knowing where its letters are"}</H2>
<Prose>A network can turn a line into a row of narrow <strong>columns</strong> and say for each one which character it sees. In our reader, convolution layers shrink the 32 rows of the picture to 2 but only halve its width, so there is one column for every 2 pixels. A two-way recurrent layer then lets each column know what stands to its left and right. But an m is several columns wide and a full stop hardly one, and the training data only says which text the line holds, not where each letter lies. So how do many columns become few characters?</Prose>
<Prose>The idea of <strong>CTC</strong>, connectionist temporal classification (2006), is to let every column speak, and then to tidy up. Each column names one character, or a special symbol, the <strong>blank</strong>, written − here. A blank means “no new character in this column”. It is not a space; a space is a character like any other. One symbol per column makes a <strong>path</strong>. To <strong>collapse</strong> a path, first join repeats, then drop the blanks: 1 1 − 0 becomes 1 − 0 and then 10.</Prose>
<Prose>Start with the smallest case, a line of only two columns. In each, the network gives the blank 0.6 and the character 1 0.4. A path’s probability is the product of its columns’ probabilities.</Prose>
<TwoFigure />
<Prose>The best single path is the empty one, with 0.36. But three different paths read 1, and together they have 0.64. So the most probable <em>text</em> is 1, although the most probable <em>path</em> says that nothing is there.</Prose>
<H3>{"Why the blank is needed"}</H3>
<Prose>Now take the 100 of the notice. Suppose the network cuts it into five columns, numbered from 0, and gives these probabilities. We made them up so that the sums can be followed by hand.</Prose>
<GridFigure />
<Prose>Write <M>{"p[j, c]"}</M> for the probability of symbol <M>{"c"}</M> in column <M>{"j"}</M>, with <M>{"j=0,\\dots,J-1"}</M>. (Papers mostly write <M>{"t"}</M> and <M>{"T"}</M>, from speech, where the columns are steps in time.) The largest value in each column gives the path 1 0 − 0 −, which collapses to 100. The blank in column 2 does real work. Without it the zeros would be repeats and would be joined: 1 0 0 0 − reads 10.</Prose>
<Prose>This gives the first rule about size. <strong>A text needs one column per character, plus one more for every pair of equal neighbours.</strong> So 100 needs at least four columns and 101 only three. A network that shrinks the width too much cannot write some lines at all, and narrow letters such as the ll of “still” are the first to suffer. That is why networks for reading shrink the height of a line more than its width.</Prose>
<H3>{"All paths to one text"}</H3>
<Prose>Seven of the 243 paths through five columns read 100:</Prose>
<PathsFigure />
<Prose>The probability of a text is the sum over all its paths. Training uses exactly this sum. For a training line that says 100, the loss is</Prose>
<Equation>{"-\\ln P(\\text{100})=-\\ln 0.21264=1.548"}</Equation>
<Prose>and lowering it raises all seven paths together, each in proportion to its share of the sum. Nobody ever marks where a letter lies. That is what made CTC so useful: a picture of a line and its text are enough.</Prose>
<H3>{"Best path or best text?"}</H3>
<Prose>For reading, there are now two candidates. The <strong>best path</strong> takes the largest value in each column; it is quick, and most systems start there. The <strong>best text</strong> has the largest sum. <strong>Why can the two differ?</strong> Follow a text through the grid. Then raise the blank in column 2, and compare the blurred grid with a sharp one.</Prose>
<PathsLab />
<Prose>With the values of the drawing, the best path reads 100, but 10 is more probable as a text: 0.37107 against 0.21264. It has 35 paths, five times as many. Here the quick answer is the right one, because the notice does say 100. So adding up all paths is not a way to be right more often in every case; it answers the question “which text is most probable <em>according to the network</em>”, and the network can be mistaken. When it is sure of itself, as in the sharp grid, both answers agree.</Prose>
<Prose>There are too many texts to add up each one. A <strong>beam search</strong> walks through the columns from left to right and keeps only the best few beginnings, as in <a href={topic('sequence-to-sequence-encoder-decoder', '#5-generate-an-answer-then-search-more-than-one-route')}>Sequence-to-Sequence</a>. For CTC it keeps two numbers for each beginning: the probability of paths that end in a blank, and of those that do not. Only after a blank can the same character start again.</Prose>
<Program file="ctc.py" />
<Output file="ctc.py output">{`two columns, blank 0.6 and 1 0.4 in each
  --  0.36  reads ''
  -1  0.24  reads '1'
  1-  0.24  reads '1'
  11  0.16  reads '1'

five columns: paths that read 100
  -10-0  0.00024
  1-0-0  0.00384
  10--0  0.01680
  10-0-  0.11760
  10-00  0.05880
  100-0  0.01344
  110-0  0.00192
best path 10-0- reads 100
best texts 10 0.37107, 100 0.21264, 101 0.09720
fewest columns for 100: 4  for 101: 3

forward table for 100, one line per place of z, columns j = 0 to 4
  -  0.10000  0.02000  0.01000  0.00200  0.00120
  1  0.80000  0.09000  0.01100  0.00210  0.00041
  -  0.00000  0.16000  0.12500  0.02720  0.01758
  0  0.00000  0.56000  0.32400  0.32200  0.10539
  -  0.00000  0.00000  0.28000  0.12080  0.26568
  0  0.00000  0.00000  0.00000  0.19600  0.09504
  -  0.00000  0.00000  0.00000  0.00000  0.11760
sum of the last two places 0.21264, loss 1.548
beam of  1: 10 0.20160
beam of  2: 10 0.36102, 100 0.21264
beam of 20: 10 0.37107, 100 0.21264
PyTorch's ctc_loss for 100: 1.548`}</Output>
<Prose>The last lines hold a small trap. A beam that keeps one beginning is not the best path: it reads 10, not 100. A beam of 2 finds 10 as well, but with 0.36102, a little under the true 0.37107, because paths that belonged to dropped beginnings are lost.</Prose>
<H3>{"Deeper: add up the paths without listing them"}</H3>
<Prose>With 80 columns and 68 symbols nobody can list the paths. The way out is a table. Write the text with blanks around every character, <M>{"z"}</M> = − 1 − 0 − 0 −. A text of <M>{"U"}</M> characters gets <M>{"2U+1"}</M> places. Let <M>{"\\alpha[j, s]"}</M> be the total probability of all beginnings that stand on place <M>{"s"}</M> after column <M>{"j"}</M>.</Prose>
<ForwardFigure />
<Prose>A beginning can stay on its place, or move one place on. It can also jump over a blank, but only if the characters on both sides differ. For the first zero in column 2 all three are allowed, since 1 and 0 differ:</Prose>
<Equation>{"\\begin{aligned}\\alpha[2,3]&=p[2,\\text{0}]\\,(0.56+0.16+0.09)\\\\&=0.4\\cdot0.81=0.324\\end{aligned}"}</Equation>
<Prose>For the second zero in column 3 the jump would come from the first zero, an equal character, so only two arrows remain: <M>{"0.7\\,(0+0.28)=0.196"}</M>. A path may end on the last character or on the blank after it, so the total is <M>{"0.09504+0.1176=0.21264"}</M>, the same as the seven paths. The table has one row per place and one column per step, instead of one entry per path. It is the forward algorithm of <a href={topic('hidden-markov-models-hmm')}>Hidden Markov Models</a> on a chain that only moves forward.</Prose>
<Prose>Products of a hundred small numbers soon fall below what a computer can store, so real code adds logarithms instead, or rescales each column. The program compares its loss with PyTorch’s, which works in logarithms. Trained CTC networks also have a typical look: most columns say blank, and each character shows up as a narrow peak. So the peaks tell the order of the characters well, and their exact positions less well.</Prose>

<H2>{"6. A reader that writes one character at a time"}</H2>
<Prose>CTC lets every column decide by itself, once the network has looked at the whole line. The other family works like a person copying a text: look at one place, write a character, move on, and stop when finished. This is the <a href={topic('attention-mechanism-bahdanau-luong')}>attention decoder</a> from translation. Before each character it computes a weight for every column, its focus, and it also knows what it has just written.</Prose>
<Prose>That second input is a strength: after “Octo” the letters “ber” are likely, even if they are smudged. But nothing forces the focus to move from left to right. It may go back and read a part twice, or jump ahead.</Prose>
<FocusFigure />
<Prose>Both failures have been reported for real systems. A 2017 study of reading words in photographs called it attention drift; its example is “83KM” read as “831K”. Nougat, a 2023 network that writes out whole pages of scientific papers, fell into repeating itself on 1.5% of its test pages, more often on kinds of documents it had not been trained on, and could not get out by itself. A CTC reader cannot loop: it has one symbol per column, and the columns are used once, in order. It has weaknesses of its own. It can lose one of two equal neighbours, it needs enough columns, and it has no built-in memory of what it has written.</Prose>
<H3>{"The two readers side by side"}</H3>
<Prose>We trained small readers of both kinds with the same network in front: three of each, 1,200 steps of 64 lines, drawn in eight fonts, with 8 to 28 characters per line. The attention reader is the larger one, with 1.41 million weights against 0.82 million. The 400 test lines of each kind use four other fonts, and no line, word or made-up name from training. Two of these fonts have a fairly close relative among the eight: laid over each other, the letters of Poppins and Inter share 0.81 of their joint area, and those of DejaVu Sans and Roboto as much.</Prose>
<Prose>The number of steps was not our first plan. A rule written beforehand allowed up to 6,000 steps, fewer if they took too long. After one trial of each kind, 600 steps long, it allowed none at all on our busy computer. We replaced it by 1,200, chosen from the time we had, although the attention trial still got 18.6% of the characters of the validation lines wrong, against 4.1% for CTC. No test line had been read by then. After 1,200 steps these errors were 1.1 to 2.7% for attention and 2.1 to 3.2% for CTC, so attention had caught up.</Prose>
<Table caption="Character error rate, pooled over three readers of each kind and 400 test lines per row. All readers were trained on lines of 8 to 28 characters." headings={["Test lines", "CTC", "Attention", "Attention minus CTC, in points (95% interval)", "Pairs of readers in which attention is better"]} rows={[["12 to 24 characters", "4.9%", "5.4%", "+0.5 (−0.3 to +1.3)", "1 of 3"], ["with a pair of equal digits", "5.3%", "4.4%", "−0.9 (−1.7 to −0.1)", "3 of 3"], ["the same lines without the pair", "5.0%", "4.3%", "−0.7 (−1.5 to +0.3)", "2 of 3"], ["40 to 60 characters", "5.1%", "37.4%", "+32.3 (+31.3 to +33.3)", "0 of 3"], ["12 to 24 characters, blurred", "39.9%", "47.6%", "+7.7 (+2.4 to +15.2)", "0 of 3"]]} />
<Prose>The two readers of a pair saw the same training lines, and the intervals come from drawing test lines and readers again. The sign changes from row to row. On the first lines we found no clear difference. With a pair of equal digits attention is better by 0.9 points, though in one pair of readers by less than 0.1. On blurred lines it is worse by 7.7 points, but that runs from 2.2 in one pair to 15.5 in another. Three readers of each kind are few, so do not make a rule of these differences.</Prose>
<Prose>The fourth row is of another size. On lines longer than any in training the attention readers fall apart: in 1,179 of 1,200 readings they leave out four or more characters in a row, and the CTC readers do so in none. On blurred lines it is the other way round. There CTC leaves out such a piece in 236 of 1,200 readings, and attention in none, because it writes something wrong instead. (<a href="/learn-code/ocr/compare.py">compare.py</a> recomputes the table, these counts, the guesses below and the word-list shares of section 7.) Here is an attention reader on a long line:</Prose>
<SkipFigure />
<Prose>The text that comes out is made mostly of real words from the line, in the right order. Nothing in it says that four words are gone. True loops were rare but did occur: one reader turned “while Toy” into “while” and then wrote “Tovle” 14 times. These readers had never seen a line of more than 28 characters. Whether longer training lines would cure them we did not test, so this is a result about these small readers and not about attention in general. The lesson for use is wider: <strong>test a reader on lines as long as yours.</strong></Prose>
<Prose>Before trusting such a table, ask what a cheat could score. Our cheats scored badly, as they should. Writing the commonest training line under every picture gets 85% of characters wrong. A program that knows the 76,800 training lines of one reader by heart, and may pick the closest one to the true text, gets 50% of characters wrong and no line right; choosing a training line by the width of the picture alone gets 95% wrong. An empty picture is a useful check too. All three CTC readers wrote nothing. Two of the three attention readers filled it with long rows of digits, mostly ones and fours.</Prose>
<Prose>Two smaller results. The CTC readers lose a little on pairs of equal digits, 0.34 points with an interval from 0.11 to 0.60 against the same lines without the pair; for attention we found no difference. And on the lines of the first row the font matters more than the kind of reader: from 0.5% in DejaVu Sans to 8.4% in STIX for CTC. The attention readers rank the four fonts in the same order.</Prose>
<Prose>The program trains either reader. It makes 40 steps unless you ask for more, which shows the parts working and not a useful reader. On the processor of our busy laptop these 40 steps took almost 5 minutes. At that speed 1,200 steps would take more than two hours.</Prose>
<Program file="reader.py" />

<H2>{"7. When the reader knows the language"}</H2>
<Prose>A smudged word can often be read because only one real word fits. A program can do the same. It takes the best few texts from the beam and adds a second opinion: a <strong>word list</strong>, or a <strong>language model</strong> that says how likely a text is. A weight <M>{"\\lambda"}</M> sets how much that opinion counts:</Prose>
<Equation>{"\\begin{aligned}\\text{total}={}&\\ln P(\\text{text}\\mid\\text{picture})\\\\&-\\lambda\\cdot(\\text{unlisted words})\\end{aligned}"}</Equation>
<Prose>With a language model the second term is <M>{"\\lambda\\,(\\ln P_{\\text{LM}}(\\text{text})+\\beta\\cdot\\text{length})"}</M>. The bonus <M>{"\\beta"}</M> for each character is there because every further character makes a text less probable, and short texts would win for that reason alone.</Prose>
<Prose>This helps with ordinary words. But the name on the notice is Kole, and the page also speaks of kale. If the second opinion counts enough, the reader writes what it expects instead of what is there. The result is a real word, so no spelling check will find it. We call this a <strong>silent correction</strong>.</Prose>
<Prose><strong>What does the word list repair, and what does it hide?</strong> We trained three small CTC readers, alike except for their training lines and their random start. (Section 6 compares them with another kind of reader.) On clear lines they get 4.9% of the characters wrong. The lab shows blurred lines, and rescores the best texts of one reader. It is the best of the three on such lines, with 28.9% of characters wrong; the second and the third have 49.2% and 41.6%. The word list contains every ordinary word of this test, which is the best case for a list. Start with the penalty at 0 and raise it. Then change the line.</Prose>
<ListLab />
<Prose>Only 16% of the ordinary words are read right without a penalty. How does that fit the 4.9% of wrong characters? That number was for clear lines. These are blurred more than any in training, and on such lines the same three readers get 39.9% of the characters wrong. A word is right only if all its letters are, so few whole words survive.</Prose>
<Table caption="Three CTC readers on blurred lines: share of 1,035 words per reader, without a penalty and with a penalty of 8 for each unlisted word. A word that was read once counts once, even if the page has it twice." headings={["Words on the page", "Outcome", "All three", "Reader in the lab", "Second reader", "Third reader"]} rows={[["ordinary", "read right", "15.8% → 28.5%", "28.5% → 48.5%", "5.6% → 11.2%", "13.3% → 25.7%"], ["one letter altered", "silently turned back", "2.0% → 7.1%", "2.6% → 10.2%", "1.8% → 4.9%", "1.5% → 6.1%"], ["one letter altered", "read as they stand", "11.1% → 8.6%", "22.3% → 16.8%", "2.6% → 2.4%", "8.5% → 6.6%"]]} />
<Prose>The three readers are very unequal, but each row moves the same way in all of them. The list repairs ordinary words, and it also hides more of the altered ones. Names that are not in the list gain nothing, since almost every reading of them is unlisted too. (A letter model in place of the list behaves in the same way: 25% of ordinary words right, 4.8% of altered words turned back.)</Prose>
<H3>{"The same in a finished program"}</H3>
<Prose>Tesseract comes with lists of words, numbers and punctuation. We made a second copy of its data without them, took 124 common words, and changed one letter in each to a similar one. Every item was drawn in Noto Serif and in Source Sans, at a coarse 75 dots per inch.</Prose>
<Table caption="Tesseract 5.4.0 with and without its lists, 75 dpi. 248 items per row: 124, each in two fonts." headings={["On the page", "Outcome", "With lists", "Lists removed"]} rows={[["common words", "read right", "213", "157"], ["amounts", "read right", "138", "103"], ["words with one letter changed", "read as they stand", "113", "115"], ["words with one letter changed", "silently turned back", "58", "28"], ["words with one letter changed", "other mistakes", "77", "105"]]} />
<Prose>The lists help, with amounts too. For the changed words the character error rate is about the same both ways, 9.3% and 9.6%, and so is the number of right readings. What the lists do is turn visible mistakes into invisible ones. In 30 cases only the version with lists hid the change; the reverse never happened. An error rate alone would not have shown this. And it is not only a matter of poor pictures: at 300 dpi, where every common word and every amount was read right with and without lists, 12 of the 248 changed words were still turned back with the lists and 3 without.</Prose>
<Prose>The lists do not explain all of it: 28 words were turned back without them. Perhaps the network has itself learned how common words are spelled; we did not test that.</Prose>
<Prose>Tesseract’s own guide advises switching the lists off with the settings <Id>{"load_system_dawg"}</Id> and <Id>{"load_freq_dawg"}</Id>. In version 5.4.0 these settings had no effect in our test. The source shows why: the function that loads the line reader’s lists is handed only the names of your own word and pattern files, not these switches. This holds for that version and may change. It is a reason to check that a setting does something before relying on it.</Prose>

<H2>{"8. Put the page back together"}</H2>
<Prose>Every line of the notice has now been found and read. Suppose not a single letter is wrong. Is the page right?</Prose>
<OrderFigure />
<Prose>It depends on the path from line to line. Read straight across, and the notice says “Members borrowed 412 packets this year The library opens on Saturday from 9:30”. Compared with the true text, that costs 207 of 541 characters, a CER of 38.3%, on a page without one wrong letter. Tesseract 5.4.0 does exactly this here: it reads all 104 words correctly, and it runs across both columns, in its automatic mode and in the other four page modes we tried. That is one page, not a rate for pages. It does show what a high error rate can hide.</Prose>
<Prose>So before blaming the reader, compare the <strong>words regardless of order</strong>. If none is lost and the CER is high, the order is wrong.</Prose>
<Prose>The classical rule for order is the <strong>XY-cut</strong>. Look for the widest empty strip through the page, up and down or across. Cut there, and do the same with each part until no strip is wide enough. <strong>Can one pair of gaps suit the columns and the table?</strong> The lab cuts the notice at the gaps you allow.</Prose>
<CutLab />
<Prose>With gaps of 30 pixels the two text columns come out right. But the gaps inside the table are wider than the gap between the columns, so the table is cut too, and its rows fall apart: all crops, then the footnote, then all numbers. Demand wider gaps and the table still comes apart, while the text columns melt together. None of the 1,160 pairs we tried gets below 98 edits, 18.1%.</Prose>
<Prose>The width of a gap cannot tell a column of prose from a column of numbers. Something has to look at what the region <em>is</em>. Once the table is marked as one region and read row by row, the same cuts give the right text:</Prose>
<Program file="order.py" />
<Output file="order.py output">{`every letter is right in all of these; only the order changes
straight across                      CER 207/541 = 38.3%  WER 49/104  words lost 0  neighbours kept 21/30
XY-cut, columns 30, blocks 30 px     CER  98/541 = 18.1%  WER 24/104  words lost 0  neighbours kept 12/30
XY-cut, columns 150, blocks 30 px    CER 305/541 = 56.4%  WER 73/104  words lost 0  neighbours kept  3/30
1160 pairs of gaps give 8 different orders; the best costs 98 edits
table marked first, then 30 and 30   CER   0/541 =  0.0%  WER  0/104  words lost 0  neighbours kept 30/30`}</Output>
<Prose>This marking is <strong>layout analysis</strong>: a detector finds regions on the page and names them as title, text, table, picture or footnote. Then each kind gets its own rule for order. Footnotes belong after the text, page numbers and running heads usually nowhere. Newer systems learn the order from examples as well. A preprint of July 2026 reports how many neighbouring pairs of lines come out right on 140 English pages with several columns: 88% for its learned method and 75% for an XY-cut.</Prose>
<Prose>Does this hold for more than one page? We drew 20 more layouts, five of each kind, and gave the rules the true lines. That shows which rule breaks which layout; it does not show how often such pages occur.</Prose>
<Table caption="Characters wrong because of order alone (lowest to highest of five pages). Tesseract 5.4.0 read the pictures; its numbers include its few reading errors." headings={["Layout", "Straight across", "XY-cut, gaps of 30 px", "Tesseract"]} rows={[["one column", "0%", "0%", "0 to 0.2%"], ["two columns", "62 to 67%", "0%", "at most 0.4% on four pages, 63% on one"], ["two columns and a table", "53 to 59%", "8.9 to 9.9%", "10 to 16%"], ["text with a side box", "29 to 36%", "0%", "at most 0.3% on four pages, 29% on one"]]} />
<Prose>So Tesseract does find columns on most of these pages, and still misses them on some, as on our notice. We did not study why. The table defeats every rule that sees only gaps.</Prose>
<Prose>Which row holds which value, and what the value means, is the next question. It belongs to <a href={topic('structured-prediction-document-ai-layoutlm-donut')}>Document AI</a>.</Prose>
<H3>{"One score for finding and reading"}</H3>
<Prose>Error rates need two texts to compare. If a detector misses a line, or cuts one in half, there is first the question which reading belongs to which truth. One way is to pair boxes. In this lesson a line counts as <strong>found and read</strong> if its box overlaps a true box by more than half (shared area divided by joint area, the box IoU of <a href={topic('object-detection-yolo-detr-rt-detr', '#2-a-box-and-how-much-two-boxes-agree')}>Object Detection</a>), each box is used once, and the two texts are equal after tidying. The share of reported lines that pass is the precision, the share of true lines that pass is the recall. In the output of <Id>{"scores.py"}</Id>, the right-hand column has five lines and four are reported. One box is too short and one digit is wrong, so two pass: precision 2/4, recall 2/5.</Prose>
<Prose>This rule is ours, and it is strict: a line that is cut in two scores nothing, though every letter may be right. The CLEval authors proposed counting characters instead for that reason. Published scores follow rules of their own, so read them before comparing. A public copy of one competition’s scoring script, for example, ignores capitals, may drop punctuation at the ends of words, and in one of its modes skips words of fewer than three characters. Under such a rule the 14 in our table is never scored.</Prose>

<H2>{"9. Other scripts and handwriting"}</H2>
<Prose>So far a line ran from left to right, and its letters stood side by side. Many scripts break one of these assumptions.</Prose>
<ul><li><strong>Joined letters.</strong> Arabic letters connect and change shape with their neighbours. A reader that first cuts out single letters fails; CTC and attention do not need such cuts.</li>
<li><strong>Letters around letters.</strong> In Devanagari and Thai, vowel signs stand above, below or before a consonant. One group on the page can be several characters in the text, in an order that differs from their places. The error rate then depends on whether you count characters or whole groups.</li>
<li><strong>Thousands of symbols.</strong> Chinese and Japanese need far more output symbols than our 68, and lines may run from top to bottom.</li>
<li><strong>Direction.</strong> Arabic and Hebrew run from right to left, but numbers inside them run from left to right.</li></ul>
<DirectionFigure />
<Prose>Text is stored in the order in which it is read, and the Unicode rules for two directions decide where each character appears. A reader that scans columns from left to right meets this line’s number first and its first letter last. If it writes characters down in that order, the stored text is wrong, although a careless display can look right. So compare stored texts, never screenshots.</Prose>
<Prose><strong>Handwriting</strong> adds variation: the same person writes the same letter in several ways, and lines rise and overlap. What matters for a fair test is the split. If pages of one writer are in both training and test, the test measures how well the network knows that hand. Keep whole writers apart. Script fonts are no substitute, since every a in a font is the same a. We trained and tested on printed fonts only, and say nothing about handwriting from our own runs.</Prose>
<Prose>Coverage is uneven even in current systems. GlotOCR Bench, a preprint of April 2026, tested 14 models on text drawn in 158 scripts. The strongest got 95.3% of sentences nearly right in Latin script (at most 5% of characters wrong), 82.7% in the nine scripts it groups as medium, and 7.7% in the rest. Its rule is generous: it ignores spaces and takes the best of four versions of each answer. When a script was unknown, the models mostly did not say so. They wrote in a script they knew.</Prose>

<H2>{"10. Can this amount be trusted?"}</H2>
<Prose>Back to the shed door, and to the reading with 403.50 in it. What could have caught it?</Prose>
<ul><li>The <strong>error rate</strong> cannot. One digit costs as little as one letter of “packets”.</li>
<li>A <strong>word list</strong> cannot. It has no opinion on whether 403.50 or 408.50 is right.</li>
<li>A <strong>confidence</strong> sometimes can.</li>
<li>A <strong>second source</strong> can: a total, the cash book, or a person who looks at the picture.</li></ul>
<Prose>How good are the last two? We drew 120 small tables with five amounts and a total and had Tesseract read them at 100 dots per inch, coarse enough to cause mistakes. It got 58 of 720 amounts wrong, in 46 of the tables. (At 75 dpi, our first choice, every table had an error and every check found it, which taught us nothing.)</Prose>
<Table caption="Which tables would be sent to a person? 120 generated tables, four fonts, Tesseract 5.4.0, 100 dpi." headings={["Check", "Of 46 tables with a wrong amount", "Of 74 tables that were right"]} rows={[["some confidence is below 90", "46 found", "71 sent for nothing"], ["an amount is badly formed, or the sum fails", "46 found", "none sent for nothing"]]} />
<Prose>Most wrong amounts had low confidences, but so had many right ones. Two wrong amounts reached 90 or more: 256.77 was read as 256.17 with 92, and 21.31 as 2131 with 90. So a confident wrong number can happen, though it was rare here, and a confidence is no proof. Making confidences mean what they say is a subject of its own, in <a href={topic('calibration-conformal-prediction')}>Calibration & Conformal Prediction</a>.</Prose>
<Prose>In 7 of the 46 tables every amount was well formed, and the sum still gave them away. A sum cannot tell <em>which</em> amount is wrong, however, and two errors that cancel pass unnoticed. The gifts on the notice are not part of any sum at all. For them only a second record or a look at the page can help.</Prose>
<Program file="library.py" />
<Output file="library.py output">{`tesseract v5.4.0.20240606
104 words. The first ones, in the order Tesseract gives them:
  Members borrowed 412 packets this year The library opens on Saturday from 9:30
lines whose words are all right, when grouped by the true boxes: 31 of 31
least certain words: 385.* 93, * 93, returned 93, volunteers. 95
title, true box [110, 101, 865, 165]  from Tesseract [112, 101, 865, 165]
fees ['1.40', '0.60', '0.40', '0.30', '2.70'] - all amounts well formed: True - rows add up to the total: True

EasyOCR 1.7.1 - 34 regions, each with four corners:
  [[102, 84], [877, 84], [877, 177], [102, 177]] 'Millbrook Seed Library' 0.99
  [[107, 231], [501, 231], [501, 269], [107, 269]] 'Members borrowed 412' 0.97
  [[497, 224], [784, 224], [784, 279], [497, 279]] 'packets this year' 0.97
  [[860, 222], [1524, 222], [1524, 278], [860, 278]] 'The library opens on Saturday from 9.30' 0.85
  [[107, 283], [491, 283], [491, 321], [107, 321]] 'and returned 385.* The' 0.94
  [[486, 274], [734, 274], [734, 330], [486, 330]] 'missing 27 are' 0.9`}</Output>
<Prose>The program reads the notice with Tesseract and prints what you need for such checks: words with boxes and confidences, the least certain ones, and whether the table adds up. Tesseract gives left, top, width and height; the program turns them into our boxes. EasyOCR gives four corners for each region instead. It splits some lines in two, and it read 9:30 as “9.30” with a confidence of 0.85. Every library has its own format, so convert boxes once, in one place, and test the conversion on a page whose boxes you know.</Prose>
<H3>{"Models that read whole pages, December 2026"}</H3>
<Prose>Since about 2023 a growing number of systems skip the chain of section 1. A <strong>vision-language model</strong> takes the picture of the page and writes its text, often with headings and tables marked. Some makers combine both: first a layout detector, then such a model for each region. These systems read tables, formulas and odd layouts that defeat simple rules. In June 2026 the makers of PaddleOCR-VL-1.6 reported 96.33% on version 1.6 of the benchmark OmniDocBench, their own measurement. Such numbers change every few months. <a href={topic('structured-prediction-document-ai-layoutlm-donut', '#6-straight-from-the-picture')}>Document AI</a> looks at such models when the goal is a record and not the text.</Prose>
<Prose>They are also language models, with everything section 7 said about a strong second opinion. A 2026 study by researchers at Amazon put this to the test. They changed letters in English documents into similar-looking ones and asked for an exact copy. On papers from arXiv, the F1 score of Qwen3-VL-235B fell by 12.44 points, that of the specialised GLM-OCR by 1.63, and Tesseract’s by 0.18. And of the changed words that the large model failed to copy, 80.16% came out as the original, correctly spelled word. That is a share of its failures, not of all words.</Prose>
<Prose>There are other ways to add what is not there. In an October 2025 test on Russian books of the 18th century, GPT-4o put letters into 59% of the files that had already been abolished when the books were printed; other models hardly did this. And a page that has a mistake in it is exactly the page where you need the mistake. If you must know what is <em>written</em>, ask for a copy, not a clean version, and compare a sample with the picture.</Prose>
<Prose>For any system, the makers’ clean test pages may say little about yours. PureDocBench (2026) scored the same pages as clean files and in a version it calls Real: phone pictures of prints and of photocopies, pictures of screens, and compressed screenshots. Averaged over 58 models, the score fell by 11.61 points. So a test has to use pages of your own.</Prose>
<H3>{"Not every wrong digit comes from reading"}</H3>
<Prose>In 2013 David Kriesel found that some Xerox scanners changed numbers in scanned plans: a 6 became an 8. No text recognition was involved. The scanner’s compression stored one small picture for shapes that it took to be the same, and used it for both. The page looked sharp, and was wrong. Keep the first scan, in a format that does not do this, as the record.</Prose>
<H3>{"Private pages"}</H3>
<Prose>Pages that people want read are often letters, bills and medical forms. Before sending one to a service, find out who receives it, in which country, how long the page <em>and the text</em> are kept, whether they are used for training, and how to delete them. The answers are specific and they change. Microsoft’s page on Document Intelligence, for example, said in December 2026 that input and results are stored for 24 hours in the same region and can be deleted earlier. A program on your own computer avoids the question of sending, but not the one of copies: the text file and the logs are as private as the picture.</Prose>
<H3>{"The list for the shed door"}</H3>
<ol><li>Is every line of the page in the output? Lay the boxes over the picture.</li>
<li>Do the words regardless of order fit, and does the order make sense across columns, table and footnote?</li>
<li>Is every amount well formed, and does every sum add up?</li>
<li>Look at the picture for each name and each amount that will be used. Compare names with the members’ list, and do not let the list correct them by itself.</li>
<li>Were dots, commas and minus signs there after cleaning?</li>
<li>Store the picture, the boxes and the text together, and note which program and version made the text.</li></ol>
<Prose>For the notice, the fourth point takes ten seconds and finds both mistakes: Kole Marsh, 408.50.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"11. Practice"}</H2>
<Prose>Work on paper or with the programs, then open the solution.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Two readings of one receipt — core"}</H3>
<Prose>The true line is “Paid 72.10 to Ines”. Reader A returns “Pald 72.70 to lnes”, with a small L in two places. Reader B returns “PAID 72.10 TO INES”. Give the character and word error rate of both, first with capitals counted and then with capitals ignored. Which reading would you rather enter in the accounts?</Prose>
<details><summary>Hint</summary><Prose>The true line has 18 characters, spaces included, and 4 words. Go through it character by character.</Prose></details>
<details><summary>Solution</summary><Prose>A has three wrong characters, in Paid, 72.10 and Ines: 3/18 = 17%, and 3/4 of the words are wrong. Ignoring capitals changes nothing, because a small L is not a capital I written small. B has 3 wrong characters in Paid, 2 in to and 3 in Ines: 8/18 = 44%, and also 3/4 of the words. With capitals ignored B has no error at all. B has the worse score under the strict rule and is the better entry, because its amount is right. The rate should always be given with its rule, and amounts should be counted by themselves.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Collapse and count columns — core"}</H3>
<Prose>Collapse the paths e e − l l, e − e l −, − e l − l and e l − − l l. How many columns does “coffee” need at least? A network makes one column for every 4 pixels of width. In one font, i and l are 5 pixels wide. Can the network write “ill” in that font, if the word is cut out tightly?</Prose>
<details><summary>Hint</summary><Prose>Join repeats before you drop blanks. For the last question compare the columns that exist with the columns that are needed.</Prose></details>
<details><summary>Solution</summary><Prose>The four texts are el, eel, ell and ell. “Coffee” has 6 characters and two pairs of equal neighbours, ff and ee, so it needs 8 columns. “ill” is 15 pixels wide and gets 3 whole columns, but needs 4: three characters and one blank between the two l. No probabilities can make this network write the word. It needs a smaller step across the line, or a picture that is enlarged before it goes in.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Add up the paths — core"}</H3>
<Prose>A grid has three columns and the symbols −, a and t. The probabilities, in this order, are [0.2, 0.7, 0.1], [0.3, 0.3, 0.4] and [0.5, 0.1, 0.4]. Find the best path and what it reads. Then add up all paths that read “at”, and give the loss for that text. What is the probability of “aa”, and why is it so small?</Prose>
<details><summary>Hint</summary><Prose>With one column to spare, either a letter is repeated or one blank is put in: before, between or after the letters.</Prose></details>
<details><summary>Solution</summary><Prose>The best path is a t −, 0.7 · 0.4 · 0.5 = 0.14, and reads “at”. Five paths read “at”: a a t 0.084, a t t 0.112, a t − 0.140, − a t 0.024 and a − t 0.084. Together 0.444, so the loss is −ln 0.444 = 0.812. For “aa” only a − a is possible, because a blank must stand between the two letters: 0.7 · 0.3 · 0.1 = 0.021.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Two damaged pages — core"}</H3>
<Prose>Page one is a clean 300 dpi scan of a price list in a light 7-point font. A colleague wants to run “the usual 5 × 5 noise filter” over it. Page two is a phone photograph of a delivery note: the note leans, a lamp lights it from one side, and there is slight grain. For each page say what you would do, in which order, which characters are at risk, and how you would check.</Prose>
<details><summary>Hint</summary><Prose>Which damage is really present? And how large is a decimal point in 7-point type, compared with the ten-point type of the lesson?</Prose></details>
<details><summary>Solution</summary><Prose>Page one has no grain, so no filter. In 7-point type a point is about 0.7 times as wide as in the lesson’s ten-point type, 3 or 4 pixels, and a light font makes it smaller. A 5 × 5 filter would remove it and turn 14.20 into 1420. Page two: straighten it (it may need the correction for a tilted sheet, not only a turn), and only then deal with light and grain together. A limit for each place follows the lamp, but section 3 shows that it can turn grain into ink, so do not run it straight on this photograph. Two ways are open. Run a small median filter, 3 × 3, before that limit; or skip the filter and look for one low limit that keeps the letters and drops both the shade and the grain. Either answer is good if you try both on some lines of this very photograph and keep the one that reads better. If neither reads well, photograph the page again. At risk are points, commas, minus signs and dots on the i. To check, count the amounts with two digits after the point before and after each step, and compare ten lines with the photograph.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Sixty bad pages — core"}</H3>
<Prose>A program reads 200 pages of a village newsletter. On 60 of them the CER is above 45%; on the others it is below 1%. The person in charge wants to train the reader on more fonts. Which two measurements would you make first? What result would speak against more training, and what would you change instead?</Prose>
<details><summary>Hint</summary><Prose>What do the 60 pages have in common that has nothing to do with letters?</Prose></details>
<details><summary>Solution</summary><Prose>First, compare the words regardless of order. If nearly all true words are there, the letters are fine. Second, read a few of these pages again with each column cut out by hand. If the CER falls to the level of the other pages, the order was the fault. Look also at whether the 60 pages have several columns, boxes or tables. Then more fonts would not help. A step that finds and names the regions should come before the reader, with a rule for each kind. If words <em>are</em> missing, look at line finding next, because a missed line also leaves the letters of the others untouched.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Audit a reading — main task"}</H3>
<Prose>A repair café gets this from its scanner: name “Tilda Brook” (confidence 96), date “31 November” (91), Bolts 3.20 (95), Chain 14.75 (93), Cable 8.05 (97), Lamp “9.9O” with a letter O (88), Total 33.90 (94). The members are Tilde Brock, Anselm Gray and Ruta Vale. You do not have the true text.</Prose>
<Prose>Write <Id>{"audit(reading, members)"}</Id>. It returns the fields that a person must look at, each with a reason, and changes nothing by itself. It should use confidence, form, dates, sums and the members’ list. Then answer: which errors did only one of the checks find? Suppose the lamp’s price turns out to be 9.90. A person has read it, so it is certain. By how much do the items and the total differ then? List every change of one other amount that would make the sum right. Does it help to know that misreadings often change a single digit? Last, name two errors that pass every check, other than two that cancel in the sum.</Prose>
<details><summary>Hint</summary><Prose>Work in whole cents. A sum can only be checked when all its amounts can be read. For the name, report the closest member, but do not put it in.</Prose></details>
<details><summary>Solution</summary><CodeBlock language="python" filename="audit.py">{`import re

MEMBERS = ["Tilde Brock", "Anselm Gray", "Ruta Vale"]
READING = [("name", "Tilda Brook", 96), ("date", "31 November", 91), ("Bolts", "3.20", 95), ("Chain", "14.75", 93),
           ("Cable", "8.05", 97), ("Lamp", "9.9O", 88), ("Total", "33.90", 94)]


def changes(a, b):
    """Edit distance, as in the lesson."""
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        before, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            before, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, before + (x != y))
    return row[-1]


def audit(reading, members, limit=90):
    look = []                                       # (field, reason): nothing is corrected here
    days = dict(zip("January February March April May June July August September October November December".split(),
                    [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]))
    amounts = {}
    for field, text, confidence in reading:
        if confidence < limit:
            look.append((field, f"confidence {confidence}"))
        if field == "name":
            if text not in members:
                near = sorted(members, key=lambda m: changes(text, m))[0]
                look.append((field, f"{text!r} is not a member; closest is {near!r}, {changes(text, near)} edits"))
        elif field == "date":
            m = re.fullmatch(r"(\\d{1,2}) ([A-Z][a-z]+)", text)
            if not m or not 1 <= int(m[1]) <= days.get(m[2], 0):
                look.append((field, f"no such day: {text!r}"))
        elif re.fullmatch(r"\\d+\\.\\d\\d", text):
            amounts[field] = round(float(text) * 100)
        else:
            look.append((field, f"not an amount: {text!r}"))
    items = [f for f, *_ in reading if f not in ("name", "date", "Total")]
    if all(f in amounts for f in items + ["Total"]):
        gap = sum(amounts[f] for f in items) - amounts["Total"]
        if gap:
            look.append(("sum", f"items and total differ by {gap / 100:.2f}"))
    else:
        look.append(("sum", "cannot be checked until every amount is readable"))
    return look


for field, reason in audit(READING, MEMBERS):
    print(f"{field:6} {reason}")
seen = [(f, "9.90" if f == "Lamp" else t, c) for f, t, c in READING]
print("\\nafter a person has read the lamp's price:")
for field, reason in audit(seen, MEMBERS):
    if field == "sum":
        print(f"{field:6} {reason}")`}</CodeBlock>
<Output file="audit output">{`name   'Tilda Brook' is not a member; closest is 'Tilde Brock', 2 edits
date   no such day: '31 November'
Lamp   confidence 88
Lamp   not an amount: '9.9O'
sum    cannot be checked until every amount is readable

after a person has read the lamp's price:
sum    items and total differ by 2.00`}</Output>
<Prose>The name is found only by the list, and the date only by the calendar; both had confidences above 90. The lamp is found by its form and by its confidence. Once the lamp is known, the items add up to 35.90, which is 2.00 more than the total. Four single changes would repair that: Bolts 1.20, Chain 12.75, Cable 6.05 or Total 35.90. Each of them changes exactly one digit, so that thought does not help here. A person has to look at the pictures of these four amounts. The cable has the highest confidence of all, so sorting by confidence would send you to it last.</Prose>
<Prose>Errors that pass every check: the name of another real member, or a wrong date that does exist. Only a look at the page or a second record finds those.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Two readers for one archive — deeper"}</H3>
<Prose>Two readers have a CER of 2.0% on the same archive of parish letters. Nearly all errors of reader A are lost commas and doubled spaces. Reader B gets punctuation right, but writes rare family names as similar common words. The archive wants a search by family name. A linguist wants to study punctuation. Choose a reader for each, and design a measure that would have shown the difference.</Prose>
<details><summary>Hint</summary><Prose>Which characters does each person use? Score those by themselves.</Prose></details>
<details><summary>Solution</summary><Prose>The archive should take A. A search for a name finds nothing on pages where B has replaced it, and nobody notices, because the replacement is a real word. The linguist should take B. A useful report has separate lines: the share of family names read exactly, the share of punctuation marks right, missing and extra, and the number of silent corrections, that is, output words that are in the word list although the page shows something else. For the archive, the first and the last of these decide. All of them should be measured on letters by writers that neither reader was trained on.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Read a product page — deeper"}</H3>
<Prose>An invented product promises: “99.2% accuracy on 500 documents, handwriting in 40 languages, no hallucinations.” You want it for typed and handwritten insurance claims in two languages. Which five questions would you send, and which small test would you run before signing?</Prose>
<details><summary>Hint</summary><Prose>Take the sentence apart: accuracy of what, on which documents, by which rule, on which date and version?</Prose></details>
<details><summary>Solution</summary><Prose>Questions: (1) Is 99.2% counted in characters, words, fields or pages, and with which normalisation? (2) Whose 500 documents are they, clean files or photographs, and could they have been in the training data? (3) What are the results for handwriting in our two languages, by writers not seen in training? (4) How was “no hallucinations” measured: on altered words, empty fields and unreadable places too? What does the product return when it cannot read something? (5) Where do the pages go, how long are they kept, and which version was tested on which date?</Prose>
<Prose>Test: at least fifty of our own claims, photographs included, typed by people who have not seen the machine’s output. Add some pages with an empty field, a deliberate misspelling and a sum that does not add up. Count amounts, names and dates separately, and count what was written where the page has nothing.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://distill.pub/2017/ctc/">Awni Hannun, Sequence Modeling with CTC</a> (Distill, 2017). Interactive drawings of paths, the forward table and beam search. Read it after section 5.</li>
<li><a href="https://web.stanford.edu/~jurafsky/slp3/16.pdf">Jurafsky and Martin, Speech and Language Processing, chapter 16</a> (2026 draft, free). The same CTC sum for sound, how a language model is added, and word error rate.</li>
<li><a href="https://arxiv.org/abs/1904.01906">Baek and others, What Is Wrong With Scene Text Recognition Model Comparisons?</a> (2019). How different test lines and training data make published numbers hard to compare. For readers who want to choose a reader design.</li>
<li><a href="https://tesseract-ocr.github.io/tessdoc/ImproveQuality.html">Tesseract, Improving the quality of the output</a>. Practical advice on resolution, borders and page modes. See section 7 for one piece of its advice that did nothing in our test.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://www.cs.toronto.edu/~graves/icml_2006.pdf">Graves, Fernández, Gomez and Schmidhuber (2006), Connectionist Temporal Classification</a>: blank, collapsing, the forward table, best path against best text.</li>
<li><a href="https://arxiv.org/abs/1507.05717">Shi, Bai and Yao (2015), CRNN</a>: convolution, two-way recurrent layers and CTC for lines of text; pooling that keeps more columns.</li>
<li><a href="https://arxiv.org/abs/2105.14849">Zeyer, Schlüter and Ney (2021), Why does CTC result in peaky behavior?</a>: the narrow peaks of section 5.</li>
<li><a href="https://arxiv.org/abs/1709.02054">Cheng and others (2017), Focusing Attention</a>: attention drift. <a href="https://arxiv.org/abs/2308.13418">Blecher and others (2023), Nougat</a>: repetition in a page reader, section 5.4.</li>
<li><a href="https://arxiv.org/abs/1904.01941">Baek and others (2019), CRAFT</a> and <a href="https://arxiv.org/abs/1911.08947">Liao and others (2019), DBNet</a>: the two detector designs of section 4.</li>
<li><a href="https://arxiv.org/abs/2006.06244">Baek and others (2020), CLEval</a>: scoring finding and reading by characters.</li>
<li><a href="https://arxiv.org/abs/2607.01018">Reading Order Inference for Complex Document Layouts</a>, preprint, 1 July 2026: abstract only.</li>
<li><a href="https://cdn.amazon.science/22/c4/5f90abc14ef6b4518ad3e1025112/scipub-approval152129-46367935-do-vlms-read-or-rewrite.pdf">Lee and others (Amazon, 2026), Do VLMs Read or Rewrite?</a>: altered letters and what models make of them.</li>
<li><a href="https://arxiv.org/abs/2604.12978">GlotOCR Bench</a>, preprint, 14 April 2026: 158 scripts, 14 models. <a href="https://arxiv.org/abs/2605.07492">PureDocBench</a>, preprint, version 2 of 27 September 2026: clean files against phone pictures, pictures of screens and compressed screenshots. <a href="https://arxiv.org/abs/2606.03264">PaddleOCR-VL-1.6</a>, preprint, 2 June 2026: abstract only, the makers’ own score.</li>
<li><a href="https://arxiv.org/abs/2510.06743">Levchenko (2025), Evaluating LLMs for Historical Document OCR</a>: abolished letters in 18th-century books.</li>
<li><a href="https://www.unicode.org/reports/tr9/">Unicode Standard Annex 9, Bidirectional Algorithm</a>, revision 52: stored and displayed order.</li>
<li><a href="https://github.com/tesseract-ocr/tesseract/blob/5.4.0/src/lstm/lstmrecognizer.cpp">Tesseract 5.4.0, lstmrecognizer.cpp</a>: the settings that reach the line reader’s word lists.</li>
<li><a href="https://www.dkriesel.com/en/blog/2013/0802_xerox-workcentres_are_switching_written_numbers_when_scanning">David Kriesel (2013), report on Xerox machines that change numbers in scanned documents</a>.</li>
<li><a href="https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/document-intelligence/data-privacy-security">Microsoft, Data, privacy, and security for Document Intelligence</a>, updated 3 December 2026.</li>
<li><a href={files + 'data-provenance.md'}>About the pages, fonts and word list</a> of this lesson.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now name the steps from a page to usable text and what each can break; choose a cleaning step and say what it may erase; compute character and word error rates and state their rule; collapse a CTC path, add up the paths to a text and explain the blank; compare a CTC reader with an attention reader; weigh what a word list repairs against what it hides; tell a reading error from an order error; and list the checks an amount or a name needs before it is used.</Prose>
<Prose>Related lessons: <a href={topic('structured-prediction-document-ai-layoutlm-donut')}>Structured Prediction & Document AI</a> takes the ordered text with its boxes and finds which value belongs to which question. <a href={topic('speech-recognition-asr-text-to-speech-tts')}>Speech Recognition & Text-to-Speech</a> uses the same CTC sum on sound. <a href={topic('super-resolution-image-restoration')}>Super-Resolution & Image Restoration</a> explains why a sharper picture may show letters that were never there. <a href={topic('object-detection-yolo-detr-rt-detr')}>Object Detection</a> goes deeper into boxes and their scores.</Prose>
</section>
</div> };
