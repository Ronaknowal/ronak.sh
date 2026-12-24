import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { ChainFigure, ChargeFigure, FieldsFigure, InvoiceFigure, OffsetFigure, PairFigure, RoutesFigure, SumFigure, TrainingsFigure } from '../../components/lesson-labs/document-ai-reading-flow/DocFigures.jsx';
import { MoveLab, SendLab, TogetherLab } from '../../components/lesson-labs/document-ai-reading-flow/DocLabs.jsx';
import { Table } from '../../components/lesson-labs/document-ai-reading-flow/DocShared.jsx';
import { sendRows, trainingRows, trainingScale } from '../document-ai-data.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/document-ai/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-the-same-number-four-places", "1. The same number, four places"], ["2-a-careful-rule-and-how-to-score-it", "2. A careful rule, and how to score it"], ["3-give-the-model-words-and-boxes", "3. Give the model words and boxes"], ["4-a-layout-the-model-has-never-seen", "4. A layout the model has never seen"], ["5-the-parts-of-the-answer-depend-on-each-other", "5. The parts of the answer depend on each other"], ["6-straight-from-the-picture", "6. Straight from the picture"], ["7-leave-it-empty-or-ask-a-person", "7. Leave it empty, or ask a person"], ["8-practice", "8. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Structured Prediction & Document AI (LayoutLM, Donut)', readTime: '~75 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="docai-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Words with boxes and reading order, as in OCR & Document Understanding; tags for words and F1, as in Text Classification, NER & Sequence Labeling; and attention scores, as in Self-Attention & Multi-Head Attention.">Turn the words and boxes of a form into a record in which every field is the right value from the right place, is left empty when the page does not give it, and goes to a person when the parts disagree.</LessonIntro>

<Prose>A program reads this invoice and books 180.00 as its total. Every digit was read correctly. The total is 134.75. The other 45.25 is left over from last month and was booked then, so it is now counted twice.</Prose>
<InvoiceFigure />
<Prose opening="route">For a first pass, read sections 1, 2, 3, 5 and 7, and in section 4 the parts not marked deeper. Section 6, on models that skip the words, can wait.</Prose>

<H2>{"1. The same number, four places"}</H2>
<Prose><a href={topic('ocr-document-understanding')}>OCR & Document Understanding</a> ends with words, each with a box <M>{"[x_1, y_1, x_2, y_2]"}</M> in pixels from the top left corner. That is where this lesson starts. We want a <strong>record</strong>: a fixed list of <strong>fields</strong>, here number, date, due date, subtotal, tax and total, each with its <strong>value</strong> from the page or with nothing.</Prose>
<FieldsFigure />
<Prose>By its form alone, any amount on the page could be the total, and the largest one is not. What tells them apart is the <strong>label word</strong> beside each value (papers call it the key), and which value belongs to a label is a matter of position. The due date shows the opposite case. Its label is there, with no value after it, and another date stands on the line below.</Prose>
<Prose>Position gets lost when the page becomes one line of text. In row-by-row order a part of our invoice reads “To Invoice no. 20417 Millbrook Seed Library Invoice date 2026-10-05”. The address and the invoice data are mixed, because they stand side by side.</Prose>
<Prose>The record has one more part: the <strong>line items</strong>. They are rows of a table, as many as the page has, each with a description, a quantity, a unit price and an amount. Section 4 scores them.</Prose>
<Prose>Can a few lines of code fill such a record?</Prose>

<H2>{"2. A careful rule, and how to score it"}</H2>
<Prose>Our rule copies what a person does with an unknown form. Find the label. Look at the values of the right kind: amounts for the total, dates for the due date. Take the nearest one, but prefer the same line to a line below. So each pixel across costs 1 and each pixel down costs more, here 5. If even the cheapest value costs more than a limit, leave the field empty.</Prose>
<ChargeFigure />
<Prose>The label “Total” ends at x = 751 and 134.75 starts at x = 1059, on the same line: 308 across, charge 308. The amount 180.00 is just as far across but 69 pixels lower: 308 + 5 × 69 = 653. The rule takes 134.75.</Prose>
<Program file="rule.py" />
<Output file="rule.py output">{`field     charge  rule        own values  next after label  on the page
number       139  20417       20417       20417             20417
date         120  2026-10-05  2026-10-05  2026-10-05        2026-10-05
due          285  2026-10-02  (empty)     2026-10-02        (empty)
subtotal     260  122.50      122.50      122.50            122.50
tax          343  12.25       12.25       12.25             12.25
total        308  134.75      134.75      134.75            134.75

label Total [689, 713, 751, 733]
   134.75 [1059, 714, 1150, 733]  308 across + 5 x 0 down = 308
    45.25 [1076, 758, 1150, 777]  325 across + 5 x 25 down = 450
   180.00 [1059, 802, 1150, 821]  308 across + 5 x 69 down = 653`}</Output>
<Prose>The column “rule” has one error. The due date is blank, and the rule fills it with the delivery date from the next line. That date is cheaper for its own label “Delivered” (156) than for “Due date” (285). So we add a condition: a value that is cheaper for another label belongs to that label. The column “own values” has it, and the whole record is right. The last method in the table uses no box at all. It takes the next value of the right kind in reading order.</Prose>
<Prose>In the lab, move the totals. When does the nearest value belong to another label? The rule here is the first one, without the added condition. The lab’s block of totals has its own spacing, so its charges differ from those above.</Prose>
<MoveLab />
<Prose>With the values above their labels, the rule must fail, since it only looks right and down. A rule knows what its author has seen. It also needs every wording: this one lists three for “total”, and a form that says “To be settled” gets nothing.</Prose>
<H3>{"Count five outcomes"}</H3>
<Prose>First fix what “the same value” means. We drop commas and outer spaces, so 1,234.50 and 1234.50 agree, and nothing else is forgiven. Each field then has one of five outcomes: right, <strong>wrong value</strong>, <strong>missed</strong> (the page has a value, the answer is empty), <strong>invented</strong> (the answer has a value, the page has none) or rightly empty. Here is a worse answer for our invoice:</Prose>
<Program file="score.py" />
<Output file="score.py output">{`number    page 20417       answer 20417       right
date      page 2026-10-05  answer 2026-10-05  right
due       page -           answer 2026-10-02  invented
subtotal  page 122.50      answer 122.50      right
tax       page 12.25       answer -           missed
total     page 134.75      answer 180.00      wrong value
TP 3  FP 2  FN 2  F1 0.60

rows paired (true, answer): [(1, 1), (2, 2)]
cells right 6, on the page 12, answered 8, F1 0.60`}</Output>
<Prose>A wrong value counts twice. It is a false positive, since 180.00 is not the total, and a false negative, since 134.75 was not returned. So there are 3 true positives, 2 false positives and 2 false negatives, and F1, as in <a href={topic('text-classification-ner-sequence-labeling')}>Text Classification, NER & Sequence Labeling</a>, is</Prose>
<Equation>{"F_1=\\frac{2\\cdot 3}{2\\cdot 3+2+2}=0.60"}</Equation>
<Prose>F1 never rewards a field that was rightly left empty, so report empty fields apart. Report whole records too: this one is wrong, and whoever books it needs all six fields right. The last two lines of the output belong to section 4.</Prose>
<FlowCheck prompt="A program always leaves the due date empty. On 100 invoices, 65 have a due date. How many outcomes of each kind does it get for this field?"><Prose>65 missed and 35 rightly empty. Its F1 for the field is 0, because it has no true positive. “35% right” would be true too, and would hide that it never finds a date.</Prose></FlowCheck>
<Prose>The labels, the charge and the limit were written by hand. Can they be learned?</Prose>

<H2>{"3. Give the model words and boxes"}</H2>
<Prose>A transformer that tags words gets, for each word, a vector for the word plus a vector for its place in the order. <strong>LayoutLM</strong> (2019) adds four more, one for each edge of the box. The model looks each edge up in a table, just as it looks up a word.</Prose>
<Prose>Pages differ in size, so the edges are first put on a scale from 0 to 1000 and cut down to whole numbers. Our page is 1240 pixels wide and 1754 high. The left edge of 134.75 is 1059 × 1000 / 1240 = 854.03, so 854. There are two tables: one for left and right edges, one for upper and lower edges. With made-up vectors of three numbers, the input for “134.75” is</Prose>
<SumFigure />
<Prose>Attention then compares these sums, as in <a href={topic('self-attention-multi-head-attention')}>Self-Attention & Multi-Head Attention</a>, and a last layer gives each word a tag: total, tax, a column of the table, or “other”. LayoutLM is first pre-trained like BERT, see <a href={topic('masked-language-modeling-bert-style')}>Masked Language Modeling</a>: some words are hidden and must be guessed. Their boxes stay visible, so the model can learn what kind of word stands where.</Prose>
<H3>{"Place on the page, or distance between words?"}</H3>
<Prose>An edge at 854 says where a word is on the page. It does not say that the word is to the right of “Total”. If another firm prints its totals on the left, 134.75 starts at 370, and the model has to know what that means there. The distance to the label has not changed:</Prose>
<OffsetFigure />
<Program file="embed.py" />
<Output file="embed.py output">{`134.75 in pixels [1059, 714, 1150, 733]  scaled [854, 407, 927, 417]
  word  (1, 0, 2)
  place (0, 1, 0)
  x1    (1, 1, 0)
  y1    (0, 2, 1)
  x2    (0, -1, 1)
  y2    (1, 0, 0)
  sum    (3, 3, 4) 

totals block where it is
  134.75 at [854, 407, 927, 417]   from Total: +299 across, +0 down
   45.25 at [867, 432, 927, 442]   from Total: +312 across, +25 down
  180.00 at [854, 457, 927, 468]   from Total: +299 across, +51 down
totals block moved 600 left and 300 down
  134.75 at [370, 578, 443, 588]   from Total: +299 across, +0 down
   45.25 at [383, 603, 443, 614]   from Total: +312 across, +26 down
  180.00 at [370, 628, 443, 639]   from Total: +299 across, +51 down`}</Output>
<Prose><strong>LayoutLMv2</strong> (2020) uses this. For each pair of words it looks up a learned number for the difference in x and one for the difference in y, and adds both to the attention score before the softmax. In the authors’ own test on questions about documents, this raised the score from .7124 to .7217 (validation set, base size, after one epoch of pre-training). <strong>LayoutLMv3</strong> (2022) feeds in patches of the page picture, small squares treated like words as in <a href={topic('vision-transformers-vit-deit-swin-dinov2')}>Vision Transformers</a>, beside the words, and gives all words of one text segment the same box.</Prose>
<Prose>The largest step was the first one. On FUNSD, 149 training and 50 test forms, the LayoutLM paper reports a word-level F1 of .6026 for BERT, .7866 with boxes, and .7927 with a picture vector as well. The boxes and a pre-training on 11 million document pages came together, so the paper’s table does not say how much is due to the boxes alone. Section 4 changes only the input.</Prose>
<H3>{"What such a model cannot know"}</H3>
<Prose>It tags words, so a word that OCR missed can never be a value. And if OCR puts the words of one value in a broken order, with others in between, the usual begin and inside tags (<a href={topic('text-classification-ner-sequence-labeling', '#4-labels-on-words-spans-and-bio-tags')}>BIO</a>) cannot mark it.</Prose>
<Prose>The model also learns from the pages it is given. What does it do on a form from a firm it has never seen?</Prose>

<H2>{"4. A layout the model has never seen"}</H2>
<H3>{"Score the rows first — deeper"}</H3>
<Prose>Line items need one more rule for scoring, because an answer may have too few or too many rows. Our invoice has three rows. A program returns two: the first is right, the second mixes “Catalogue, folded Labels”, 2, 30.00 and 12.50. Pair rows one to one so that the most cells agree:</Prose>
<PairFigure />
<Prose>Six cells are right. The page has 12 and the answer 8, so F1 is 2 × 6 / (12 + 8) = .60, by chance the same number as in section 2. The third true row stays without a partner, and all its cells are missed. Trying every pairing works for small tables. <a href={topic('network-flow-minimum-cuts-bipartite-matching')}>Bipartite matching</a> does it for large ones. Other measures, such as GriTS, also ask whether cells stand in the right place of the grid.</Prose>
<H3>{"Split by layout, not by document"}</H3>
<Prose>A firm sends hundreds of invoices with one <strong>layout</strong>: same wording, same places. If they are shuffled into training and test, the test asks for layouts the model has seen, and says little about the next firm. Laatiri and others (2023) looked at SROIE, a much used set of receipts, and found that 75% of the test receipts share a layout with a training receipt. After a new split without shared layouts, F1 fell by 10.5 points on average for models that use only text, and by 7.5 for models that also use position or picture.</Prose>
<Prose>On DocILE, a set of business documents, one text model scores .524 on fields when its training held no document of that layout, .620 with one to three, and .742 with four or more.</Prose>
<H3>{"First run: 20 training layouts"}</H3>
<Prose>We drew invented invoices in 62 layouts. Twenty are for training, with 60 invoices each, and 6 for choosing settings (validation). The test has 36 layouts with 15 invoices each: 24 combine known pieces in a new way, and 12 have a piece that never occurs in training, such as totals above the table or values above their labels. All label wordings of the test do occur in training.</Prose>
<Prose>One small transformer (2 layers, about 260,000 weights, trained from zero) is trained with three kinds of input. <strong>Words</strong>: each word and its place in reading order. This is not “no position”, since a value to the right of its label is also the next word. <strong>Boxes</strong>: the same plus four edges, as in LayoutLM. <strong>Distances</strong>: the same plus learned numbers for the differences in x and y, as in LayoutLMv2. Each is trained three times from different random starts, for 800 steps. We keep the weights with the lowest loss on the validation layouts, looked at every 100 steps.</Prose>
<Program file="tagger.py" />
<Prose>On the same words we run the rule, and two simpler methods: the next value after the label, without boxes, and the best single <strong>clue</strong>. A clue never reads a label. An example is “the largest amount is the total”, which is right on .47 of the new layouts with known pieces. “The last amount” gives .25, and the commonest place in training .44. So every method has to be compared with such clues.</Prose>
<Prose>The settings of the rule were chosen on the validation layouts: charge 5 for a pixel down, limit 450, with own values. Without own values the choice was 20 and 450. Measures and possible conclusions were fixed before anything was scored on these test layouts. Two things had changed on the way there, also before any score: own values were added to a first plan, after we had tried the rule on earlier layouts, and the training was cut from 1,500 to 800 steps to save time.</Prose>
<Table caption="First run. Field F1, all six fields together. Taggers: mean of three trainings, lowest and highest in brackets." headings={['Method', 'New invoices, known layouts', 'New layouts, known pieces', 'Layouts with a new piece']} rows={[
  ['Rule', '.974', '.967', '.696'],
  ['Rule without own values', '.992', '.978', '.740'],
  ['Next value after label', '.771', '.748', '.693'],
  ['Tagger, words', '.754 (.695–.788)', '.502 (.478–.526)', '.359 (.345–.381)'],
  ['Tagger, boxes', '.778 (.742–.845)', '.469 (.443–.500)', '.410 (.393–.421)'],
  ['Tagger, distances', '.759 (.718–.807)', '.457 (.443–.479)', '.381 (.341–.417)'],
  ['Best single clue', '.608', '.473', '.348'],
]} />
<Prose>All taggers fall by about .25 to .31 as soon as the layout is new. A random split of invoices would have shown only the first column. On new layouts with known pieces no tagger is shown to be better than the best clue: the words tagger is .029 ahead, with a 95% interval from −.049 to +.100. The rule is .465 ahead of the words tagger, interval .398 to .530. These intervals cover the choice of test layouts and invoices.</Prose>
<Prose>Own values made the rule worse in every group. They stand in our main rule because they had won on the validation layouts, 1.000 against .997.</Prose>
<Prose>Have these taggers learned to use the labels? That can be tested without new training: replace every label word on the page by “?” and score again. We did this after seeing the table. On known layouts, the boxes taggers went from .784 to .781 and the distances taggers from .760 to .757; on the validation layouts nothing got lost either. The words taggers lost about .05 to .06. <strong>With boxes or distances they had learned places, not labels.</strong> “The total is at the lower right” pays off with 20 layouts, and it is worth little on the next form.</Prose>
<H3>{"Second run: 200 training layouts"}</H3>
<Prose>Was that the fault of the boxes, or of our training? For boxes and distances the kept weights came from steps 200 to 400. A reviewer of this lesson trained the same network once on other layouts and found signs that it needs more layouts and more steps. So we made a second run: 200 training layouts with 6 invoices each, again 1,200 invoices, and 1,800 steps. Plan, seeds and conclusions were again fixed first. The test has 42 new layouts, and the taggers of the first run are scored on them too.</Prose>
<Program file="many_layouts.py" />
<Table caption="Both runs on the new test layouts. Field F1; taggers: mean of three trainings, lowest and highest in brackets." headings={['Method', 'New layouts, known pieces', 'The same, labels hidden', 'Layouts with a new piece']} rows={[
  ['Rule', '.977', '–', '.762'],
  ['Rule without own values', '.983', '–', '.767'],
  ['Next value after label', '.766', '–', '.557'],
  ['Best single clue', '.469', '.469', '.414'],
  ['Words, 20 layouts', '.476 (.463–.483)', '.461', '.345 (.323–.377)'],
  ['Boxes, 20 layouts', '.426 (.403–.445)', '.426', '.430 (.404–.459)'],
  ['Distances, 20 layouts', '.455 (.439–.466)', '.446', '.436 (.406–.452)'],
  ['Words, 200 layouts', '.734 (.683–.822)', '.496', '.527 (.499–.574)'],
  ['Boxes, 200 layouts', '.776 (.542–.953)', '.521', '.640 (.423–.842)'],
  ['Distances, 200 layouts', '.892 (.781–.980)', '.487', '.752 (.704–.777)'],
]} />
<Prose>With the same number of invoices, the same network now scores .26 to .44 higher on new layouts with known pieces. Hide the labels, and it falls back to about the level of the best clue. So these taggers do use the labels. We changed layouts and steps together, so we cannot say how much each of them did.</Prose>
<TrainingsFigure rows={trainingRows} rule={trainingScale.rule} clue={trainingScale.clue} />
<Prose>The drawing shows what a mean hides. With boxes, one training reached .953 and another only .542, from the same invoices and settings. The weak one kept its weights of step 800, and hiding the labels cost it only .03: it had stayed with places. Its F1 on the validation layouts, .516, had already given it away. For each input, the training that was best there was also best on the test. We noticed that after scoring.</Prose>
<ul><li><strong>Against the rule.</strong> Distances are .085 behind, interval .052 to .116. The best single training reaches .980, level with the rule. On layouts with a new piece we can show no difference: −.010, interval −.149 to +.202.</li>
<li><strong>Between the inputs.</strong> On the mean, distances are ahead of words by .159 (.123 to .193), and boxes by .042 (.010 to .075). But the ranges of the three trainings overlap, and three are too few to call the order safe.</li>
<li><strong>Still improving.</strong> Five of the nine trainings kept the weights of step 1,700 or 1,800, all three with words among them. A longer training might give more. We did not extend it after seeing the test.</li></ul>
<Prose>What to take over: with labels you know, write the rule first. A tagger can come close to it without a list of wordings, if it sees many different layouts. Train it several times, compare on held-out layouts, and hide the labels to see what it uses.</Prose>
<H3>{"Where the boxes help"}</H3>
<Prose>One number for all fields can hide two opposite effects. On our forms a value stands to the right of its label or below it.</Prose>
<Table caption="New layouts with known pieces, second test: share of printed values found, by where the value stands." headings={['Method', 'Right of label', 'Below label']} rows={[
  ['Rule', '.91', '1.00'], ['Next value after label', '1.00', '.48'], ['Words, 20 layouts', '.50', '.44'], ['Boxes, 20 layouts', '.41', '.47'], ['Distances, 20 layouts', '.42', '.50'], ['Words, 200 layouts', '.87', '.60'], ['Boxes, 200 layouts', '.84', '.73'], ['Distances, 200 layouts', '.96', '.81'],
]} />
<Prose>To the right of a label the value is the next word, so the reading order is enough. Below it, the next value in reading order often belongs to the neighbouring column, and there position is worth most. In the first run, on its own test, boxes were .104 behind words to the right (interval .016 to .183) and .073 ahead below (−.001 to +.139), each in all three trainings. Together this looked like “no difference”. In the second run they are ahead below by .131 on the mean (.077 to .185), and to the right there is no difference we can show (−.023, −.060 to +.021). Distances are ahead of words on both sides, by .096 and .209. These are means of three trainings. In each of these three leads, one of the trainings goes the other way.</Prose>
<H3>{"Fields that should stay empty"}</H3>
<Prose>F1 does not reward a field that was rightly left empty, so here are these fields apart. Whole records count all six fields.</Prose>
<Table caption="New layouts with known pieces, second test, 450 invoices. How often a field was rightly left empty, and whole records right. Taggers: the three trainings." headings={['Method', 'No due date (97)', 'Blank due date (39)', 'No tax (45)', 'Whole record (450)']} rows={[
  ['Rule', '97', '37', '45', '360'], ['Rule without own values', '97', '17', '45', '369'],
  ['Words, 20 layouts', '51, 44, 35', '17, 6, 12', '20, 7, 10', '5, 0, 4'], ['Boxes, 20 layouts', '9, 1, 0', '6, 2, 3', '15, 0, 2', '1, 0, 0'], ['Distances, 20 layouts', '15, 0, 4', '8, 2, 9', '15, 2, 5', '4, 2, 0'],
  ['Words, 200 layouts', '28, 50, 87', '8, 10, 21', '32, 36, 38', '42, 92, 174'], ['Boxes, 200 layouts', '70, 0, 84', '17, 0, 24', '28, 17, 35', '182, 11, 336'], ['Distances, 200 layouts', '94, 90, 65', '31, 31, 16', '40, 38, 37', '262, 382, 101'],
]} />
<Prose>A due date or tax without a label is easy for a rule: no label, no value. A blank one is harder, because the label is there. Here own values pay off: the rule fills only 2 of the 39 blank due dates, and without own values 22. The price is right values that are now missed. The taggers of the first run fill far too much, and with boxes or distances nearly everything. A whole record is a harder test than F1: with 200 layouts, distances get .89 of F1 on the mean and 101 to 382 of 450 records right.</Prose>
<Prose>Line items came out much better. The rule finds all cells. The taggers have a cell F1 of .87 to .88 on the mean with 20 layouts, and .94 to .99 with 200.</Prose>
<Prose>Does a tagger understand any field? We had fixed what we would accept as a sign: it must beat both the rule and the best clue for that field, each with an interval above 0. No field passes, in either run. In the second one, distances beat the best clue in all six fields of the new layouts with known pieces, but the rule in none.</Prose>
<H3>{"What we built in"}</H3>
<Prose>The rule and the invoices have the same author, and the rule takes its label wordings from the list the generator uses. So it knows every wording of the test, which no real rule does. Our values always stand near their labels. The rule looks only right and down, so the four layouts with values above their labels defeat it by construction. The tagger is small and starts from zero. For four of the nine first trainings the best weight for “empty” was the smallest we tried; still smaller ones change F1 by less than .01. We also repaired the invoice generator twice before any rule or model was scored, because simple clues had found too many values; see <a href={files + 'data-provenance.md'}>the note on the invoices</a>.</Prose>
<H3>{"When does a LayoutLM-type model earn its cost?"}</H3>
<Prose>Our network is not LayoutLM, which has seen millions of pages before it gets the first invoice. A rule needs somebody who writes down every wording and every direction. A trained model pays off when that is not possible: many layouts, wordings nobody has listed, values far from their labels, and enough tagged pages from many firms. Our test varies only the first of these.</Prose>
<Prose>Pre-training on documents counts as well. On DocILE (table 3, field F1), LayoutLMv3 scores .698 against .664 for the text model RoBERTa. But that LayoutLMv3 was pre-trained on another collection of documents, which the rules of this benchmark forbid. Pre-trained only on DocILE’s own unlabelled pages, it scores .639, and RoBERTa treated the same way .645. So boxes and pictures alone did not win there. The authors put this mainly down to their simpler pre-training and to an incomplete search of settings. The figures by known layouts above, .524 to .742, belong to RoBERTa, which gets no boxes. That new layouts are harder for models with boxes too is shown by the 7.5 points of Laatiri.</Prose>
<H3>{"Wrong reading or wrong choice?"}</H3>
<Prose>So far every method got the true words. In use they come from OCR. We drew 180 of the test invoices at 100 dots per inch, read them with Tesseract 5.4, and ran the same methods on what it returned. This part and sections 5 and 7 use the invoices and taggers of the first run. A field that is right on true words and wrong on read words was <strong>caused by reading</strong>. One that is wrong on both is a <strong>choosing miss</strong>.</Prose>
<Table caption="All 1,080 fields of 180 invoices. Empty fields count as right when rightly empty." headings={['Method', 'Right on both', 'Caused by reading', 'Choosing miss', 'Right only on read words']} rows={[
  ['Rule', '797', '90', '176', '17'], ['Tagger, words, first training', '411', '47', '576', '46'], ['Tagger, words, second training', '420', '58', '563', '39'], ['Tagger, words, third training', '394', '48', '594', '44'],
]} />
<Prose>For the rule, 55 of the 90 reading errors happened although the right value stands among the words that were read. In 17 of them the label had been misread, so the rule no longer found it. In the others a changed box or label pushed the charge over the limit or gave the value to another label. Checking only the digits would have missed more than half. For this tagger, the weak one of the first run, a better scan would change little: most of its errors are choices.</Prose>
<FlowCheck prompt="A team trains one tagger with boxes and one without, once each. On new layouts the first gets .71 and the second .75. They write: “Boxes hurt.” What do you ask them to do?"><Prose>Train each several times. In our second run the same input gave .54 or .95, depending on the random start, so one training of each decides nothing. Then split the result by the side on which the value stands, and hide the labels to see whether the tagger with boxes uses them at all.</Prose></FlowCheck>
<Prose>In all of this each field was chosen alone, and the choices sometimes contradict each other.</Prose>

<H2>{"5. The parts of the answer depend on each other"}</H2>
<Prose>So far each field was chosen by itself. In our story that gives subtotal 122.50, tax 12.25 and total 180.00. Each choice looks reasonable. Together they cannot be right, because 122.50 + 12.25 is 134.75.</Prose>
<Prose><strong>Structured prediction</strong> means that the answer has parts that depend on each other, so we score and choose the whole answer. <a href={topic('conditional-random-fields-crf')}>Conditional Random Fields</a> tie neighbouring tags in a sentence. Here the tie connects values that may stand far apart on the page: a sum.</Prose>
<H3>{"Score the whole record"}</H3>
<Prose>Suppose the model gives these probabilities, made up for the example. Subtotal: 122.50 has .90. Tax: 12.25 has .80. Total: 180.00 has .55 and 134.75 has .40. For each field, all candidates and “empty” together add up to 1. The score of a record is the sum of the logarithms, plus a <strong>bonus</strong> if subtotal + tax = total:</Prose>
<Equation>{"\\begin{aligned}\\ln .90+\\ln .80+\\ln .55&=-0.926\\\\ \\ln .90+\\ln .80+\\ln .40&=-1.245\\end{aligned}"}</Equation>
<Prose>The first record wins without a bonus. The second one adds up, so it alone gets the bonus, and it wins as soon as the bonus is above ln(.55 / .40) = 0.318.</Prose>
<Prose>Three details matter. One printed amount may fill only one field. The bonus needs all three fields filled, so an empty tax earns none. And the best record is found by listing: with up to five amounts and “empty” for each field there are at most 6 × 6 × 6 = 216 records.</Prose>
<Program file="together.py" />
<Prose>In the lab, raise the bonus. When does the record change, and when does it do harm?</Prose>
<TogetherLab />
<Prose>The third document has a delivery charge of 6.00 between tax and total, so its true sum does not fit our formula. Another one does: 94.00 + 30.00 = 124.00, total plus previous balance is the amount to pay. Above a bonus of 4.67 that set wins, and all three fields are wrong. <strong>A tie helps only as far as it is true of the documents.</strong></Prose>
<H3>{"What it did for our tagger"}</H3>
<Prose>The words tagger of the first run makes many mistakes, so there is something to gain. A better tagger leaves less to repair. On the validation layouts the largest bonus we tried, 8, scored best, with 4 close behind. We then counted test invoices with subtotal, tax and total all right.</Prose>
<Table caption="Invoices with all three amounts right, for the three trainings of the words tagger, first run." headings={['Test invoices', 'One by one', 'One amount, one field', 'With the bonus']} rows={[
  ['444 with tax, no delivery charge', '90, 98, 72', '128, 161, 111', '373, 390, 339'], ['54 without tax', '15, 6, 13', '12, 7, 11', '7, 6, 8'], ['42 with a delivery charge', '9, 4, 2', '13, 8, 3', '12, 8, 2'], ['60 with a misprinted total', '21, 13, 17', '26, 25, 28', '26, 25, 28'],
]} />
<Prose>Where the sum is true, it repairs most records: from about a fifth right to between 76% and 88%. No record of that group became worse. Where the tax is missing, a false sum can win, and two of three trainings lost records. The delivery charge did almost no harm here, unlike in the lab. The size of the gain is built in: our sums are exact, and the shares of the four groups were set by us, so we give no overall gain. The same tie could be given to the rule. We did not try that.</Prose>
<H3>{"What each sum tests"}</H3>
<Prose>An invoice has two sums, and they form a chain.</Prose>
<ChainFigure />
<Prose>In the opening story the line amounts add up to the subtotal, so the first sum is satisfied while the total is wrong. Only the second sum sees that error.</Prose>
<Table caption="Exactly one thing is wrong in each row. What do the two sums say?" headings={['Wrong', 'Lines = subtotal?', 'Subtotal + tax = total?']} rows={[
  ['one line amount', 'fails', 'holds'], ['subtotal', 'fails', 'fails'], ['tax', 'holds', 'fails'], ['total, booked as 180.00', 'holds', 'fails'], ['all three shifted: 134.75, 45.25, 180.00', 'fails', 'holds'],
]} />
<Prose>A sum can be used to choose, or to check. If we rewarded a sum while choosing, it will hold more often, right or wrong, so afterwards it says less. We counted that on the 540 test invoices, three trainings together, after the scores had been seen. Chosen one by one, the second sum held 330 times, and in 294 of these all three amounts were right (89%). With the bonus it held 1,392 times, and 1,123 were right (81%). The sum still says something, but 269 wrong records now carry a sum that holds, where 36 did before.</Prose>
<Prose>Other ties work the same way: quantity × price = amount, a due date not before the invoice date, one column for each kind of cell. The condition of section 2, that a value belongs to one label only, was such a tie as well.</Prose>
<FlowCheck prompt="A record has the right line amounts, the right subtotal, the right total and an empty tax field, although the page prints a tax. Which of the two sums fails?"><Prose>Only the second: subtotal without tax is less than the total. The first sum does not use the tax.</Prose></FlowCheck>
<Prose>All of this needs words with boxes. Can a model skip them?</Prose>

<H2>{"6. Straight from the picture"}</H2>
<Prose>We did not run such a model: none is on our computer. This section describes the idea with one worked string, and quotes the makers’ and other authors’ figures.</Prose>
<RoutesFigure />
<Prose><strong>Donut</strong> (2021) has a network that turns the page picture into vectors and a decoder that writes text from them, one piece at a time, as in <a href={topic('sequence-to-sequence-encoder-decoder')}>Sequence-to-Sequence & Encoder-Decoder</a>. There is no OCR step and there are no boxes. The decoder writes a start tag and an end tag for each field:</Prose>
<CodeBlock language="text" filename="a decoder's answer">{`<s_subtotal>122.50</s_subtotal><s_tax>12.25</s_tax><s_total>134.75`}</CodeBlock>
<Prose>A small program turns this into a record. Here the last end tag is missing, for example because the answer reached its length limit. The program that comes with Donut then drops the field: subtotal 122.50, tax 12.25, no total. Methods that force a legal form prevent this, see <a href={topic('structured-output-constrained-decoding-outlines-xgrammar')}>Structured Output & Constrained Decoding</a>. But a legal form is not a right value. A perfect JSON record can hold 180.00 as its total.</Prose>
<Table caption="Three families, compared by what they can do." headings={['Property', 'Rule', 'Words with boxes', 'Picture to text']} rows={[
  ['Goes in', 'words, boxes', 'words, boxes, perhaps the picture', 'the picture'],
  ['A value that OCR missed', 'cannot be returned', 'cannot be returned', 'can be returned'],
  ['A value that is not on the page', 'cannot be written', 'cannot be written, unless OCR misread it', 'can be written'],
  ['Shows where the value stands', 'yes', 'yes', 'not by itself'],
  ['A new field needs', 'its wordings and kind', 'tagged examples', 'example records; general models take a description'],
]} />
<Prose>The third row matters most when a person has to check. A tagger points to a box on the page. A decoder writes characters, and its answer may look right and stand nowhere on the page.</Prose>
<Prose>Which family is more accurate? The Donut paper itself has one win and one loss. On receipts (CORD) Donut has a field F1 of 84.1 and LayoutLMv2 78.9. On questions about documents (DocVQA) it is 67.5 against 78.1, and the authors show pages on which it misses tiny text. LayoutLMv2 depends on the OCR engine it was given.</Prose>
<Prose>Later general models read pictures too. On registration forms with layouts not seen in training, Colakoglu and others (2025) report that GPT-4o with the picture fell only from .902 to .897, while a fine-tuned LayoutLMv3 fell from .603 to .194. The part of the paper we read does not say whether both were scored in the same way, so compare the falls, not the levels. ReceiptBench, a preprint of 2026, counts errors on its own receipts: a fine-tuned model of 4 billion weights left out 849 values and invented 248, and Gemini 3 Pro invented 516. All figures are as published and as read on 24 December 2026.</Prose>
<Prose>Whichever family you use, some records are wrong. Which ones should a person see?</Prose>

<H2>{"7. Leave it empty, or ask a person"}</H2>
<Prose>An empty field can mean three things. The due date is <strong>absent</strong>: no label, no value. It is <strong>blank</strong>: a label with nothing after it, as in our story. Or it is <strong>unreadable</strong>: something is there, and nobody can say what. The first two are right answers. The third is a question for a person. A record should keep them apart, not write “empty” for all three.</Prose>
<Prose>For the rest we have two signals. One is the method’s own doubt. For a model, send the record if the lowest of its field probabilities is under a limit. The other comes from the page: send it if a sum fails. How honest the probabilities are is the subject of <a href={topic('calibration-conformal-prediction')}>Calibration & Conformal Prediction</a>.</Prose>
<Prose>Sending costs time, and passing a wrong record costs more. We set the cost of a check to 1 and of a wrong record that passes to 10. These two numbers are ours. Another office has others, and they decide where the limit goes.</Prose>
<Prose>We had planned this test for the tagger’s probabilities. It turned out empty: the words tagger of the first run gets 534 or 535 of 540 records wrong in at least one field, so every record has to be sent. With the taggers of the second run the test would be possible, but we did not make it. We therefore asked the same question for the rule, after seeing the scores. It has 225 wrong records of 540. A rule has no probability, but it has a charge: a value far from its label is a doubtful value.</Prose>
<Prose>In the lab, start with the validation layouts, on which one would choose the settings. Then look at the other groups. What would you have chosen, and what would it have cost?</Prose>
<SendLab rows={sendRows} />
<Prose>On the validation layouts the rule makes no error at all. Any check only costs, so the cheapest plan there is to send nothing. On the 540 test invoices that plan lets all 225 wrong records pass and costs 2,250. <strong>A limit can only be chosen on data that contain the errors you fear.</strong></Prose>
<Table caption="The rule on the 540 test invoices. Cost 1 for each record sent, 10 for each wrong one passed." headings={['Send if', 'Sent', 'Wrong passed', 'Cost']} rows={[
  ['never', '0', '225', '2,250'], ['lines ≠ subtotal', '139', '86', '999'], ['subtotal + tax ≠ total', '213', '38', '593'], ['either', '213', '38', '593'], ['always', '540', '0', '540'],
]} />
<Prose>The second sum finds 187 of the 225 wrong records and sends 26 right ones, all of them with a delivery charge. The first sum adds nothing here, because every record that fails it also fails the second. At these costs, sending everything is the cheapest of these five plans. The lab has a cheaper one: send a record if the line sum fails or a charge is 100 or more. It sends 449, passes 1 wrong record and costs 449 + 10 = 459. But that limit was found by trying limits on the test invoices themselves, so it is no result. The validation layouts, which hold no error, could not have pointed to it. If a wrong record cost 5 instead of 10, the sum would win: 213 + 5 × 38 = 403 against 540.</Prose>
<Prose>All 60 invoices with a misprinted total fail the second sum. The rule had read 42 of these records correctly. The invoice was wrong, not the record.</Prose>
<H3>{"What a sum cannot see"}</H3>
<ul><li>Fields that are in no sum: the invoice number and both dates.</li><li>Quantity and price exchanged: 4 × 12.50 = 12.50 × 4.</li><li>Two errors that cancel each other.</li><li>A page that is wrong itself. If the firm printed a wrong total, the record should say what is printed, and the failed sum is news about the invoice.</li></ul>
<Prose>Misread digits are the other source of failed sums. <a href={topic('ocr-document-understanding', '#10-can-this-amount-be-trusted')}>OCR & Document Understanding</a> treats them.</Prose>
<Prose>A person can only check quickly if they see where each value came from. So keep the box with every value and show that piece of the page beside the answer. Document services follow the same plan. Microsoft’s invoice model, for example, has subtotal, total tax, invoice total, amount due and previous unpaid balance as separate fields in its list, and the guide suggests using confidence values to accept a result or send it to a person (pages read on 24 December 2026). Invoices also hold names, addresses and bank numbers: store only what the record needs.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"8. Practice"}</H2>
<Prose>All documents and numbers here are new. Tasks 1, 2, 5 and 7 need only the first route.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Build one input vector"}</H3>
<Prose>A page is 1000 pixels wide and 1400 high. The word “Net” has the box [300, 420, 455, 440]. The word vector is (0, 2, 1) and the place vector (1, 0, 0). The table for left and right edges holds 300: (2, 0, 1) and 455: (−1, 1, 0). The table for upper and lower edges holds 300: (0, 1, 1), 314: (1, 0, −1) and 315: (4, 4, 4). Compute the scaled box and the input vector.</Prose>
<details><summary>Hint</summary><Prose>Cut down, do not round up, and look in the right table: 300 occurs in both.</Prose></details>
<details><summary>Solution</summary><Prose>x: 300 and 455, since the page is 1000 wide. y: 420 / 1.4 = 300 and 440 / 1.4 = 314.28, so 314. The scaled box is [300, 300, 455, 314]. The sum is (0, 2, 1) + (1, 0, 0) + (2, 0, 1) + (0, 1, 1) + (−1, 1, 0) + (1, 0, −1) = (3, 4, 2). The left and the upper edge are both 300 and still give different vectors, because they use different tables.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Score a record with empty fields"}</H3>
<Prose>A page has the number 88120, the date 14/03/2026, the subtotal 1,064.00 and the total 1,064.00. It has no due date, and its tax label has nothing after it. A program returns number 88120, date 14/03/2026, due date 14/03/2026, total 1064.00, and leaves subtotal and tax empty. Name the outcome of each field and compute F1. Which one repair would raise F1 more: filling in the subtotal, or leaving the due date empty?</Prose>
<details><summary>Hint</summary><Prose>Use the rule of section 2 for what counts as the same value. A field that is rightly empty is in none of the three counts.</Prose></details>
<details><summary>Solution</summary><Prose>Number, date and total are right (commas are dropped). The due date is invented, the subtotal is missed, the tax is rightly empty. TP 3, FP 1, FN 1, so F1 = 6 / (6 + 1 + 1) = .75. Four of six fields are as they should be, and the record is wrong as a whole. With the subtotal filled in, TP is 4 and FN is 0: F1 = 8 / 9 = .89. With the due date left empty, FP is 0: F1 = 6 / 7 = .86. After either repair five of six fields are as they should be, but F1 pays for the value that was found and not for the field that was rightly left empty.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. One row became two — deeper"}</H3>
<Prose>A page has two rows: (Rope, 3, 8.00, 24.00) and (Hooks, 6, 2.50, 15.00). A program returns three: (Rope, 3, empty, empty), (empty, empty, 8.00, 24.00) and (Hooks, 6, 2.50, 15.00). Pair the rows and compute the cell F1. Does the score show that no value was read wrong?</Prose>
<details><summary>Hint</summary><Prose>Count empty cells neither as answered nor as right. A true row gets one partner at most.</Prose></details>
<details><summary>Solution</summary><Prose>The first true row agrees in 2 cells with the first answer and in 2 with the second, so there are two equally good pairings. Both give 2 + 4 = 6 right cells. The page has 8 filled cells and the answer has 8, so F1 = 12 / 16 = .75. The score does not show the cause. All eight values are right, and only the grouping is wrong, so report the number of rows as well: 3 instead of 2.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A test that promised too much"}</H3>
<Prose>A team has 6,000 invoices from 40 suppliers. It draws 600 at random for the test and gets a field F1 of .94. In the first month many invoices come from new suppliers, and clerks correct every third record. What was wrong with the test, and how would you build a better one from the same 6,000?</Prose>
<details><summary>Hint</summary><Prose>What do two invoices from the same supplier share? And which unit does the clerk count?</Prose></details>
<details><summary>Solution</summary><Prose>With 150 invoices for each supplier on average, nearly every test invoice has a layout from training, so .94 describes known suppliers. Hold out whole suppliers, for example 10 of 40, and choose settings on others that are neither in training nor in the test. Report known and new suppliers apart, weighted by the share expected in daily work. Look for suppliers who use the same invoicing program: they share a layout under two names. Give an interval over suppliers, not over invoices, since ten suppliers are ten cases. Report whole records too: with six fields, even .94 for each field could mean that about 30% of the records contain an error, if errors were independent.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Two sums that hold"}</H3>
<Prose>A model gives subtotal 310.00 (.88), tax 31.00 (.70) or 13.00 (.25), and total 323.00 (.60) or 341.00 (.35). Which record wins without a bonus? From which bonus on does another one win, and can 310.00 + 13.00 = 323.00 ever win?</Prose>
<details><summary>Hint</summary><Prose>The subtotal is the same in all records. Compare the products of the other two probabilities. Every record that adds up gets the same bonus.</Prose></details>
<details><summary>Solution</summary><Prose>Without the subtotal, the products are: 31.00 and 323.00: .70 × .60 = .42, no sum; 31.00 and 341.00: .245, holds; 13.00 and 323.00: .15, holds; 13.00 and 341.00: .0875, no sum. Without a bonus the first wins. With a bonus above ln(.42 / .245) = 0.539 the record 310.00, 31.00, 341.00 wins. The set with 13.00 never wins: it gets the same bonus as the set with 341.00 and starts lower. A sum narrows the choice, and the probabilities still decide among the records that fulfil it.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Code: name the failed sums"}</H3>
<Prose>Write <code>check(record, lines)</code>. It returns the list of sums that fail, “lines” or “total”, or “cannot tell” if a needed amount is empty. An empty tax counts as 0. Work in whole cents.</Prose>
<CodeBlock language="python" filename="check.py">{`def check(record, lines):
    ...


page = {"subtotal": "1,210.10", "tax": "121.01", "total": "1,331.11"}
assert check(page, ["1,200.00", "10.10"]) == []
assert check({**page, "total": "1,391.11"}, ["1,200.00", "10.10"]) == ["total"]
assert check({**page, "subtotal": "1,331.11"}, ["1,200.00", "10.10"]) == ["lines", "total"]
assert check({"subtotal": "40.00", "tax": "", "total": "40.00"}, ["40.00"]) == []
assert check({**page, "total": ""}, ["1,200.00", "10.10"]) == ["cannot tell"]
print("all tests passed")`}</CodeBlock>
<details><summary>Hint</summary><Prose>Convert each amount to cents once, with <code>round</code>, and use <code>None</code> for an empty text. In floating point, 0.1 + 0.2 is not 0.3.</Prose></details>
<details><summary>Solution</summary><CodeBlock language="python" filename="check.py">{`def cents(text):
    return round(float(text.replace(",", "")) * 100) if text else None


def check(record, lines):
    subtotal, tax, total = (cents(record[f]) for f in ("subtotal", "tax", "total"))
    amounts = [cents(a) for a in lines]
    if subtotal is None or total is None or not amounts or None in amounts:
        return ["cannot tell"]
    failed = []
    if sum(amounts) != subtotal:
        failed.append("lines")
    if subtotal + (tax or 0) != total:
        failed.append("total")
    return failed`}</CodeBlock>
<Prose>With these two functions the program prints “all tests passed”. “Cannot tell” is kept apart from “fails”: a missing amount says nothing about the others. A tax that was missed counts as 0 here, so the second sum fails, and that is what we want.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Which check catches it?"}</H3>
<Prose>The page: lines 70.00 and 20.00, subtotal 90.00, “Tax (20%)” 18.00, total 108.00. Four programs return records with mistakes: (a) the second line is missing, all else is right; (b) subtotal 18.00, tax 90.00; (c) the tax is empty and the total is 90.00; (d) the tax is 8.00 and the total 98.00. An empty tax counts as 0. Which records fail “lines = subtotal”, which fail “subtotal + tax = total”, and how could the rest be found?</Prose>
<details><summary>Hint</summary><Prose>Put the numbers of each record into both sums. For the rest, ask what else on the page speaks against the record.</Prose></details>
<details><summary>Solution</summary><Prose>(a) 70.00 is not 90.00: the first sum fails, the second holds. (b) 18.00 + 90.00 = 108.00 holds, since a sum does not care about order. The lines give 90.00 and not 18.00, so the first fails. (c) 90.00 = 90.00, and 90.00 + 0 = 90.00: both hold. (d) 90.00 = 90.00, and 90.00 + 8.00 = 98.00: both hold.</Prose><Prose>For (c), the page shows a tax label with a value that the record does not use, and one printed 90.00 fills two fields. For (d), use the rate printed on the page: 20% of 90.00 is 18.00, not 8.00. Low probabilities for the two fields may also give it away. In both cases a person who sees the total’s place on the page finds the error at once.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Three offices"}</H3>
<Prose>Choose a method and a plan for what a person sees. (a) A theatre gets 900 invoices a year from 5 firms, always the same forms. (b) A tax adviser gets clean PDF invoices from thousands of firms. (c) A relief organisation gets phone photographs of handwritten receipts in several languages.</Prose>
<details><summary>Hint</summary><Prose>Count the layouts first. Then ask whether words with boxes can be had at all, and what a wrong value costs.</Prose></details>
<details><summary>Solution</summary><Prose>(a) A rule with the label words of five forms and both sums. It can be read and repaired, and it needs no training data. Add “own values” if a wrong due date is worse for the theatre than a missing one: in our test it invented less and missed more. Send every invoice with an unknown layout or a failed sum. (b) Words with boxes. Nobody can list the wordings of thousands of firms, and there are many layouts to train on. The words can be taken from the PDF itself, so there is no reading error, and each value can be shown at its place. Test on firms that were held out, and set the limit by cost. A general picture model is worth a test on the same held-out firms, with invented values counted apart. (c) OCR for print will miss much, so picture to text is the natural candidate. It can write values that are not there. So have two readings compared or let a person see every amount beside its photograph, at least until invented values have been counted on a few hundred receipts typed by people. Other choices can be defended if they name how layouts, missing words, invented values and costs were treated.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/1912.13318">Xu and others, LayoutLM</a> (2019). Short and readable. Look at the figure of the input vectors after section 3.</li>
<li><a href="https://arxiv.org/abs/2111.15664">Kim and others, Donut</a> (2021). Read the part on the output format beside section 6.</li>
<li><a href="https://arxiv.org/abs/2302.05658">Šimsa and others, DocILE</a> (2023). A large set of business documents with fields and line items, and careful scoring.</li>
<li><a href="https://arxiv.org/abs/2304.14936">Laatiri and others</a> (2023). How shared layouts between training and test raise scores.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>All read on 24 December 2026, the papers in the passages named here.</Prose>
<ul><li><a href="https://arxiv.org/abs/1912.13318">Xu and others (2019), LayoutLM</a>: input vectors, hiding words, FUNSD results (table 1). The paper names four edge vectors. The released code adds two more, for height and width.</li>
<li><a href="https://arxiv.org/abs/2012.14740">Xu and others (2020), LayoutLMv2</a>: distances in the attention score (table 5). <a href="https://arxiv.org/abs/2204.08387">Huang and others (2022), LayoutLMv3</a>: picture patches and segment boxes.</li>
<li><a href="https://arxiv.org/abs/2310.11016">Zhang and others (2023)</a>: tags fail when the reading order breaks a value.</li>
<li><a href="https://arxiv.org/abs/2111.15664">Kim and others (2021), Donut</a>: table 2, output tags.</li>
<li><a href="https://arxiv.org/abs/2304.14936">Laatiri and others (2023)</a>: shared layouts in SROIE and FUNSD, tables 1 and 2.</li>
<li><a href="https://arxiv.org/abs/2302.05658">Šimsa and others (2023), DocILE</a>: field scores with and without boxes and pre-training (table 3); results of RoBERTa by number of known documents of a layout; one-to-one matching of line items.</li>
<li><a href="https://arxiv.org/abs/2203.12555">Smock and others (2022), GriTS</a>: scoring tables on their grid.</li>
<li><a href="https://arxiv.org/abs/2502.18179">Colakoglu and others (2025)</a>: known and new layouts, table 9. <a href="https://arxiv.org/abs/2605.22413">ReceiptBench</a>, preprint (2026): values left out and invented.</li>
<li>Microsoft, <a href="https://github.com/Azure-Samples/document-intelligence-code-samples/blob/main/schema/2024-11-30-ga/invoice.md">fields of the invoice model</a>, linked from its <a href="https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/prebuilt/invoice">guide</a>, and <a href="https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/concept/accuracy-confidence">accuracy and confidence</a>, the second updated 19 October 2026.</li>
<li><a href={files + 'README.md'}>How to run the programs</a> and <a href={files + 'data-provenance.md'}>about the invented invoices</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say why a value needs its label and its place; write a rule for labels and distances and name what defeats it; compute a LayoutLM input and say what distances add; test on whole layouts, with several trainings and with the labels hidden; tell a reading error from a wrong choice; choose fields together under a sum, and say when that misleads; score fields, empty fields and rows; and set a limit for sending records to a person by its cost.</Prose>
<Prose>Related lessons: <a href={topic('relation-extraction-open-information-extraction')}>Relation Extraction & Open Information Extraction</a> links parts of running text, of which “label and value” is a special case. <a href={topic('information-extraction-knowledge-graphs')}>Information Extraction & Knowledge Graphs</a> merges records about the same firm. <a href={topic('structured-output-constrained-decoding-outlines-xgrammar')}>Structured Output & Constrained Decoding</a> forces a legal form. <a href={topic('multimodal-llms-gpt-4v-gemini-llava-qwen-vl')}>Multimodal LLMs</a> goes further into general models that read pictures, and <a href={topic('vision-language-models-clip-siglip-blip-2')}>Vision-Language Models</a> into how pictures and text are joined.</Prose>
</section>
</div> };
