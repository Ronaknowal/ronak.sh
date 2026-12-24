import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { AllowedFigure, CheckLoopFigure, CompeteFigure, FewLabelsFigure, GuidesFigure, HeadsFigure, LinearFigure, RareFigure, RulerFigure, TwoLabelsFigure, VariantsFigure, WordingFigure } from '../../components/lesson-labs/text-classification-reading-flow/TcFigures.jsx';
import { MatchLab, ReadingLab } from '../../components/lesson-labs/text-classification-reading-flow/TcLabs.jsx';
import { Table } from '../../components/lesson-labs/text-classification-reading-flow/TcShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/text-classification/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [['1-two-kinds-of-label', '1. Two kinds of label'], ['2-a-baseline-without-a-network', '2. A baseline without a network'], ['3-several-labels-and-rare-ones', '3. Several labels, and rare ones'], ['4-labels-on-words-spans-and-bio-tags', '4. Labels on words: spans and BIO tags'], ['5-tags-that-do-not-fit-together', '5. Tags that do not fit together'], ['6-scoring-spans', '6. Scoring spans'], ['7-one-encoder-two-heads', '7. One encoder, two heads'], ['8-frozen-or-fine-tuned', '8. Frozen or fine-tuned?'], ['9-when-people-disagree', '9. When people disagree'], ['10-new-text-and-no-labels', '10. New text, and no labels'], ['11-practice', '11. Practice'], ['further-learning', 'Further learning'], ['technical-references', 'Technical references'], ['readiness-and-next-study', 'Readiness and next study']];

export default { title: 'Text Classification, NER & Sequence Labeling', readTime: '~75 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="tcls-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="A linear classifier with softmax and sigmoid, as in Linear & Logistic Regression; precision, recall and F1, as in Evaluation Metrics. Sections 7 and 8 use a pretrained encoder, as in Masked Language Modeling (BERT-style).">Give a text one label, or give every word its own; turn word labels into names and score them exactly; and choose between a simple classifier and a trained encoder by measuring both.</LessonIntro>

<Prose>A note reaches a news desk: “Maya Chen left Cedar Labs in Porto for a job at Northwind Bank.” Someone must decide which editor gets it. Someone else must add the person and the companies to a list. Both are labelling, but the first needs one answer for the whole note and the second needs answers about single words. This lesson builds both, starting from the simplest thing that works.</Prose>
<Prose opening="route">For a first pass, read sections 1, 2, 4, 5, 6 and 7. Section 3 is about several labels and rare ones. Sections 8 to 10 ask what to trust: a comparison with few labels, people who disagree, and text that looks different from the training text. After the first pass you can do practices 2 to 6. Practice 1 also needs section 3, practice 7 needs sections 8 and 9, and practice 8 needs section 10.</Prose>

<H2>{"1. Two kinds of label"}</H2>
<Prose>Here is the note with both kinds of answer.</Prose>
<TwoLabelsFigure />
<Prose>The frame around everything carries one <strong>document label</strong>: this note is about people moving between jobs. Giving such labels is <strong>text classification</strong>. Under the words stand <strong>token labels</strong>, one per word. (A token is a unit the text is cut into. Here it is a word or a punctuation mark. <a href={topic('text-preprocessing-cleaning-tokenization-normalization-deduplication')}>Text Preprocessing & Cleaning</a> shows how to cut.) Giving a label to each token in order is <strong>sequence labelling</strong>.</Prose>
<Prose>The token labels here mark names. “Maya Chen” is a <strong>mention</strong>: the words that name a person. The person is the <strong>entity</strong>, and “person” is its <strong>type</strong>. Finding mentions and their types is <strong>named entity recognition</strong>, NER for short. Other lists of labels fit the same scheme, such as noun, verb and so on, or the parts of an address.</Prose>
<Prose>Which kind do you need? Ask what will be done with the answer. If the whole text goes to one place, a document label is enough. If a program must fill in a field with words from the text, it needs token labels. The document label is the easier task, so we start there.</Prose>

<H2>{"2. A baseline without a network"}</H2>
<Prose>Suppose two editors, business and sport, and this note: “shares of the club fell after the final”. You would probably look for telling words. “Shares” and “fell” sound like business; “club” and “the final” sound like sport. A linear classifier does the same with numbers.</Prose>
<LinearFigure />
<Prose>Each word contributes to each class. The contribution is the product of two numbers. One says how much the word counts in this text: it goes up when the word is repeated and down when nearly every text contains it. That is <strong>TF-IDF</strong>. The other is a weight, learned from labelled texts, that says how strongly the word speaks for the class. Add up the contributions and you have a <strong>score</strong> per class. The softmax turns the scores 1.4 and 1.1 into shares, 0.57 and 0.43. So business wins, but barely, and you can see why. (These contributions are made up. A trained classifier also adds a constant per class.)</Prose>
<Prose>In symbols, with <M>{"x_j"}</M> for the TF-IDF value of word <M>{"j"}</M>, <M>{"w_{cj}"}</M> for its weight in class <M>{"c"}</M> and <M>{"b_c"}</M> for the constant:</Prose>
<Equation>{"\\begin{gathered}z_c=b_c+\\sum_j w_{cj}\\,x_j\\\\[6pt]p_c=\\frac{e^{z_c}}{\\sum_{c'}e^{z_{c'}}}\\end{gathered}"}</Equation>
<Prose>The weights come from logistic regression, taught in <a href={topic('linear-logistic-regression')}>Linear & Logistic Regression</a>. An even quicker method is naive Bayes, which only counts words per class; see <a href={topic('naive-bayes-probabilistic-classifiers')}>Naive Bayes</a>. Neither knows about word order: “the club fell” and “fell the club” are the same. Pairs of neighbouring words as extra columns bring back a little of it. Runs of three to five letters help when words are misspelled or have many endings.</Prose>
<Prose>Two rules keep the comparison honest. The word list and the TF-IDF weights are computed from training texts only. And settings are chosen on one set of texts and judged on another. The texts are 120,000 short news items from the AG News collection in four equal classes. A text and its near-copy never stand on different sides of the split, as set up in <a href={topic('text-preprocessing-cleaning-tokenization-normalization-deduplication')}>Text Preprocessing & Cleaning</a>. That lesson’s recipe “lower-case words” is used here. The licence of the texts is unknown, so this page shows counts and never a text.</Prose>
<Program file="baseline.py" />
<Output file="baseline.py report output">{`always the commonest class (Business): 25.0%

                              setting   right   against linear on words, in points
naive Bayes on words              0.1  89.89%   -0.23 [-0.61, +0.15] *
linear on words                     3  90.11%
naive Bayes on words and pairs    0.1  90.06%   -0.05 [-0.40, +0.30] *
linear on words and pairs           3  90.32%   +0.20 [-0.01, +0.41] *
naive Bayes on letter runs       0.01  89.29%   -0.82 [-1.22, -0.43]
linear on letter runs               3  89.88%   -0.24 [-0.51, +0.04] *
15,001 rows; * no difference found

best on the tune rows: linear on letter runs
test file: 89.76% of all 7,600 rows, 89.89% of the 6,564 without a near-copy in the pool`}</Output>
<Prose>Four equal classes, so always giving the same answer gets 25%. Counting words gets about 90%. All six versions lie within about one point of each other, and naive Bayes on letter runs is the only one with a clear difference from the linear classifier on words. Pairs of words and letter runs bring no gain that we could find here. That fits the task: a single word such as “striker” or “shares” often settles the topic. In a task that depends on small words like “not”, or with many typing errors, it may be different.</Prose>
<Prose>One more thing to notice. On the texts used for choosing, the linear classifier on letter runs came first, so it is the one that was run on the separate test file. On the 15,001 comparison texts it is not first. The differences are too small to rank the methods, and we keep the choice as it was made. (Each number averages five training sets of 20,000 texts. The intervals resample these sets and groups of near-copies. Two choices lie at the low end of the range that was tried: 3 for the linear classifier, on all three kinds of columns, and 0.01 for naive Bayes on letter runs. A wider search might add a little there. 1,036 of the 7,600 test texts have a near-copy among the possible training texts; the result without them is printed too.)</Prose>
<Prose>So before you train a network, know three numbers: what always answering the commonest class gives, what naive Bayes gives, and what a tuned linear classifier gives. They cost minutes. With few labels, try all six again, since the order can change; section 8 does so with 200 and 800 texts. If a large model beats them by a point, you can decide whether that point is worth its price. In 2023 Yu-Chen Lin and colleagues argued that this check is often forgotten, and that a linear classifier also shows whether the result of a larger model is plausible.</Prose>

<H2>{"3. Several labels, and rare ones"}</H2>
<Prose>So far each text had exactly one class, and the classes competed. That is <strong>multi-class</strong> classification. Our opening note could be about people moving <em>and</em> about a company that has just found money. When any number of labels may be right, the task is <strong>multi-label</strong>, and each label needs its own yes-or-no question.</Prose>
<CompeteFigure />
<Prose>The same four scores are read twice. Under the softmax, funding gets 0.34, because people move takes most of the whole. With a separate sigmoid for each label, funding gets 0.80 and passes the <strong>threshold</strong> of 0.5. (The scores are reused only to show the arithmetic. In practice the two versions are trained with different losses, so their scores differ.) If no label passes its threshold, the answer is “none”. A softmax never says that, unless “none” is one of its classes. <a href={topic('multi-label-multi-output-learning')}>Multi-Label & Multi-Output Learning</a> has the losses and the scores for this case.</Prose>
<H3>{"A rare label"}</H3>
<Prose>Now take 1,000 notes, of which 20 are complaints. Three systems look for them.</Prose>
<RareFigure />
<Table caption="Three systems, 1,000 notes, 20 complaints" headings={['System', 'Accuracy', 'Precision', 'Recall', 'F1', 'Cost, if a miss is as bad as 20 false alarms']} rows={[
  ['silent', '0.980', 'undefined', '0', '0', '20 · 20 = 400'],
  ['A', '0.974', '12/30 = 0.40', '12/20 = 0.60', '0.48', '8 · 20 + 18 = 178'],
  ['B', '0.926', '18/90 = 0.20', '18/20 = 0.90', '0.33', '2 · 20 + 72 = 112'],
]} />
<Prose>The system with the highest accuracy never finds a complaint. Accuracy counts all notes alike, and 98% of them are easy. Precision and recall look only at the rare class. But even the best F1 does not settle the matter: A has the better F1 and B costs less. The numbers cannot tell you what a missed complaint costs. You have to say it.</Prose>
<Prose>Once you have said it, the threshold follows. Suppose the classifier gives a note the probability <M>{"p"}</M> of being a complaint, and the probability can be believed. Flagging it costs 1 with probability <M>{"1-p"}</M>; staying silent costs 20 with probability <M>{"p"}</M>. Flag it when <M>{"20p>1-p"}</M>, that is when <M>{"p>1/21\\approx0.05"}</M>. A threshold of 0.5 would be far too strict here. Often the probabilities are off, and then you choose the threshold by its cost on validation texts, never on the training or test texts. <a href={topic('calibration-conformal-prediction')}>Calibration & Conformal Prediction</a> shows how to check probabilities, <a href={topic('evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae')}>Evaluation Metrics</a> has a lab for moving a threshold, and <a href={topic('imbalanced-learning-smote-cost-sensitive-learning')}>Imbalanced Learning</a> covers training with rare classes.</Prose>

<H2>{"4. Labels on words: spans and BIO tags"}</H2>
<Prose>Now to the second task, the names inside the note. First we need an exact way to say where a name is.</Prose>
<RulerFigure />
<Prose>Think of a ruler with a mark at every gap between words, starting at 0. A name is a <strong>span</strong> <M>{"(s,e,\\text{type})"}</M>: it runs from gap <M>{"s"}</M> to gap <M>{"e"}</M>. “Cedar Labs” is (3, 5, ORG). It contains the words numbered 3 and 4, counted from 0. The end is not included, so the length is <M>{"e-s=2"}</M>, and two names that touch share a number. Characters are counted in the same way, from 0 with the end left out. To get from words to characters, take the first character of word <M>{"s"}</M> and the end of word <M>{"e-1"}</M>. The way back works only if both ends fall on the edge of a word. If one does not, report it and do not move it quietly. (Some work on question answering includes the last word in the span. Add 1 to its end to convert.)</Prose>
<Prose>A classifier that labels one word at a time cannot say “from 3 to 5”. It can only give each word a label. Would “inside a place name” and “outside” be enough? Consider “the Porto Lisbon train”, with two cities side by side.</Prose>
<VariantsFigure />
<Prose>In the first row both cities are “inside”, and reading the labels back gives one place called Porto Lisbon. The border is lost. The usual repair is a special label for the first word of a name: <strong>B</strong> for beginning, <strong>I</strong> for inside, <strong>O</strong> for outside. This is <strong>BIO</strong>. Each B and I carries the type, so with <M>{"n"}</M> types there are <M>{"2n+1"}</M> tags. The program below writes spans as tags and reads them back, and the two always agree.</Prose>
<Program file="spans.py" />
<Prose>This small file is the lesson’s reference for spans, tags and scores. It needs no packages. The function names to look for now are <Id>{"to_tags"}</Id> and <Id>{"to_spans"}</Id>.</Prose>
<H3>{"Deeper: other tag schemes"}</H3>
<Prose>The scheme we call BIO is also known as IOB2. An older one, IOB1, writes B only when a name directly follows another name of the same type; the files of the well-known CoNLL-2003 task came that way. BIOES, also called BILOU with other letters, marks the end of a name and names of a single word as well. All three can be turned into each other without loss, but a program that expects one and reads another gets wrong names. Lev Ratinov and Dan Roth reported a gain from the richer scheme in 2009, on CoNLL-2003 from 89.15 to 90.57 F1. Guillaume Lample and colleagues saw no significant gain with a neural tagger in 2016. So use plain BIO unless you have measured a reason not to.</Prose>
<Prose>None of these can hold a name inside another, such as “Leeds” inside “University of Leeds”. If you need both, label spans directly and not words.</Prose>

<H2>{"5. Tags that do not fit together"}</H2>
<Prose>A tagger scores every tag at every word. The simplest way to use the scores is to take the best tag of each word. But the words are judged one by one, so the winners need not make sense together. An I tag continues a name. What if there is no name to continue?</Prose>
<AllowedFigure />
<Prose>Read a row as “first” and a column as “then”. O and the B tags may follow anything. An I tag may only follow B or I of the same type. Everything else is a <strong>broken tag</strong>.</Prose>
<Prose>Here is a small case. In “Halden Steel rose”, the tagger is sure that “Steel” continues a company name, 0.70. At “Halden” it hesitates between O, 0.48, and B-ORG, 0.42. The best tags are O, I-ORG, O: a name that continues without having begun. There are three common ways to read this.</Prose>
<ol>
<li><strong>Begin repair.</strong> Let the broken I start a name. The result is “Steel”.</li>
<li><strong>Discard repair.</strong> Drop the broken I and the I tags that continue it. Nothing is found.</li>
<li><strong>Legal reading.</strong> Do not repair. Go back to the scores and take the best sequence among those without a broken tag. Multiply along each sequence: O, I-ORG, O would have <M>{"0.48\\cdot0.70\\cdot0.95=0.319"}</M>, but it is not allowed. The best allowed one is B-ORG, I-ORG, O with <M>{"0.42\\cdot0.70\\cdot0.95=0.279"}</M>. The next, three times O, has 0.046. The result is “Halden Steel”.</li>
</ol>
<Prose>One set of scores, three different answers. <strong>Which name comes out when the best tags do not fit together?</strong> Change the reading, then change how sure the tagger is at “Halden”.</Prose>
<ReadingLab />
<Prose>With the legal reading, the full name survives until B-ORG falls to 0.10. The strong I-ORG at “Steel” holds it up. With the two repairs, the first word is lost as soon as O is ahead, at 0.45 and below. From 0.46 up, all three agree, because then nothing is broken.</Prose>
<Prose>With tag scores <M>{"e_t(k)"}</M> for tag <M>{"k"}</M> at word <M>{"t"}</M>, taken as logarithms, and calling a sequence legal if it has no broken tag, the legal reading is</Prose>
<Equation>{"\\hat y=\\operatorname*{arg\\,max}_{y\\ \\text{legal}}\\ \\sum_{t=1}^{T}e_t(y_t)"}</Equation>
<Prose>Going from left to right and always taking the best allowed tag is not the same. In the example it would pick O at “Halden”, and then I-ORG is no longer allowed. <em>Deeper:</em> trying all sequences would take <M>{"K^T"}</M> steps for <M>{"K"}</M> tags, but the Viterbi search needs only about <M>{"T\\cdot K^2"}</M>. It is explained in <a href={topic('hidden-markov-models-hmm')}>Hidden Markov Models</a>. <Id>{"legal_path"}</Id> in <Id>{"spans.py"}</Id> is that search with a table of allowed steps.</Prose>
<Prose>The table only forbids. A <strong>conditional random field</strong>, or CRF, also learns how well one tag follows another, such as a place after a company, and trains this together with the tagger. See <a href={topic('conditional-random-fields-crf')}>Conditional Random Fields</a>. Is it worth it for names? In 2020 Brian Lester and colleagues trained taggers without a CRF and only forbade broken tags at the end. Training was about twice as fast. The difference in F1 was not significant on three of four public datasets; on the fourth, OntoNotes, the CRF was better, 87.4 against 86.1.</Prose>
<H3>{"Does it happen on real text?"}</H3>
<Prose>The next program runs a published name tagger, <Id>{"dslim/bert-base-NER"}</Id>, on 2,000 news texts and reads its scores in the three ways. Nobody has marked the names in these texts, so this shows how often the readings differ and not which one is right.</Prose>
<Program file="broken_tags.py" />
<Output file="broken_tags.py output">{`device: NVIDIA GeForce RTX 2060
words                      83,884
words cut off                   0
broken tags                   509
after O or at the start       359
spans, begin repair        10,068
spans, discard repair       9,559
spans, legal reading        9,755

of 2,000 rows                          share   95% interval (groups of near-copies resampled)
with a broken tag                     408  20.4%  [18.6, 22.1]
begin repair differs from legal       355  17.8%  [16.1, 19.4]
discard repair differs from legal     295  14.8%  [13.3, 16.3]`}</Output>
<Prose>In 408 of 2,000 texts, about one in five, at least one of the separate best tags is broken. So this is not a rare accident, even for a trained tagger on news. Of the 509 broken tags, 359 are an I with no name before it; the others follow a name of another type. The reading matters too. Begin repair returns other spans than the legal reading in 17.8% of the texts, and discard repair in 14.8%. Neither number says which reading is better.</Prose>
<Prose>One caution about this tagger. Its page on the Hugging Face Hub describes the B tags as marking a name right after another of the same type, which is IOB1. Its output does not do that. On the sentences of section 10, every name it finds starts with B. So BIO is the right table for it. Check the output of a tagger before you decide what “broken” means.</Prose>
<Prose>In this lesson, tags predicted by a model are read with the legal reading whenever the scores are at hand, and with begin repair when only tags are left. Either way, say which. Labels made by people are never repaired: a broken tag there is a mistake to look at, so <Id>{"to_spans"}</Id> refuses it.</Prose>

<H2>{"6. Scoring spans"}</H2>
<Prose>The tagger returns names. How good are they? Compare them with the names a person has marked, the <strong>gold</strong> spans. A predicted span is right only if start, end and type all agree with a gold span. This is an <strong>exact match</strong>. Then count:</Prose>
<ul><li><strong>TP</strong>: predicted spans that are right,</li><li><strong>FP</strong>: predicted spans that are not, the false alarms,</li><li><strong>FN</strong>: gold spans that nobody found, the misses.</li></ul>
<Prose>In the drawing below, the system found four names in our note. The person and Porto are right. “Cedar Labs” was cut to “Cedar”, and Northwind Bank was called a place. The gold spans stand above the words, the found ones below. A dashed line has no partner: above it is a miss, below a false alarm. The other matching rules are explained further down. <strong>What does one wrong border or one wrong type cost?</strong></Prose>
<MatchLab />
<Prose>Under the exact rule, two of the four predictions are right, and two of the four gold names are found: precision 2/4, recall 2/4, F1 0.50. Each mistake is counted twice, as a false alarm and as a miss. If the system had said nothing about Cedar Labs, there would be one error and not two. That is harsh, but “Cedar” is no use to a program that looks up companies.</Prose>
<Prose>Now look at the last number. 11 of 14 words have the right tag, which is 0.79. A system that calls every word O gets 7 of 14 right and finds nothing. Most words are not names, so the share of right tags looks good by itself. Always score names, not words.</Prose>
<Prose>Add up the counts over all documents first, then divide:</Prose>
<Equation>{"\\begin{gathered}P=\\frac{TP}{TP+FP}\\qquad R=\\frac{TP}{TP+FN}\\\\[6pt]F_1=\\frac{2\\,TP}{2\\,TP+FP+FN}\\end{gathered}"}</Equation>
<H3>{"Per type, and the average over types"}</H3>
<Prose>One number hides where the errors are. In the first state of the drawing, persons have one TP and no error, F1 1.00. Places have one TP and one FP, F1 0.67. Organisations have no TP, one FP and two FN, F1 0. The F1 from the pooled counts, 0.50, is called <strong>micro</strong> F1. The plain average over the three types is <strong>macro</strong> F1, 0.56. Micro follows the common types, macro gives a rare type the same say. Show the table by type, with the counts.</Prose>
<Prose>Sometimes there is nothing to divide by. This lesson uses one rule everywhere:</Prose>
<Table caption="When a score is undefined" headings={['Case', 'Precision', 'Recall', 'F1']} rows={[
  ['nothing was predicted, something was there', 'undefined', '0', '0'],
  ['something was predicted, nothing was there', '0', 'undefined', '0'],
  ['both, but no match', '0', '0', '0'],
  ['neither', 'undefined', 'undefined', 'undefined'],
]} />
<Prose>Macro F1 averages over the types that occur in the gold spans or in the predictions, and we say how many. A type that is only predicted counts as 0. A text without any name stays in the count, since a false alarm in it is still a false alarm. Libraries differ here, and some print 0 or 1 where we print “undefined”.</Prose>
<H3>{"Deeper: rules that forgive"}</H3>
<Prose>If a person will read the result anyway, a nearly right border may do. Then use a softer rule, and give its name with the score, because there are several:</Prose>
<ul><li><strong>Border only.</strong> Start and end must agree, the type is ignored.</li>
<li><strong>Overlap match</strong>, this lesson’s name. The type must agree and at least one word must be shared. Each gold span gets at most one partner, and each prediction too, so one long guess cannot earn credit for two names. Among all ways to pair them up, take the one with the most pairs, and among those the one with the most shared words.</li>
<li><strong>Partial boundary match</strong>, from the SemEval-2013 task on medicines. The type is ignored, and an overlap without equal borders counts as partly right. How much is that? The formulas go back to the MUC-5 evaluation of 1993, which gives half a point: with <M>{"C"}</M> correct and <M>{"H"}</M> partly right, recall is <M>{"(C+0.5H)"}</M> divided by the number of gold spans, and precision is the same divided by the number of predictions.</li></ul>
<Prose>Try them in the drawing above. In its first state, exact gives F1 0.50, border only and overlap both give 0.75, and partial boundary gives 0.875. Border only forgives the bank’s type, overlap forgives Cedar’s border, and the last forgives both, one of them by half. The same four predictions, and four rules to choose from.</Prose>
<Program file="score_spans.py" />
<Output file="score_spans.py output">{`Maya/B-PER Chen/I-PER left/O Cedar/B-ORG Labs/I-ORG in/O Porto/B-LOC
for/O a/O job/O at/O Northwind/B-ORG Bank/I-ORG ./O
back to spans: True

matching rule
exact                       TP 2  FP 2  FN 2   P 0.50  R 0.50  F1 0.50
border only, type ignored   TP 3  FP 1  FN 1   P 0.75  R 0.75  F1 0.75
overlap, same type          TP 3  FP 1  FN 1   P 0.75  R 0.75  F1 0.75
partial boundary (SemEval)  credit 3.5 of 4 gold and 4 predicted: P 0.875  R 0.875

per type, exact
LOC                         TP 1  FP 1  FN 0   P 0.50  R 1.00  F1 0.67
ORG                         TP 0  FP 1  FN 2   P 0.00  R 0.00  F1 0.00
PER                         TP 1  FP 0  FN 0   P 1.00  R 1.00  F1 1.00
micro F1 0.50, macro F1 0.56 over 3 types
tokens with the right tag: 11 of 14; if every token were tagged O: 7

Halden Steel rose
best tag at each token: O I-ORG O   broken at [1]
begin repair:   [(1, 2, 'ORG')]
discard repair: []
legal reading:  B-ORG I-ORG O [(0, 2, 'ORG')]

undefined cases
nothing predicted           TP 0  FP 0  FN 1   P undefined  R 0.00  F1 0.00
nothing to find             TP 0  FP 1  FN 0   P 0.00  R undefined  F1 0.00
both, no match              TP 0  FP 1  FN 1   P 0.00  R 0.00  F1 0.00
both empty                  TP 0  FP 0  FN 0   P undefined  R undefined  F1 undefined
a type that was predicted but is never in the gold: macro F1 0.50 over 2 types

2,000 random round trips, 400 legal paths and 2,000 pairings agree with brute force`}</Output>
<H3>{"What to print beside a score"}</H3>
<Prose>Chester Palen-Michel, Nolan Holley and Constantine Lignos looked at NER scores in 2021 and warned that many cannot be compared. In their tests, changing nothing but the repair moved F1 by 0.6 points on average, in favour of discarding. So give, with every span score: the test data and its version, the tag scheme, the list of types, the way broken tags were read, the matching rule, micro or macro, and the counts. Many published figures come from scorers in the style of <Id>{"conlleval"}</Id>, which use begin repair; the Python package <Id>{"seqeval"}</Id> does so by default and has a strict mode that must be switched on. To compare with such figures, compute begin repair as well.</Prose>
<FlowCheck prompt="A tagger finds “Bank of Ghana” where the gold span is “Bank of Ghana governor”. It is the only name in the text. What are the exact counts, and what would they be if the tagger had stayed silent?"><Prose>One false alarm and one miss: TP 0, FP 1, FN 1. Silence gives TP 0, FP 0, FN 1. F1 is 0 both times, but over many texts the silent tagger has fewer errors in its pooled counts. Before blaming the tagger, look at the gold span: “governor” is not part of the bank’s name. The mark may be wrong.</Prose></FlowCheck>

<H2>{"7. One encoder, two heads"}</H2>
<Prose>Where do good tag scores come from? A linear classifier on words can label tokens too, with the neighbouring words as extra columns. But whether “Jordan” is a person or a country depends on the whole sentence. An <strong>encoder</strong> such as BERT reads all the words together and returns one vector per piece of text, already shaped by its surroundings. <a href={topic('masked-language-modeling-bert-style')}>Masked Language Modeling</a> explains how it learns that from unlabelled text. For our two tasks, all we add is a small linear layer on top, a <strong>head</strong>.</Prose>
<HeadsFigure />
<Prose>Read the drawing row by row. BERT puts a special piece, <Id>{"[CLS]"}</Id>, in front. Its vector goes to the <strong>document head</strong>, a linear layer with one score per topic. (The average of all vectors is a common alternative.) The <strong>token head</strong> is a linear layer with one score per tag, and the same layer is used at every place.</Prose>
<Prose>One problem is left. BERT does not read words but pieces from a fixed list. “Ngozi” is cut into three, “Northwind” into two. (See <a href={topic('byte-pair-encoding-bpe-wordpiece-sentencepiece-unigram')}>Byte-Pair Encoding, WordPiece</a>.) The label belongs to the word, so which piece carries it? The usual answer, also in the BERT paper, is <strong>the first piece</strong>. Its vector has seen the rest of the word anyway. The other pieces, and the special ones, are left out of the loss. In PyTorch you mark them with the label −100.</Prose>
<Program file="two_heads.py" />
<Output file="two_heads.py output">{`pieces  ['[CLS]', 'Ng', '##oz', '##i', 'left', 'North', '##wind', '[SEP]']
word    [None, 0, 0, 0, 1, 2, 2, None]
label   [-100, 1, -100, -100, 0, 3, -100, -100]
vectors (1, 8, 768)  document scores (1, 4)  tag scores (1, 8, 5)
loss over the three first pieces only: True
numbers in the encoder 108,310,272  in the token head 3,845`}</Output>
<Prose>The heads in this program are not trained; it shows only which number goes where. Note the sizes: the encoder has 108 million numbers, the token head 3,845. Three habits prevent most bugs:</Prose>
<ul><li>Keep the gold labels on words, or better on characters. Pieces belong to one model. With another model, “Ngozi” becomes “ngo” and “##zi”.</li>
<li>Go back to one tag per word before you read or score spans. If you use a ready-made pipeline from the Transformers library, look at its <Id>{"aggregation_strategy"}</Id>. With <Id>{"simple"}</Id>, a word can be split between two names. With <Id>{"first"}</Id>, <Id>{"average"}</Id> or <Id>{"max"}</Id>, each word gets one tag, by three different rules.</li>
<li>BERT reads at most 512 pieces. Names after the cut are not found, and they still count as misses. Split long documents into overlapping parts.</li></ul>
<Prose>For the document task, the loss is the cross-entropy of the topic. For the token task, it is the average cross-entropy over all words that carry a label. Everything after that is section 5: scores per word in, spans out.</Prose>

<H2>{"8. Frozen or fine-tuned?"}</H2>
<Prose>There are two ways to train this. You can leave the encoder <strong>frozen</strong> and train only the head. Then each text goes through the encoder once, and the rest is a linear classifier. Or you can <strong>fine-tune</strong>: let the training change all 108 million numbers a little. That can fit the task better, but it needs a pass forward and backward for every step. <a href={topic('transfer-learning-fine-tuning-strategies')}>Transfer Learning & Fine-Tuning</a> discusses the choices in between.</Prose>
<Prose>Which should you take if you have only a few hundred labels? Here are both, on the same labelled texts, with two rivals from section 2 that only count: the linear classifier on words, and the best simple method. For that, all six classifiers of section 2 were tried, and the one that did best on 1,000 other texts was taken. It is naive Bayes on letter runs for both sizes.</Prose>
<FewLabelsFigure />
<Program file="one_encoder.py" />
<Output file="one_encoder.py report output">{`200 labelled rows (10 passes, rate 5e-05; frozen head uses the mean vector)
  classifiers of section 2          tune rows   3,000 rows   settings of the three draws
    naive Bayes on words              71.7%       72.6%   0.1 0.1 0.01
    linear on words                   69.1%       70.0%   30 30 30
    naive Bayes on words and pairs    69.9%       71.6%   0.01 0.1 0.01
    linear on words and pairs         66.7%       68.5%   30 30 30
    naive Bayes on letter runs        74.3%       74.2%   0.01 0.01 0.01   <- chosen
    linear on letter runs             73.6%       73.0%   10 10 30
  words, linear             70.2%   draws 70.3 70.3 69.9
  best simple method        74.2%   draws 74.7 73.0 74.9
  frozen encoder, linear    85.4%   draws 85.9 85.6 84.8
  fine-tuned encoder        86.9%   draws 87.6 85.8 87.1
  words of the reported texts that never occur in the labelled ones: 30%
  frozen encoder, linear minus words, linear: +15.3 [+13.9, +16.6]
  fine-tuned encoder minus words, linear: +16.7 [+14.9, +18.3]
  frozen encoder, linear minus best simple method: +11.2 [+9.4, +13.0]
  fine-tuned encoder minus best simple method: +12.6 [+11.3, +13.9]
  fine-tuned encoder minus frozen encoder, linear: +1.4 [+0.1, +2.8]
800 labelled rows (5 passes, rate 5e-05; frozen head uses the mean vector)
  classifiers of section 2          tune rows   3,000 rows   settings of the three draws
    naive Bayes on words              83.4%       83.5%   0.1 0.1 0.1
    linear on words                   81.2%       82.5%   3 3 30
    naive Bayes on words and pairs    82.2%       82.7%   0.1 0.1 0.1
    linear on words and pairs         80.2%       82.3%   30 30 10
    naive Bayes on letter runs        84.1%       83.4%   0.1 0.1 0.1   <- chosen
    linear on letter runs             83.3%       82.8%   3 3 30
  words, linear             82.5%   draws 82.4 82.6 82.4
  best simple method        83.4%   draws 83.5 83.1 83.6
  frozen encoder, linear    88.2%   draws 88.4 87.9 88.2
  fine-tuned encoder        88.7%   draws 88.9 88.7 88.5
  words of the reported texts that never occur in the labelled ones: 16%
  frozen encoder, linear minus words, linear: +5.7 [+4.6, +6.9]
  fine-tuned encoder minus words, linear: +6.2 [+5.1, +7.4]
  frozen encoder, linear minus best simple method: +4.8 [+3.7, +5.8]
  fine-tuned encoder minus best simple method: +5.3 [+4.2, +6.5]
  fine-tuned encoder minus frozen encoder, linear: +0.6 [-0.3, +1.5]  no difference`}</Output>
<Prose>With 200 labelled texts, the linear classifier on words gets 70.2% right and the best simple method 74.2%. The head on the frozen encoder reaches 85.4% and the fine-tuned encoder 86.9%, which is 11.2 and 12.6 points more than the best simple method. Counting has a hard time with few labels: 30% of the words in the new texts never occur in the 200, so they count for nothing. Letter runs soften this, since “striker” and “strikes” share most of theirs. The encoder comes with what it learned about words from other text.</Prose>
<Prose>With 800 labelled texts, the share of unseen words falls to 16%. The best simple method gets 83.4%, and naive Bayes on plain words is just as good on these texts. The encoder gets 88.2% and 88.7%, a lead of 4.8 and 5.3 points. Fine-tuning beats the frozen encoder by 1.4 points with 200 labels, with an interval that barely excludes zero, and with 800 no difference was found. Now put section 2 beside this: trained on 20,000 texts, the simple methods reach about 90%. More labels were worth as much as a better model.</Prose>
<Prose>One thing about the order of work. The first version of this comparison had only the linear classifier on words. The best simple method was added after the other results were known, because section 2 tells you to try naive Bayes first, and a comparison should follow its own advice. As in section 2, each of the six picks its setting from three values, but words that occur in only one text are kept, since with 200 texts most words occur once. The linear classifier on words that has its own row in the drawing chose from a wider range, 0.001 to 100, so it appears twice in the output. The added rival mattered: against the linear classifier alone, the lead with 200 labels would have been 15.3 and 16.7 points. A weak rival makes any model look good.</Prose>
<Prose>There is also a step between counting and an encoder: average the learned vectors of the words in a text. In <a href={topic('word-embeddings-word2vec-glove-fasttext')}>Word Embeddings</a> this reached 84.9% with 200 labelled texts from the same collection. That number does not belong in the drawing above. It was measured on other test texts, with other draws of labels, and its vectors had been learned from the collection’s 120,000 training texts, without their labels. But it is a warning not to give the whole lead to the encoder.</Prose>
<Prose>So for this task, start with the frozen encoder. Training its head took a few seconds after 26 seconds for running 4,600 texts through the encoder. Fine-tuning took 32 to 78 seconds per training set, on a laptop graphics card (RTX 2060). Without such a card it takes much longer; <span style={{ whiteSpace: 'nowrap' }}><Id>{"--short"}</Id></span> only shows that the program runs. Mind the limits: one task, one encoder, three draws of labelled texts. All methods chose their settings on the same 1,000 further labelled texts, more than you would have in earnest. The frozen head reads the average of all vectors, which did better on those texts than the one at <Id>{"[CLS]"}</Id>.</Prose>
<Prose>Several choices lie at the end of the range that was tried, so more search could still help. With 200 labels these are 0.01 for naive Bayes on letter runs, 100 for the linear classifier on words, 30 for most of the linear ones among the six, and 10 passes for fine-tuning. For the frozen head it is the strongest penalty, in two of three draws with 200 labels and in all three with 800. For fine-tuning, the higher of two learning rates won both times, and with 800 labels the larger number of passes, 5.</Prose>
<H3>{"The token head, with labels made by people"}</H3>
<Prose>For the token task we need word labels made by people. No collection with marked names was at hand for this lesson. There is a small one with another kind of label: 200 short sentences from web text, from the <strong>English Web Treebank</strong>, in which each word is marked as noun, verb or other. These are <strong>parts of speech, not names</strong>. There are no spans and no BIO here. But the question is the same: with only 120 training sentences, does a pretrained encoder help to label words? <a href={topic('conditional-random-fields-crf')}>Conditional Random Fields</a> trained two taggers on these sentences, one that treats each word alone and one that links neighbouring labels, the chain. We add the two ways of using BERT.</Prose>
<Program file="token_head.py" />
<Output file="token_head.py output">{`device: NVIDIA GeForce RTX 2060
fine-tuning: 10 passes, chosen on the development sentences; 5 seeds

                              development   test          test, against the chain, in points
always the commonest           63.3%        59.7%
independent                    78.9%        74.1%        -5.1 [-8.4, -2.0]
chain                          82.4%        79.2%
frozen encoder, linear head    93.3%        93.0%        +13.8 [+9.8, +17.9]
fine-tuned encoder             96.1%        96.6%        +17.5 [+13.5, +21.7]
seconds: {'frozen encoder, linear head': 27.9, 'fine-tuned encoder': 11.3}  fine-tuned seeds on test: [95.7, 96.5, 96.5, 97.6, 97.0]`}</Output>
<Prose>On these 40 test sentences with 370 words, the chain gets 79.2% of the words right. A linear head on the frozen encoder gets 93.0%, and the fine-tuned encoder 96.6% on average over five seeds. Both intervals against the chain stay far above zero, so the encoder helps here, and most of the gain comes without changing it. The program does not test fine-tuned against frozen directly, so leave that difference open. (Fine-tuning tried 3, 6 and 10 passes. 10 was chosen, the end of that range, and the learning rate was fixed at 5e-5, so other settings might do better.) A likely reason is the same as before: 120 sentences show few words, and the encoder comes with what it learned from other text.</Prose>
<Prose>Do not carry the numbers over to names. This is a small extract with an easy set of three labels, and its test sentences had already been used in the other lesson. The chain and the word-by-word tagger there use a short list of hand-made features, so they are not the best that can be done without an encoder.</Prose>
<Prose>(Sentences and labels: Universal Dependencies English EWT, release 2.16, by Natalia Silveira and colleagues, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. The licence covers the annotations. The authors of the web texts keep their rights.)</Prose>

<H2>{"9. When people disagree"}</H2>
<Prose>Scores compare a system with gold labels. Who made those, and would another person have made the same? Look again at our note.</Prose>
<GuidesFigure />
<Prose>Is “Cedar Labs in Porto” a company and a place, or one branch of a company? Both are sensible. Language does not decide it. A written <strong>guide</strong> does. Until it says so, two careful people will mark different spans, and a model trained on their labels learns a mixture.</Prose>
<Prose>Suppose two people mark our note, the first by guide 1 and the second by guide 2. How would you measure their agreement? Compare the two sets of tags for the whole note. They agree on 12 of 14 words, 0.86. Cohen’s kappa, which removes the agreement expected by chance (see <a href={topic('data-annotation-labeling')}>Data Annotation & Labeling</a>), is still 0.80, a value many would call good. But of the names, the first person marked four and the second three, and only two are the same. Score one person against the other as if one were the gold: TP 2, FP 1, FN 2, so F1 is 4/7 = 0.57. If you swap them, false alarms and misses change places, and F1 stays the same. So exact-match F1 works as a measure of agreement, and it does not get a bonus from all the words that nobody marked.</Prose>
<Prose>This matters in practice. When Susanna Rücker and Alan Akbik corrected the labels of CoNLL-2003 in 2023, they changed 7.0% of them. Before they settled one question, whether “Japanese” in “Japanese company” keeps the type it had, it had been 14.9%. One line in the guide accounts for half of all changes. And a paper by Frederick Reiss and colleagues in 2020 found over 1,300 wrong labels in the same collection, about as many in the test part as the best systems made errors there. Beyond that point, a higher score may only mean that a system has learned the mistakes.</Prose>
<Prose>So, in this order: write a short guide with examples of the hard cases; have two people label the same small sample without talking; compute span F1 for each type; read the disagreements together; change the guide; repeat with fresh texts. Only then label in bulk. If the disagreement stays high for one type, that type may not be a useful one.</Prose>

<H2>{"10. New text, and no labels"}</H2>
<Prose>The tagger from section 5 learned from news agency reports of the 1990s. What does it do with other texts? To look at single cases, 52 sentences were written for this lesson, in four groups, and their names marked by the guide at the top of <Id>{"sentences.py"}</Id>. A language model wrote and marked them, and no person has checked the marks independently. So read them as worked examples and not as gold labels.</Prose>
<Prose>Home-made test sentences often give the answer away. So before running the tagger, try rules that understand nothing.</Prose>
<Output file="simple_rules.py output">{`group             sentences  entities  start with one  none
news style              16        28              0      2
messages                12        13              1      2
other fields            12        11              0      2
ambiguous names         12        24              0      0
{'LOC': 21, 'ORG': 21, 'PER': 25, 'MISC': 9}
first token is a person: exact (1, 51, 75), border only (1, 51, 75)   (TP, FP, FN)
capital runs, all people: exact (17, 92, 59), border only (48, 61, 28)   (TP, FP, FN)
type guessed from the word before: 25 of 76
type guessed from the number of tokens: 23 of 76
type guessed from the last word: 35 of 76
types after the word 'in': {'LOC': 6, 'ORG': 2, 'PER': 1}`}</Output>
<Prose>Calling every run of capitals a person gets 17 of 76 names exactly right, and the borders of 48. (A first version of the sentences gave away more: nearly every name after “in” was a place, for instance. It was changed for that reason, after a first trial of the tagger.) Guessing the type from the number of words does worse than always guessing the commonest type, which is right for 25. So the borders are partly easy, because of the capitals, and the types are not. Now the tagger.</Prose>
<Program file="tag_sentences.py" />
<Output file="tag_sentences.py output">{`device: NVIDIA GeForce RTX 2060
                         exact TP FP FN    P     R     F1     border  overlap  right tags
news style                     27  1  1   0.96  0.96  0.96      28       27   207 of 208
messages                        0  0 13   undefined  0.00  0.00       0        0    80 of 100
other fields                    8  5  3   0.62  0.73  0.67      10        9   134 of 141
ambiguous names                15  7  9   0.68  0.62  0.65      20       16   124 of 135
all                            50 13 26
   LOC                       14  2  7   0.88  0.67  0.76
   MISC                       6  3  3   0.67  0.67  0.67
   ORG                       16  7  5   0.70  0.76  0.73
   PER                       14  1 11   0.93  0.56  0.70
simple rule, every run of capitals is a person: (17, 92, 59)
broken tags: 0  entity starts: {'B': 63}

wrong or missing outside the messages
  marked Porto LOC | tagger Porto ORG
  marked Lipitor MISC | tagger Lipitor ORG
  marked Escherichia coli MISC | tagger Escherichia MISC
  marked nothing | tagger BRCA1 MISC, TP53 MISC
  marked St James Hospital ORG | tagger St James Hospital LOC
  marked Paris Hill PER | tagger Paris Hill ORG
  marked Jordan PER | tagger Jordan ORG
  marked Washington PER | tagger Washington LOC
  marked April PER | tagger nothing
  marked May Chen PER | tagger Chen PER
  marked Marsh PER | tagger Marsh ORG
  marked Leeds LOC | tagger Leeds ORG
  marked Porto LOC, Lisbon LOC | tagger Porto Lisbon ORG

the same facts in three styles
                         exact TP FP FN    P     R     F1     border  overlap  right tags
report                         24  1  1   0.96  0.96  0.96      25       24   131 of 133
message                        22  3  3   0.88  0.88  0.88      24       23   111 of 114
message, small letters          0  0 25   undefined  0.00  0.00       0        0    73 of 114
broken tags: 2`}</Output>
<Prose>The legal reading is used, and no tag was broken in the four groups. The news-style sentences went almost perfectly. In the messages nothing at all was found, though 80 of 100 words have the “right” tag, namely O.</Prose>
<Prose>The errors in the other two groups are easier to understand one by one. “St James Hospital” became a place. “Jordan”, “Washington” and “Marsh” are people here, and the tagger chose another type. “May” was cut off from May Chen. The Porto Lisbon train turned into an organisation called Porto Lisbon. Two genes were marked as names, although our guide says no. Is that last one an error of the tagger? Only by our guide. It was trained with another one.</Prose>
<Prose>Why did the messages fail? They are casual, and they are written in small letters. To tell the two apart, the last table gives the same facts three times: as a report, as a message with capitals, and as the same message without. The casual style costs little: 24 names found against 22, of 25. Without capitals it is 0 of 25. For this tagger, capitals are what makes a name. If your texts come without them, train on such texts, or on a mixture with some of the capitals removed.</Prose>
<Prose>These counts describe these sentences. They are too few and too hand-picked to give a rate for messages or for science texts. To learn how a tagger does on <em>your</em> text, there is no way around marking some of it: draw texts at random from the real source, mark them by the guide, and score by type.</Prose>
<Prose>Does a tagger simply get worse with the years, as new names appear? Shuheng Liu and Alan Ritter tested more than 20 CoNLL-2003 systems on recent news in 2023. They found no general decline. Where scores did fall, the cause was mostly that the encoder itself had been pretrained on old text. That was news against news. A change of style is another matter, and new <em>types</em> are another again: a tagger that knows four types will never return a medicine as a medicine.</Prose>
<H3>{"No labels at all"}</H3>
<Prose>Could a pretrained model do the sorting if we only describe the classes? This is called <strong>zero-shot</strong> classification. Two simple ways: embed the text and a description of each class, and take the closest one; or add “This news is about [MASK].” to the text and see which class word BERT prefers in the blank. Neither trains anything. But you must choose the words. Here are five choices for each way.</Prose>
<WordingFigure />
<Program file="label_wording.py" />
<Output file="label_wording.py output">{`device: NVIDIA GeForce RTX 2060

closeness             100 checked   3,000 others   answers:    World    Sports  Business  Sci/Tech
  class names                 53%          63.8%                 19%       29%       32%       20%
  plain words                 61%          70.2%                 27%       28%       27%       18%
  a sentence                  59%          71.1%                 25%       30%       34%       11%
  examples                    73%          77.8%                 21%       26%       28%       25%  <- chosen
  one odd word                39%          48.7%                 25%       30%       27%       18%
  best wording minus worst: 29.1 [27.0, 31.2] points

blank                 100 checked   3,000 others   answers:    World    Sports  Business  Sci/Tech
  class names                 44%          45.4%                  1%       14%       74%       10%
  topic words                 54%          59.2%                 28%       12%       53%        7%  <- chosen
  narrow words                54%          61.2%                 19%       18%       58%        5%
  other words                 52%          66.6%                 46%       28%       16%       10%
  odd words                   54%          54.7%                 18%       15%       40%       27%
  best wording minus worst: 21.2 [18.6, 23.8] points`}</Output>
<Prose>No label was used for training, and the best descriptions sort 77.8% of the texts correctly. The worst ones, just as reasonable to look at, reach 48.7%. With the blank it is 66.6% against 45.4%. So the wording moves the result by 20 to 30 points, far more than any change of method in section 2 did. (Best and worst were picked by looking at the same 3,000 texts, which makes the gap look a little larger than it is.)</Prose>
<Prose>Can a few checked texts find the good wording? For the descriptions, 100 labelled texts picked the best one. For the blank, three wordings tied at 54 of 100, the first of them was taken, and it is not the best. Look at the last columns too: with the class names in the blank, BERT answers “business” for 74% of the texts, although each class makes up a quarter. A count of the answers shows such a slant even before you have a single label.</Prose>
<Prose>Do not read this as a contest between the two ways. The wordings differ, the models differ, and there are only five of each. And compare with section 8, on the same 3,000 texts: with 200 labelled texts an encoder reached 85% and more, but the best simple method only 74%, while the best description here reached 78% and used 100 labelled texts just to pick the wording.</Prose>
<H3>{"A language model as labeller"}</H3>
<Prose>The strongest version of the same idea is to give a large language model the guide and the text, and to ask for the names. (No language model was tested as a tagger for this lesson.) How good is that, as of December 2026? A preprint from November 2026, NER-D, tried one commercial and three open models on German texts from nine fields. Without any training examples, the average exact-match F1 was between 0.43 and 0.51. A looser rule, which accepts strings that are at least 90% alike, gave 0.61 to 0.66. After fine-tuning on labelled examples, the open models reached 0.73 to 0.75 by the exact rule. The authors read the gap between the two rules as a matter of conventions, such as whether an article belongs to the name. That is the guide of section 9 again, and the reason why the rule must be named with the score. Another preprint, in its version of October 2026, compared fine-tuned open language models with encoder taggers and found them competitive.</Prose>
<Prose>Such labels are cheap, and they can be wrong in a regular way, which is worse than random errors. Labels made by a model are called <strong>silver</strong> labels, to keep them apart from gold. Check them:</Prose>
<CheckLoopFigure />
<ul><li><strong>Check the form.</strong> Ask for the exact words, find them in the text and compute the positions yourself. Reject a name that is not in the text. If it occurs twice, you need to know which one is meant. <a href={topic('structured-output-constrained-decoding-outlines-xgrammar')}>Constrained decoding</a> can force valid output, but valid is not the same as right.</li>
<li><strong>Check a random sample.</strong> People label it without seeing the model’s answer. Report counts for each class, since a rare class can fail while the total looks fine. You may draw some texts more often than others, if you weight them afterwards. A text drawn with chance 1 in 10 stands for 10 texts, one drawn with chance 1 in 2 stands for 2. So 3 errors among the first kind and 4 among the second stand for about 30 + 8 = 38 errors, and not for 7.</li>
<li><strong>Fix the setup.</strong> Write down model, version and prompt. If you change the prompt because of the sample, judge the change on a fresh sample.</li>
<li><strong>Keep the test set gold.</strong> If the same model labels the training and the test data, a system can score well by copying its errors.</li></ul>
<Prose>Names of people are personal data. Before you send texts to an outside service, check that you may.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"11. Practice"}</H2>
<Prose>Work on paper or with the programs, then open the solution.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Which kind of label? — after section 3"}</H3>
<Prose>A clinic wants four things done with its phone notes: (a) send each note to one of five desks; (b) mark whether a note mentions an allergy, a pregnancy or a fall; (c) list the medicines to be checked against a register; (d) find the length of the appointment, which the phone system stores as a number with each note. Choose document label, several labels, token labels or none of them. For (b), say what an empty answer means.</Prose>
<details><summary>Hint</summary><Prose>Can two answers be right at once? Does the result have to quote words from the note?</Prose></details>
<details><summary>Solution</summary><Prose>(a) One document label with five classes that compete. Add a sixth, “unclear”, if a person can look at such notes. (b) Several labels, one yes-or-no question each. Empty means that none of the three was found, which is a common and valid answer and needs no extra class. Each label gets its own threshold; missing an allergy is probably worse than a false alarm. (c) Token labels, because the program needs the words themselves. (d) None. The number is already there, and reading it from the text could only add errors.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Write the tags — core"}</H3>
<Prose>“Give Rui Halden Steel ’s offer .” has seven tokens. Rui is a person and Halden Steel a company. Write the spans, the BIO tags and the BIOES tags, and read the BIO tags back. Would plain inside/outside tags (IO) have lost a border here?</Prose>
<details><summary>Hint</summary><Prose>In BIOES a name of one word is S, and the last word of a longer name is E. For the last question, look at the types.</Prose></details>
<details><summary>Solution</summary><Prose>Spans: (1, 2, PER) and (2, 4, ORG). They share the number 2, because they touch.</Prose><Prose>BIO: O, B-PER, B-ORG, I-ORG, O, O, O. BIOES: O, S-PER, B-ORG, E-ORG, O, O, O. Reading back: a name starts at each B, and ends where the next tag does not continue it, so 1 to 2 and 2 to 4.</Prose><Prose>IO gives O, I-PER, I-ORG, I-ORG, O, O, O. Nothing is lost, since the type changes at the border. IO fails only when two names of the same type touch.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Score by hand — core"}</H3>
<Prose>In a text of ten words, the gold spans are (1, 3, PER), (4, 5, LOC) and (6, 9, ORG). A system predicts (1, 3, PER), (4, 5, ORG), (7, 9, ORG) and (9, 10, LOC). Compute precision, recall and F1 with the exact rule, the F1 of each type and macro F1. Then compute precision and recall by border only and by partial boundary match. What would you tell the person who wants to use the system?</Prose>
<details><summary>Hint</summary><Prose>Go through the predictions one by one and look for a partner. No gold span may be used twice.</Prose></details>
<details><summary>Solution</summary><Prose>Exact: only the person matches. TP 1, FP 3, FN 2, so precision is 1/4, recall 1/3 and F1 2/7 = 0.29. By type: PER 1; LOC has one FP and one FN, so 0; ORG has two FP and one FN, so 0. Macro F1 is 1/3 over three types.</Prose><Prose>Border only: (1, 3) and (4, 5) match. TP 2, FP 2, FN 1: precision 0.50, recall 0.67. Partial boundary: two exact borders and one overlap, (6, 9) with (7, 9), make 2.5 points: precision 2.5/4 = 0.625, recall 2.5/3 = 0.83.</Prose><Prose>It finds most of the places where a name stands, but gets the type wrong once, cuts one name and invents one. It can help a person who checks every name. It should not fill a register by itself.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A tagger with 0.97 — core"}</H3>
<Prose>A colleague reports “0.97” for a tagger that finds product names. The test texts have 5,000 words, and 200 of them belong to product names. Which score is this probably? What would a program get that finds nothing? List what you ask for.</Prose>
<details><summary>Hint</summary><Prose>How many of the 5,000 words are O?</Prose></details>
<details><summary>Solution</summary><Prose>Probably the share of words with the right tag. A program that finds nothing gets 4,800 of 5,000 right, 0.96. So 0.97 may mean almost nothing: 150 wrong tags, when there are only 200 words to find.</Prose><Prose>Ask for exact-match precision, recall and F1 on spans with the counts; the way broken tags were read; where the test texts came from and whether near-copies of them were in the training texts; and an interval, since 200 words may be only about 100 names. Then ask to see twenty errors.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Two papers — core"}</H3>
<Prose>Two papers score name taggers on “the standard news test set”. Your team wants to adopt B, because 88.6 is more than 88.1.</Prose>
<Table caption="What the two papers say in their appendix" headings={['Setting', 'Paper A', 'Paper B']} rows={[
  ['F1', '88.1', '88.6'],
  ['matching', 'exact, micro, four types', 'exact, micro, four types'],
  ['test labels', 'first release', 'corrected release'],
  ['broken tags', 'begin repair', 'discard repair'],
  ['trained on', 'training part', 'training and validation part'],
]} />
<Prose>Which of these rows spoil the comparison? For each, say whether it favours A or B, if that can be known. You can get the tag output of both systems on the test texts. What can you mend with it, and what would have to be trained again?</Prose>
<details><summary>Hint</summary><Prose>Take one row at a time. Would the same tagger get another number if only this row changed? Does the change act on the scoring or on the tagger?</Prose></details>
<details><summary>Solution</summary><Prose>Matching is the same and does no harm. The other three rows spoil the comparison.</Prose><Prose>Broken tags: discard repair gave 0.6 points more on average in the study named in section 6. So this probably favours B, by about as much as the whole lead. It is an average, and a single system can differ. Test labels: these are two answer keys. Corrected labels can reward a system for names that the first release had missed, and cost it points where it had learned the old mistakes. Without scoring, the direction is unknown. Training data: more labelled texts usually help, so this probably favours B. That gain belongs to the data and not to the tagger. Also ask how B chose its settings once the validation part was used up.</Prose><Prose>The first two act on the scoring only. Take both outputs and score them with one program, on the same labels and with the same repair. Training data acts on the tagger: B has to be trained again on the training part alone, or A on both parts. Then use several training runs for each, and an interval on the difference that draws whole documents. Half a point may still be chance.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. An interval for the difference — main task"}</H3>
<Prose>This program makes gold spans for 60 notes and the output of two systems. Finish it with <Id>{"spans.py"}</Id>: compute the F1 of both systems, and a 95% interval for B minus A. It passes if both systems are always scored on the same drawn notes, if counts are added up before dividing, and if the note is the unit that is drawn. What do you report?</Prose>
<CodeBlock language="python" filename="compare_systems.py">{`import random

from spans import count, rates

rng = random.Random(4)
types = ("PER", "ORG")


def noisy(gold, miss, shift):
    """Drop some spans and cut the last token off others."""
    return [(a, b - (rng.random() < shift and b - a > 1), k) for a, b, k in gold if rng.random() > miss]


notes = []
for _ in range(60):
    gold = [(5 * i, 5 * i + rng.choice((1, 2, 3)), rng.choice(types)) for i in range(rng.choice((0, 1, 2, 6)))]
    notes.append((gold, noisy(gold, 0.20, 0.10), noisy(gold, 0.12, 0.15)))`}</CodeBlock>
<details><summary>Hint</summary><Prose>Store the three counts of each note for both systems once. Then draw 60 note numbers with replacement, add up the counts of those notes, and repeat 2,000 times.</Prose></details>
<details><summary>Solution</summary><CodeBlock language="python" filename="compare_systems.py, continued">{`parts = [(count(g, a), count(g, b)) for g, a, b in notes]


def f1(chosen, system):
    return rates(*(sum(parts[i][system][k] for i in chosen) for k in range(3)))[2]


everything = range(len(notes))
gaps = []
for _ in range(2000):
    drawn = [rng.randrange(len(notes)) for _ in everything]        # the same notes for both systems
    gaps.append(f1(drawn, 1) - f1(drawn, 0))
gaps.sort()
print(f"A {f1(everything, 0):.3f}  B {f1(everything, 1):.3f}  B minus A {f1(everything, 1) - f1(everything, 0):+.3f}"
      f"  95% interval [{gaps[50]:+.3f}, {gaps[1949]:+.3f}]")`}</CodeBlock>
<Output file="compare_systems.py output">{`A 0.847  B 0.851  B minus A +0.004  95% interval [-0.076, +0.094]`}</Output>
<Prose>The interval includes 0, so report that no difference was found on these 60 notes, and give the interval. It is wide: a difference of several points in either direction would be compatible with it. Names in one note are not independent of each other, which is why whole notes are drawn and not single names. The errors of the two systems are also of different kinds. A misses more, B cuts more, and F1 hides that. More in <a href={topic('hypothesis-testing-confidence-intervals')}>Hypothesis Testing & Confidence Intervals</a>.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Medicines and doses — after sections 8 and 9"}</H3>
<Prose>A hospital has 300 labelled notes from two wards, written about 90 patients. It wants the medicines and doses from all its notes. Plan the guide, the split, the baseline, the training, the score, and the check before a third ward uses it.</Prose>
<details><summary>Hint</summary><Prose>Which notes resemble each other so much that they must stay on the same side of the split? What is the simplest system that finds names from a known list?</Prose></details>
<details><summary>Solution</summary><Prose>Guide: does “aspirin 100 mg” hold one span or two, does the unit belong to the dose, what about brand names, misspellings and medicines that were stopped? Two people label 30 notes and compute span F1 for each type first.</Prose><Prose>Split by patient, since notes about the same person repeat the same medicines. With 90 patients, use cross-validation by patient and keep a final test group aside. Baseline: a list of medicine names plus a pattern for number and unit. It may be hard to beat for doses. Then train a token head on an encoder, frozen and fine-tuned. Give the simple side more than one try as well, and choose all settings on the same validation patients.</Prose><Prose>Score with exact match by type, because half a dose is a wrong dose, and read every wrong dose. Pairing a medicine with its dose is a further task, relation extraction. Third ward: mark a random sample of its notes and score again before use. A person confirms anything that leads to treatment, and patient notes stay on systems allowed to hold them.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Ten thousand silver labels — after section 10"}</H3>
<Prose>A language model has sorted 10,000 notes into five classes. You can have 200 of them labelled by people. Design the check. The model gave the class “safety issue” to 2% of the notes. In a random sample, how many of these do you expect, and what do you know if all of them turn out right? How would you learn how many safety issues the model missed?</Prose>
<details><summary>Hint</summary><Prose>If every one of <M>{"n"}</M> checks is right, a true rate <M>{"q"}</M> would still produce that with probability <M>{"q^n"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>Draw 200 at random, have them labelled without showing the model’s answer, and count class by class. About 4 of the 200 will carry the label “safety issue”. If all 4 are right, a true rate of 0.40 would still do that with probability <M>{"0.4^4=0.026"}</M>. So the check hardly tells you anything about this class.</Prose><Prose>For precision, draw extra notes from those the model called a safety issue: 50 of the 200, say. For missed ones you must look among the other 98%, where they are rare. A purely random sample will contain few. Draw more heavily where a cheap signal, such as certain words, suggests one, note the chance with which each one was drawn, and weight: a note drawn with chance 1 in 50 stands for 50 notes. If a missed safety issue is serious, 200 labels are not enough, and the honest answer is to ask for more.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://web.stanford.edu/~jurafsky/slp3/">Jurafsky and Martin, Speech and Language Processing</a>, free online. Logistic regression for text is chapter 4 and sequence labelling chapter 18 in the draft of August 2026. The standard textbook treatment, with parts of speech, hidden Markov models and CRFs in one place. Read it after section 6.</li>
<li><a href="https://aclanthology.org/2021.eval4nlp-1.5/">Palen-Michel, Holley and Lignos (2021), SeqScore</a>. How one output gets different scores, with examples. It goes with sections 5 and 6.</li>
<li><a href="https://huggingface.co/docs/transformers/en/tasks/token_classification">Hugging Face, Token classification</a>. The library route: loading a dataset with marked names, aligning the pieces and training. Follow it after section 8.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://aclanthology.org/W03-0419/">Tjong Kim Sang and De Meulder (2003), Introduction to the CoNLL-2003 Shared Task</a>: four types, exact match, resampling of sentences.</li>
<li><a href="https://aclanthology.org/E99-1023/">Tjong Kim Sang and Veenstra (1999), Representing Text Chunks</a>: IOB1, IOB2 and their relatives.</li>
<li><a href="https://aclanthology.org/W09-1119/">Ratinov and Roth (2009), Design Challenges and Misconceptions in Named Entity Recognition</a>, table 2, and <a href="https://aclanthology.org/N16-1030/">Lample and colleagues (2016), Neural Architectures for Named Entity Recognition</a>: does a richer tag scheme help?</li>
<li><a href="https://aclanthology.org/2020.findings-emnlp.166/">Lester and colleagues (2020), Constrained Decoding for Computationally Efficient Named Entity Recognition Taggers</a>, table 1.</li>
<li><a href="https://aclanthology.org/S13-2056/">Segura-Bedmar, Martínez and Herrero-Zazo (2013), SemEval-2013 Task 9</a>: strict, exact, partial and type matching. <a href="https://aclanthology.org/M93-1007/">Chinchor and Sundheim (1993), MUC-5 Evaluation Metrics</a>, table 5: half credit.</li>
<li><a href="https://github.com/chakki-works/seqeval">seqeval</a>: its default and its strict mode.</li>
<li><a href="https://aclanthology.org/N19-1423/">Devlin and colleagues (2019), BERT</a>, section 5.3: the first piece carries the label; features against fine-tuning.</li>
<li><a href="https://aclanthology.org/2023.acl-short.160/">Lin and colleagues (2023), Linear Classifier: An Often-Forgotten Baseline for Text Classification</a>, and <a href="https://aclanthology.org/P12-2018/">Wang and Manning (2012), Baselines and Bigrams</a>.</li>
<li><a href="https://arxiv.org/abs/2310.16225">Rücker and Akbik (2023), CleanCoNLL</a>, and <a href="https://aclanthology.org/2020.conll-1.16/">Reiss and colleagues (2020), Identifying Incorrect Labels in the CoNLL-2003 Corpus</a>.</li>
<li><a href="https://aclanthology.org/2023.acl-long.459/">Liu and Ritter (2023), Do CoNLL-2003 Named Entity Taggers Still Work Well in 2023?</a></li>
<li><a href="https://aclanthology.org/D19-1404/">Yin, Hay and Roth (2019), Benchmarking Zero-shot Text Classification</a>.</li>
<li><a href="https://arxiv.org/abs/2611.18257">Brinner and colleagues (2026), NER-D: A Cross-domain Benchmark for German NER</a>, preprint, version 1, tables 2 and 3. <a href="https://arxiv.org/abs/2601.17898">Zhan and colleagues (2026)</a>, preprint, version 3: fine-tuned language models as taggers.</li>
<li><a href="https://huggingface.co/dslim/bert-base-NER">dslim/bert-base-NER</a>, model card, read on 23 December 2026. <a href="https://huggingface.co/docs/transformers/en/main_classes/pipelines">Transformers, pipelines</a>, version 5.27: the ways to merge pieces.</li>
<li>Files that the programs above import: <a href={files + 'sentences.py'}>sentences.py</a>, <a href={files + 'simple_rules.py'}>simple_rules.py</a>, <a href={files + 'tagger.py'}>tagger.py</a> and <a href={files + 'news.py'}>news.py</a>. The <a href={files + 'README.md'}>read-me file</a> says what each program needs.</li>
<li>Data: <a href="https://huggingface.co/datasets/fancyzhx/ag_news">AG News</a>; <a href="https://universaldependencies.org/treebanks/en_ewt/index.html">Universal Dependencies English EWT</a>; <a href={files + 'data-provenance.md'}>about the data and the sentences written for this lesson</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now decide between one label for a text, several, and labels on words; build a baseline before a network, and give it as fair a chance as the network; set a threshold from a cost; turn spans into tags and back; read tags that do not fit together, and say how you did it; count exact matches by hand and name any softer rule; put a document head and a token head on one encoder; and check labels, whether they come from people or from a model.</Prose>
<Prose>Related lessons: <a href={topic('conditional-random-fields-crf')}>Conditional Random Fields</a> learns how tags follow each other. <a href={topic('data-annotation-labeling')}>Data Annotation & Labeling</a> goes further into guides and agreement. <a href={topic('active-learning')}>Active Learning</a> picks the texts most worth labelling. <a href={topic('syntactic-parsing-coreference-resolution')}>Syntactic Parsing & Coreference</a> finds how words depend on each other and which mentions mean the same thing. <a href={topic('nlp-libraries')}>NLP Libraries</a> shows spans and pipelines in ready-made tools.</Prose>
<Prose>Lessons that build on these spans and scores: <a href={topic('entity-linking-coreference-resolution-pipelines')}>Entity Linking & Coreference Resolution Pipelines</a> decides which Maya Chen is meant; <a href={topic('relation-extraction-open-information-extraction')}>Relation Extraction & Open Information Extraction</a> finds who left which company for which; <a href={topic('information-extraction-knowledge-graphs')}>Information Extraction & Knowledge Graphs</a> collects such facts; <a href={topic('structured-prediction-document-ai-layoutlm-donut')}>Structured Prediction & Document AI</a> does the same on scanned pages; <a href={topic('contextual-embeddings-elmo-bert-variants')}>Contextual Embeddings</a> looks inside the encoder.</Prose>
</section>
</div> };
