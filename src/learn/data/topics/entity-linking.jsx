import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { BcubedFigure, CeafFigure, CutFigure, GroupFigure, ListFigure, MucFigure, RepairFigure, StoryFigure, WeightFigure, WindowFigure, WrongGroupFigure } from '../../components/lesson-labs/entity-linking-reading-flow/ElFigures.jsx';
import { ListLab, MoveLab, RepairLab } from '../../components/lesson-labs/entity-linking-reading-flow/ElLabs.jsx';
import { Table } from '../../components/lesson-labs/entity-linking-reading-flow/ElShared.jsx';
import { dev } from '../entity-linking-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/entity-linking/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
/* A branch of several blocks. It has a heading, says where the short route goes on, and has a visible end. */
const Branch = ({ title, next, children }) => <section className="elnk-branch" aria-label={`Deeper branch: ${title}`}><p className="elnk-branch-head"><strong>Deeper branch: {title}.</strong> On a first pass, go on after the line that closes this branch, at “{next}”.</p>{children}<p className="elnk-branch-end">End of the deeper branch.</p></section>;
const scoreHeads = ['MUC', 'B-cubed', 'CEAF-m', 'CEAF-e'].map(s => s.replace('-', '\u2011'));
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-four-names-three-answers", "1. Four names, three answers"], ["2-make-a-short-list", "2. Make a short list"], ["3-choose-one-entry", "3. Choose one entry"], ["4-when-nothing-fits", "4. When nothing fits"], ["5-let-the-document-help", "5. Let the document help"], ["6-score-a-grouping-three-ways", "6. Score a grouping three ways"], ["7-put-the-right-answers-in", "7. Put the right answers in"], ["8-systems-in-use", "8. Systems in use"], ["9-practice", "9. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Entity Linking & Coreference Resolution Pipelines', readTime: '~60 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="elnk-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Names as spans of text, with precision, recall and F1, as in Text Classification, NER & Sequence Labeling; mentions and clusters, as in Syntactic Parsing & Coreference Resolution; word vectors and their cosine, as in Word Embeddings.">Decide which record a name in a text belongs to, notice when no record fits, group the names of one person, and find out which step of such a chain causes its mistakes.</LessonIntro>

<Prose opening="exploration">In each lab, change one control at a time and read the line of text below the controls.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 7 and skip the part marked “Deeper branch” in section 5. Section 8 is about published systems and can wait.</Prose>

<Prose>An archive keeps one record for each person, firm and place of a county. A new report arrives: “Orla Tasker brought the Linnet in on Friday. She was tired. Tasker left at noon. The captain had booked the hull into Tasker & Daughters. The yard was full, but it made room. Ned Tasker, a pupil, painted the rail.” Four names in it contain the word Tasker. Which records should the report be filed under?</Prose>

<H2>{"1. Four names, three answers"}</H2>
<StoryFigure />
<Prose>“Orla Tasker” is easy, because one record has that title. “Tasker & Daughters” is a firm with a record of its own. “Tasker” alone fits four records, and only the story around it tells you that the captain left at noon, not the engineer. And Ned Tasker has no record. The right answer for him is “none”, although his surname is in the archive four times.</Prose>
<Prose>The archive is a <strong>knowledge base</strong>, and each record in it is an <strong>entry</strong>. Connecting a name to its entry is <strong>entity linking</strong>. The answer “no entry fits” is called <strong>NIL</strong>.</Prose>
<Prose>There is a second question in the same text. “She”, “Tasker” and “the captain” all mean Orla Tasker. Finding out which mentions mean the same person or thing is coreference, known from <a href={topic('syntactic-parsing-coreference-resolution', '#7-follow-someone-across-sentences')}>Syntactic Parsing & Coreference Resolution</a>. It gives clusters of mentions, without saying who they are. Linking says who, and needs an archive to do it. Ned shows the difference: every mention of him can be grouped, but none can be linked.</Prose>
<Prose>The two help each other. If you know that “Tasker” is the Orla of two sentences before, you know the entry. And two names with the same entry belong in one cluster.</Prose>
<Prose>A program that does all this works in four steps: find the names, group them, list possible entries, and choose one or none. We start with the last two and take one name at a time. The archive, the reports and their right answers are invented. A language model wrote them for this lesson, so the numbers below describe this small world of 100 entries, not real archives. The same model read the texts a second time to check the answers; no person did. The texts are split by family name: 18 practice texts for choosing settings, and 46 test texts with other families. In section 3 you will see that this first test had a flaw, and a second one follows with 24 new texts. The same ways get very different results in the two, because the names in them are mixed differently.</Prose>
<Prose>Where do the possible entries for “Tasker” come from?</Prose>

<H2>{"2. Make a short list"}</H2>
<ListFigure />
<Prose>Each entry has a title and may have other names under which it is known: a surname, a short form, an old name. A table from every such name to its entries is an <strong>alias table</strong>. Look up “Tasker”, and four entries come back. In a real archive a common name can have hundreds, so we keep only the first <M>{"k"}</M>, the <strong>list length</strong>. The <strong>candidate list</strong> here is ordered by how many earlier reports were linked to each entry.</Prose>
<Prose>One practice text begins: “The bandstand at Tasker has a new roof.” This means Tasker Green, the park. With a list of three the park is not there, and nothing that happens later can bring it back. The best chooser in the world would be wrong. So the first thing to measure is how often the right entry is on the list at all, the <strong>candidate recall at <M>{"k"}</M></strong>:</Prose>
<Equation>{"\\text{recall at } k = \\frac{\\text{right entry on the list}}{\\text{names with an entry}}"}</Equation>
<Prose>It is an upper limit for every step that follows. Names without an entry are left out of it, because there is nothing to find.</Prose>
<Prose>A table fails when the text uses a form that nobody has entered: “Salowby Press” for Sallowby Press. Then we compare spellings. Cut both names into pieces of three letters and divide the number of shared pieces by the number of all different pieces. This is the Jaccard overlap of <a href={topic('text-preprocessing-cleaning-tokenization-normalization-deduplication')}>Text Preprocessing</a>. The program does it only when the table has nothing, and keeps titles that reach 0.3.</Prose>
<Table caption="Listed names of the first test (120) whose right entry is among the first k" headings={['Where the list comes from', 'k = 1', 'k = 2', 'k = 3', 'k = 4']} rows={[['title exactly as in the text', '50', '50', '50', '50'], ['table of names', '64', '80', '96', '109'], ['pieces of titles', '68', '88', '106', '118'], ['table, then pieces', '72', '88', '104', '118']]} />
<Prose>We use the last row with a list of three. It holds the right entry for 104 of the 120 names, or 87%. Each family has four entries, so a list of three must sometimes lose one; that was built in on purpose. Eleven names are written in a form that the table does not know. The table finds none of them, and the pieces bring back eight.</Prose>
<FlowCheck prompt="A list has a candidate recall of 0.80. The chooser behind it is replaced by a perfect one. What share of the names with an entry can now be right?"><Prose>At most 80%. For the other 20% the right entry is not there to be chosen. Only a better list helps them.</Prose></FlowCheck>
<Prose>Three Taskers are on the list. Which one is it?</Prose>

<H2>{"3. Choose one entry"}</H2>
<Prose>There are two kinds of evidence. The first ignores the text: some entries are simply mentioned more often. Orrin Tasker has 64 earlier links and Orla has 9, so “Tasker” will usually be Orrin. This is the entry’s <strong>commonness</strong>. The second is the text: does the report sound like the description of the entry? This is a <strong>context score</strong>.</Prose>
<Prose>The scales differ, so each kind is first shifted and stretched to have mean 0 and spread 1 on the practice texts. Then they are added, with a <strong>weight</strong> <M>{"w"}</M> that says how much commonness counts:</Prose>
<Equation>{"\\text{score} = \\text{context} + w \\cdot \\text{commonness}"}</Equation>
<Prose>Say the context scores for one name are −0.4 for Orrin, 0.1 for the firm and 1.6 for Orla, and the commonness scores are 1.2, 0 and −0.6. (These numbers are made up for the drawing.)</Prose>
<WeightFigure />
<Prose>At weight 0 only the text counts, and Orla leads. At 0.5 she gets 1.6 − 0.3 = 1.3 and still leads. At weight 2 Orrin gets −0.4 + 2.4 = 2.0 and wins, whatever the text says. The lead changes where −0.4 + 1.2<M>{"w"}</M> = 1.6 − 0.6<M>{"w"}</M>, at <M>{"w"}</M> = 1.11. A large weight is safe for famous entries and wrong for rare ones. That is why it has to be chosen on examples.</Prose>
<H3>{"Three ways to compare a text with an entry"}</H3>
<Prose>Every way reads the same two texts. One is the entry: “Orla Tasker. Captain of the passenger ferry Linnet …”. The other is the name, a full stop, and then the sentence or the whole report: “Tasker. Tasker left at noon.” The name in front matters. Without it, two names in the same sentence would ask the same question and get the same answer.</Prose>
<ul>
<li><strong>Shared words.</strong> Count the words that both texts contain, rare words more than common ones. It costs almost nothing, and fails when the text says “boats” and the entry says “ferry”.</li>
<li><strong>Two vectors.</strong> A network turns each text into one vector, and the score is the cosine between them. The vectors of all entries can be computed in advance. We use a small published model, all-MiniLM-L6-v2.</li>
<li><strong>Read together.</strong> A network reads both texts at once and gives a score, a <strong>cross-encoder</strong>. It can compare word with word, but must run again for each pair. We use ms-marco-MiniLM-L-6-v2. It was trained to match short web questions with passages. A name with its sentence is not such a question, so a weak result here is about this use, not about the method.</li>
</ul>
<Prose>The last two are the two kinds of model from <a href={topic('sentence-transformers-dense-retrieval-e5-gte-bge', '#1-a-question-and-thousands-of-passages')}>Sentence Transformers & Dense Retrieval</a>. There they match questions with passages; here they match a name with an entry.</Prose>
<Prose>For each way, the practice texts decide between sentence and whole report, and between the weights 0, 0.25, 0.5, 1 and 2. That is ten settings for each. The fourth way, commonness alone, has nothing to set but the cut-off of the next section. The fifth is no reader at all: <strong>look the name up in the table and take the commonest entry; if the table has nothing, say “no entry”</strong>. We call it the look-up rule. It shows what the table alone can do. We added it after the first scoring.</Prose>
<H3>{"The first test"}</H3>
<Table caption="First test: right answers, each name alone, by kind of name" headings={['Kind of name', 'Names', 'Look-up rule', 'Commonest', 'Shared words', 'Two vectors', 'Read together']} rows={[['title of the entry', '44', '44', '44', '41', '44', '44'], ['short; shares a word with the right entry', '8', '6', '6', '3', '8', '8'], ['short; same idea in other words', '14', '7', '7', '1', '10', '8'], ['short; another entry in the text gives the clue', '16', '0', '0', '15', '9', '5'], ['short; shares a word with a wrong entry', '13', '0', '0', '0', '2', '2'], ['short; no clue nearby, full name earlier', '14', '7', '7', '9', '2', '4'], ['form that the table lacks', '11', '0', '7', '7', '8', '7'], ['no entry, but a namesake has one', '20', '20', '0', '8', '11', '16'], ['no entry, no namesake', '53', '53', '52', '52', '53', '53'], ['all', '193', '137', '123', '136', '147', '147']]} />
<Prose>Read the rows before the last line. Almost half of the names are full titles or people nobody has heard of, and there every way does well. The other rows differ a lot.</Prose>
<Prose>Now look at the rule that reads nothing. It gets 137 of 193, one more than shared words and only ten fewer than the two networks. How can that be? In these texts, nobody without an entry is ever called by a name that stands in the table. So “not in the table” already meant “no entry”, for all 73 of them. That is a flaw of the test. In real reports, a <strong>stranger</strong>, somebody without an entry, can be called just “Tasker”.</Prose>
<H3>{"A second test"}</H3>
<Prose>So there is a second test, made after the first had been scored: 24 new texts with 104 names. They are about the same 18 families as the first test, with the same entries. But here 30 people without an entry bear a name of the archive. Some are called by a surname alone. Others have the full name of an entry: “Maud Arkwell is four and has lost her rabbit”, while the Maud Arkwell of the archive is a botanist. Nine more practice texts have such cases, too, and every way chose its settings again on all 27. All this was fixed before the 24 texts were written.</Prose>
<Prose>The author of this lesson wrote only the instructions, with the number of names of each kind. A separate run of the language model wrote the texts and the right answers, without being told how any method works. A third run then linked all names without seeing the answers, and agreed on all 104. But author, writer and reader are the same kind of model, so they may share the same blind spots.</Prose>
<Table caption="Right answers in both tests, each name alone. Every reader was given the sentence and the whole report" headings={['Way', 'It reads', 'First test, of 193', 'Second test, of 104']} rows={[['always “no entry”', 'nothing', '73', '45'], ['look-up rule', 'nothing', '137', '38'], ['shared words', 'the sentence', '126', '50'], ['shared words', 'the report', '136', '53'], ['two vectors', 'the sentence', '147', '57'], ['two vectors', 'the report', '142', '46'], ['read together', 'the sentence', '147', '64'], ['read together', 'the report', '148', '41']]} />
<Prose>In each column, the settings come from the practice texts of that test. (Always “no entry” was counted after both tests. In the first column, the look-up rule and the rows with the other choice of sentence or report were also counted after the test.)</Prose>
<Prose>Look at the first two rows. The look-up rule has 38 of 104 here, fewer than a program that answers “no entry” to every name. This is no discovery about texts. The instructions asked for 30 strangers with a listed name and 12 forms that the table lacks. And short names were to be spread evenly over the entries, so 24 of them do not mean the commonest one. The look-up rule must miss all of these: 104 − 30 − 12 − 24 = 38. That was settled before a single text was written. <strong>The mixture of a test decides what a simple rule can score.</strong> The first mixture was kind to this rule, the second is hard on it, and a real archive may lie anywhere between.</Prose>
<Prose>The most right answers go to reading together with the sentence, 64. It was also the best way on the practice texts, so this was the comparison planned in advance: 26 names more than the look-up rule, or 25.0 points.</Prose>
<Prose>Would that hold with other texts written to the same instructions? Draw 24 of our texts again and again, some twice and some not at all. In 95% of the draws the lead lies between 16.5 and 33.7 points. But two texts about one family name share the same four entries, so they are not quite two separate trials. We therefore also draw whole families: 16.8 to 34.4. It was decided before the test that the wider of the two intervals counts. Both are far above 0. So in this mixture, reading together beats the look-up rule. How large the lead is depends on the mixture, too.</Prose>
<Prose>The first test could not show that. There the lead over the look-up rule is 10 names, and the wider interval, −0.5 to 11.2 points, includes 0. The comparison planned for the first test was reading together (sentence) against shared words (report). It gave 11 names more, with −1.6 to 13.2 by texts and 0.5 to 11.7 by families. The two intervals disagree, and the wider one includes 0. So reading together was ahead there, but that test cannot settle it. This does not show that the two are equal.</Prose>
<H3>{"Give both methods the same text"}</H3>
<Prose>That last comparison has another fault: one side read a whole report and the other a sentence. Compare the rows of the table with the same text. On the sentence, reading together beats shared words in both tests, by 21 names in the first and by 14 in the second (4.9 to 22.4 points). On the report, the two tests contradict each other: it leads by 12 names in the first, and is 12 behind in the second (4.8 to 18.4 points).</Prose>
<Prose>Why not always read the whole report? Because it gives with one hand and takes with the other. In the first test, 16 names had their clue in another name, mostly in a different sentence. Reading together found 5 of them with the sentence and all 16 with the report. But of the 20 strangers whose surname is in the archive, it refused 16 with the sentence and none with the report. In the second test it is the same: with the report it refused none of the 30 strangers with a listed name, and with the sentence 15. There, the best cut-off on the practice texts for the report had been no cut-off at all.</Prose>
<Prose>The sentence has its own price. In the second test, 18 names have their clue in another sentence. Reading together with the sentence gets 2 of them. With the report it gets 5, and no way gets more than 6. (In the first test, too, the words that point to a wrong entry mostly stand in another sentence, so a way that reads one sentence was never tempted by them.)</Prose>
<Prose>One more check of the second test. Many of its strangers are small children or very old people. If the look-up rule also says “no entry” whenever the sentence has a word such as “baby” or “aged”, it gets 49 instead of 38. Without the 17 strangers whose sentence has such a word, reading together has 56 of 87 and the look-up rule 34. So against the plain look-up rule, the lead does not hang on this hint.</Prose>
<Prose>But the rule can be made stronger without any network. After the test we also let it take the title with the most similar spelling when the table has nothing. With the words for age it then gets 53 (<a href={files + 'simple_rules.py'}><Id>simple_rules.py</Id></a>). Reading together is ahead of this by 11 names, and the wider interval is −0.8 to 21.9 points. It includes 0, so this test does not settle whether the network beats a few good simple rules. Against always “no entry” its lead is 19 names, 7.1 to 28.8 points.</Prose>
<Prose>In your own work, begin with such rules: always “no entry”, the look-up rule, and whatever hint your texts give away. They cost nothing, and a network has to beat the best of them, not the weakest. Take the names for the test as they come in, so that their mixture is that of your work. Then give every method the same text, and count apart what it finds and whom it refuses.</Prose>
<Prose>The program for this step reads the archive with <a href={files + 'archive.py'}><Id>archive.py</Id></a>. In all programs the practice texts are called <Id>dev</Id>.</Prose>
<Program file="linking.py" />

<H2>{"4. When nothing fits"}</H2>
<Prose>A list always has a best entry, even for Ned. So a second question is needed: is the best good enough? Link only <strong>if the best score is above a cut-off</strong>, and answer “no entry” otherwise. Here are the best scores of the 70 names in the first 18 practice texts, from the model that reads both texts together.</Prose>
<CutFigure cut={dev.cut} rows={dev.names.map(n => ({ group: n.answer ? 0 : n.kind === 'S' ? 1 : 2, best: n.scores.length ? Math.max(...n.scores.slice(0, dev.k).map(s => s[1])) : null }))} />
<Prose>Each short line is one name. The names in the first row have an entry; everything to the left of the cut-off is lost there. Those in the second row have none, although someone with the same surname does; there everything to the right is a wrong link. Move the cut-off, and you exchange one mistake for the other. This is the same decision as in <a href={topic('question-answering-reading-comprehension')}>Question Answering & Reading Comprehension</a>, where a system may say that a text holds no answer.</Prose>
<Prose>The third row is different. “Gus Pellow” resembles nothing in the archive, so his list is empty, and the answer is “no entry” wherever the cut-off stands. So there are <strong>two causes of NIL</strong>: nobody similar is listed, or someone similar is, but it is another person. The cut-off decides only the second. A test full of names of the first cause makes any cut-off look good.</Prose>
<Prose>Therefore count NIL on its own, and put the look-up rule beside it. In the first test, reading together said “no entry” 88 times. It was right 69 times, a precision of 78%. There are 73 names without an entry, so its recall is 69/73 = 95%. That sounds good. But the look-up rule said it 84 times and was right 73 times: 87% and 100%.</Prose>
<Prose>Why, then, did the first test need a cut-off at all? Because of the spelling step. The table has nothing for “Ned Tasker”, but the pieces of titles offer Orla, and somebody has to turn her down. We tried the lists without that step, after the test. Every way got more names right (reading together 155 with the sentence and 162 with the report), and the best cut-off on the practice texts was no cut-off. The price was all 11 names in a form that the table lacks.</Prose>
<Prose>In the second test, the table does not help with 30 strangers. Their names stand in it, and only the text can tell:</Prose>
<Table caption="Second test: right answers, each name alone, by kind of name" headings={['Kind of name', 'Names', 'Look-up rule', 'Shared words, report', 'Two vectors, sentence', 'Read together, sentence', 'Read together, report']} rows={[['title of the entry', '15', '15', '15', '15', '15', '15'], ['short; clue in the same sentence', '14', '4', '10', '10', '11', '6'], ['short; clue in another sentence', '18', '4', '4', '1', '2', '5'], ['form that the table lacks', '12', '0', '0', '10', '9', '0'], ['stranger with a listed short name; clue in the same sentence', '12', '0', '7', '4', '6', '0'], ['the same; clue in another sentence', '9', '0', '2', '2', '7', '0'], ['stranger with the full name of an entry', '9', '0', '0', '3', '2', '0'], ['stranger with a listed surname and a new first name', '7', '7', '7', '4', '4', '7'], ['nobody similar', '8', '8', '8', '8', '8', '8'], ['all', '104', '38', '53', '57', '64', '41']]} />
<Prose>Reading together with the sentence said “no entry” 40 times and was right 27 times, a precision of 68%. There are 45 names without an entry, so the recall is 27/45 = 60%. Both are well below the first test, whose strangers were easier. Of the 30 strangers with a listed name it refused half. The same cut-off also refused 13 names that do have an entry; for 8 of them the clue stood in another sentence. Of the nine strangers with the full name of an entry, no way refused more than three. So the refusals of the first test were mostly easy ones, and none of the ways tried here knows well when to refuse. (A 0 beside the forms that the table lacks has a plain reason. On the practice texts, that way did best with lists from the table alone.)</Prose>
<Prose><strong>What do a longer list and a stricter cut-off change?</strong> Start with “roof” and make the list one longer. Then try the same on the other names, and watch the count for all 70. The scores are those of the drawing above.</Prose>
<ListLab />
<Prose>With four entries on the list, Tasker Green is found. With a cut-off of 0.20, Ned Tasker is taken for the engineer. For “noon”, two Taskers have almost the same score: the sentence says too little.</Prose>
<Program file="choose_entry.py" />
<Output file="choose_entry.py test, output">{`commonest entry: sentence, weight 0, cut-off -inf
shared words: document, weight 0, cut-off 0.37
MiniLM encoder: sentence, weight 0.25, cut-off 0.07
cross-encoder: sentence, weight 0.25, cut-off 0.24

test: 193 names; full 44 W 8 P 14 N 16 X 13 C 14 U 11 S 20 O 53
right entry among the first 1, 2, 3, 4, 8 (listed names; in brackets the forms that the table lacks)
   exact title          50 (0)   50 (0)   50 (0)   50 (0)   50 (0)
   table                64 (0)   80 (0)   96 (0)  109 (0)  109 (0)
   pieces of titles     68 (8)   88 (8)  106 (8)  118 (9)  118 (9)
   table, then pieces   72 (8)   88 (8)  104 (8)  118 (9)  118 (9)

commonest entry   right 123 of 193 | on the list  71 of 104 | none: said 54, right 52 of 73
                  full 44 W 6 P 7 N 0 X 0 C 7 U 7 S 0 O 52
shared words      right 136 of 193 | on the list  76 of 104 | none: said 92, right 60 of 73
                  full 41 W 3 P 1 N 15 X 0 C 9 U 7 S 8 O 52
MiniLM encoder    right 147 of 193 | on the list  83 of 104 | none: said 77, right 64 of 73
                  full 44 W 8 P 10 N 9 X 2 C 2 U 8 S 11 O 53
cross-encoder     right 147 of 193 | on the list  78 of 104 | none: said 88, right 69 of 73
                  full 44 W 8 P 8 N 5 X 2 C 4 U 7 S 16 O 53

cross-encoder minus shared words: 11 names, 5.7 points; better in 19 documents, worse in 11, level in 16
   95% interval over documents: -1.6 to 13.2
   95% interval over families: 0.5 to 11.7`}</Output>
<Prose>This is the first test. The letters stand for its kinds of names, in the order of the table in section 3: full, W, P, N, X, C, U, S and O. The program for the second test runs every way on the sentence and on the report:</Prose>
<Program file="compare_ways.py" />
<Output file="compare_ways.py second, output">{`commonest                practice 62; table, weight 0, cut-off -inf
shared words, sentence   practice 71; table, weight 0, cut-off -0.35
shared words, report     practice 77; table, weight 0.25, cut-off -0.64
two vectors, sentence    practice 77; table, then pieces, weight 0.25, cut-off 0.08
two vectors, report      practice 76; table, weight 0.25, cut-off -0.34
read together, sentence  practice 81; table, then pieces, weight 0, cut-off 0.31
read together, report    practice 75; table, weight 0.25, cut-off -inf

                        right  none: said, right   full /15 near /14 far /18 odd /12 other-near /12 other-far /9 other-full /9 new-first /7 new /8
rule, no reading           38          27,   15         15        4       4       0              0            0             0            7      8
commonest                  38          27,   15         15        4       4       0              0            0             0            7      8
shared words, sentence     50          47,   26         15        9       0       0              8            3             0            7      8
shared words, report       53          42,   24         15       10       4       0              7            2             0            7      8
two vectors, sentence      57          32,   21         15       10       1      10              4            2             3            4      8
two vectors, report        46          33,   18         15        7       6       0              1            1             1            7      8
read together, sentence    64          40,   27         15       11       2       9              6            7             2            4      8
read together, report      41          27,   15         15        6       5       0              0            0             0            7      8

comparisons; best way on the practice texts: read together, sentence
   read together, sentence minus rule: +26 names, +25.0 points; 95% texts 16.5 to 33.7 families 16.8 to 34.4; judge (the wider) 16.8 to 34.4
   read together minus shared words, both on the sentence: +14 names, +13.5 points; 95% texts 4.9 to 22.4 families 6.0 to 22.2; judge (the wider) 4.9 to 22.4
   read together minus shared words, both on the report: -12 names, -11.5 points; 95% texts -18.4 to -4.8 families -17.3 to -5.4; judge (the wider) -18.4 to -4.8
   read together, report minus sentence: -23 names, -22.1 points; 95% texts -30.4 to -14.3 families -30.2 to -14.6; judge (the wider) -30.4 to -14.3

grouped first, settings chosen again
                        right  none: said, right   full /15 near /14 far /18 odd /12 other-near /12 other-far /9 other-full /9 new-first /7 new /8
shared words, sentence     65          57,   33         15        9       0       8             11            8             1            5      8
shared words, report       55          44,   26         15       10       4       0              7            4             0            7      8
two vectors, sentence      57          38,   23         15       11       1       7              5            2             4            4      8
two vectors, report        47          30,   17         15        9       6       0              0            2             0            7      8
read together, sentence    63          35,   25         15       11       3       9              6            5             2            4      8
read together, report      45          36,   20         15        5       5       0              1            4             0            7      8
   read together, sentence: grouped minus each name alone: -1 names, -1.0 points; 95% texts -5.0 to 3.0 families -5.0 to 3.3; judge (the wider) -5.0 to 3.3`}</Output>
<Prose>Here near and far say whether the clue stands in the same sentence; “other” marks a stranger with a listed name, odd a form that the table lacks. The last lines, about groups, belong to the next section.</Prose>
<FlowCheck prompt="A linker for letters says “no entry” and is right in 90% of these cases. What do you need to know before you call this good?"><Prose>How often the look-up rule is right when it says “no entry” on the same letters, and how many strangers in them bear a listed name. If there are none, “not in the table” alone may do as well. Ask also how many of all names are strangers, because that is what always “no entry” gets right. You also need the recall: how many of the strangers were refused at all.</Prose></FlowCheck>
<Prose>“Tasker left at noon” cannot be decided from its own sentence. But the captain’s full name was there two sentences before.</Prose>

<H2>{"5. Let the document help"}</H2>
<Prose>“Tasker left at noon.” Nothing in this sentence tells a captain from an engineer. Whoever goes by commonness alone takes Orrin, the engineer. Our chooser gives Orla 0.536 and Orrin 0.528. It is right by 0.008, and that is luck. The evidence stands two sentences earlier, where the same person has a full name. So group the names of a report first, and then link the group.</Prose>
<GroupFigure />
<Prose>The rule for grouping is short. Read from the start. A name joins the nearest earlier name of the same type that contains all its words. Otherwise it starts a new group. So “Tasker” joins “Orla Tasker”. “Ned Tasker” joins nothing, since no earlier name contains “Ned”. The list is then made for the longest name of the group, and the context scores of its names are averaged. All of them get one answer.</Prose>
<Prose>By hand, the group can be extended to the words that are not names. “She” and “the captain” mean Orla as well, so the sentence “She was tired” is now a fact about entry Orla Tasker. The programs of this lesson group names only. Finding out what “she” or “the captain” means needs a coreference model, as in <a href={topic('syntactic-parsing-coreference-resolution', '#8-pairs-ranking-and-spans')}>Syntactic Parsing & Coreference Resolution</a>.</Prose>
<Prose>Now change the order of the report: “Orla Tasker brought the Linnet in. Ned Tasker painted the rail. Tasker left at noon. She was tired.”</Prose>
<WrongGroupFigure />
<Prose>The nearest earlier name with “Tasker” in it is now Ned. The rule joins them, Ned has no entry, and so Tasker gets none either. If “She” is tied to “Tasker”, Orla’s tiredness is lost too. One wrong join has taken two sentences from Orla, although Ned’s own answer is still right. A group shares its evidence, and it shares its mistakes.</Prose>
<Prose>People without an entry need groups as well. If three sentences speak of Ned, the archive should get one new record for him, not three. A cluster whose answer is NIL is a <strong>NIL cluster</strong>. That is why a linker should hand over both: the entry or NIL, and the cluster.</Prose>
<Prose>Does grouping help? The same model, with cut-off and weight chosen again on the practice texts, linked every test name once alone and once by group. The right names were given, so that only this step differs. In the first test, alone, 147 of 193 names are right. By group, 158 are. Grouping rescued 13 names and lost 2; it did better in 13 texts, worse in 2, and changed nothing in 31. The difference is 5.7 points, with 95% of the redrawn differences between 2.1 and 9.2. So grouping helped here, but a test of this size cannot say by how much.</Prose>
<Prose>Look at where the gain comes from. Of the names without a clue nearby whose full name came earlier, 4 of 14 were right alone and all 14 by group. That is the case grouping is made for, and nearly the whole gain. Texts without such names would gain little.</Prose>
<Prose>And one of the two losses is just the danger you saw in the drawing: “The tide took Ivermoor by surprise. … His partner, Sol Ivermoor, saved the oysters. Ivermoor hopes to open again on Friday.” The last name joined Sol. Sol has no entry and was refused when he stood alone. In the group he is sent to the university. (The last name was wrong before as well.)</Prose>
<Prose>In the second test, grouping made next to no difference: 63 right by group, 64 alone. The interval, −5.0 to 3.3 points, settles nothing. The rule forms only six groups of two names there. Two of them mix two people: four-year-old Maud Arkwell with the chess master Arkwell, and little Vera Hollinrake with the magician. That is a danger, but it cost nothing here, because the same names were right or wrong without the group. The groups themselves rescued one name and lost one. Three other changes came from the cut-off, which was chosen again for groups. With the old cut-off, both ways get 64.</Prose>
<Branch title="texts that are longer than the model can read" next="How good is a grouping?">
<Prose>A model for coreference reads a limited number of words at once. A long text is cut into windows, each is grouped on its own, and then the groups must be joined.</Prose>
<WindowFigure />
<Prose>The windows overlap. The mention “Tasker” lies in both. In window 1 it is grouped with Orla, in window 2 with the captain, so the two groups must be one, and they are joined. Ned appears once in each window but never in the overlap. No mention is shared, and he ends up as two people. A wider overlap helps only if he is mentioned there. Linking can help where the overlap does not: two groups with the same entry can be joined. For Ned, who has none, only his name is left.</Prose>
<Prose>How much is lost on a whole book? In BookCoref (2025), one system trained on that collection’s data scored 82.2 on books cut into pieces of 1,500 tokens and 61.0 on the same books whole, on the average of three scores that section 6 explains. But when its output for the whole books was scored piece by piece, it got 73.4. So a good part of the fall comes from the length of the text that is scored: in a whole book a character has hundreds of mentions, and one wrong join costs more.</Prose>
</Branch>
<Prose>How good is a grouping?</Prose>

<H2>{"6. Score a grouping three ways"}</H2>
<Prose>Take the eight mentions of the first report that belong to a Tasker, in order: 1 Orla Tasker, 2 She, 3 Tasker, 4 The captain, 5 Tasker & Daughters, 6 The yard, 7 it, 8 Ned Tasker. The right clusters are 1–4, 5–7 and 8. A program puts “The captain” with the boatyard and gives 1–3, 4–7 and 8. How wrong is that?</Prose>
<H3>{"Count the links: MUC"}</H3>
<MucFigure />
<Prose>A cluster of four mentions is held together by three links, a cluster of three by two, and a single mention by none. The right clusters need 3 + 2 = 5 links. Four of them were found; the one to “The captain” is missing. Recall is 4/5. The program’s clusters have 2 + 3 = 5 links, and four are right. Precision is 4/5, so F1 is 0.800. This is <strong>MUC</strong>, named after the conferences that used it.</Prose>
<Prose>In general, take one right cluster and count into how many parts the program has split it. A mention that the program did not find is a part of its own.</Prose>
<Equation>{"\\text{recall}_{\\text{MUC}} = \\frac{\\sum (\\text{size} - \\text{parts})}{\\sum (\\text{size} - 1)}"}</Equation>
<Prose>For precision, swap the two sides. Remember what <a href={topic('syntactic-parsing-coreference-resolution', '#8-pairs-ranking-and-spans')}>one wrong link</a> does: it joins two people. MUC counts it as one mistake, no matter how large the two clusters are.</Prose>
<H3>{"Look from each mention: B-cubed"}</H3>
<BcubedFigure />
<Prose>Ask every mention two questions. How much of my right cluster was I given? How much of what I was given is right? From 1, the answers are 3 of 4 and 3 of 3. From 4, they are 1 of 4 and 1 of 4. <strong>B-cubed</strong> averages these over the mentions. For recall that is three times 3/4, once 1/4, and four times 1, which makes 6.5/8 = 0.812. Precision comes out the same here, and F1 is 0.812.</Prose>
<Prose>Now a big join costs more than a small one, because more mentions are given wrong company. Compare two mistakes. One program joins the four with the three. Another joins the three with the single mention. For MUC each has made one link too many, and both get 0.909. B-cubed gives 0.727 to the first and 0.897 to the second.</Prose>
<H3>{"Pair whole clusters: CEAF"}</H3>
<CeafFigure />
<Prose>The third way treats a cluster as one thing. Pair the right clusters with the given ones, each used at most once, so that the pairs share as many mentions as possible. Here the pairs share 3 + 3 + 1 = 7 of 8 mentions, on both sides, so F1 is 0.875. This is <strong>CEAF-m</strong>, where m stands for mentions. Finding the best pairs is the <a href={topic('object-detection-yolo-detr-rt-detr')}>one-to-one assignment</a> used in object detection.</Prose>
<Prose><strong>CEAF-e</strong> lets each cluster count the same, whatever its size. A pair is worth 2 · shared / (sum of both sizes): here 6/7, 6/7 and 1. The total of 2.714 is divided by the number of right clusters for recall, and of given clusters for precision. Both are 3, and F1 is 0.905. Always say which CEAF you mean.</Prose>
<Prose><strong>Which score notices which mistake?</strong> Press a mention, then move it to another cluster. The sign on a button shows its right cluster: ● Orla, ▲ the boatyard, ■ Ned.</Prose>
<MoveLab />
<Table caption="F1 against the right clusters 1–4, 5–7 and 8" headings={['The program’s answer', ...scoreHeads]} rows={[['joins the four with the three', '0.909', '0.727', '0.625', '0.691'], ['joins the three with the single', '0.909', '0.897', '0.875', '0.743'], ['splits the four into two pairs', '0.889', '0.857', '0.750', '0.762'], ['moves mention 4 to the second cluster', '0.800', '0.812', '0.875', '0.905'], ['puts everything together', '0.833', '0.578', '0.500', '0.333'], ['leaves everyone alone', '0', '0.545', '0.375', '0.345'], ['does not find the single mention 8', '1', '0.933', '0.933', '0.800'], ['invents a mention and joins it to the four', '0.909', '0.889', '0.941', '0.963']]} />
<Prose>Compare the third row with the fourth. MUC and B-cubed prefer the split, both CEAFs prefer the moved mention. No score is the true one. If a wrong join sends a letter to the wrong person, look at the joins; if a missed join only leaves two records to be merged later, the split is cheap.</Prose>
<Prose>The row about mention 8 shows a blind spot: a mention that stands alone, a <strong>singleton</strong>, has no link, so MUC cannot see that it was lost. Some well-known coreference data does not mark singletons at all. Scores with and without them cannot be compared.</Prose>
<Prose>Two rules for counting. With many texts, clusters are paired inside each text, and then the counts are added up. And when everyone is left alone, MUC has no links to compute a precision from, but its F1 is still 0, because the five needed links are missing. It is undefined only if neither side has a link.</Prose>
<Prose>Results for coreference usually give the mean F1 of MUC, B-cubed and CEAF-e, called the <strong>CoNLL average</strong>. One number is handy for ranking systems, but it hides whether the mistakes are joins or splits.</Prose>
<Program file="cluster_scores.py" />
<Prose>Now the scores for the groups of names in the 46 texts of the first test:</Prose>
<Table caption="F1 of the groups on the texts of the first test" headings={['Grouping', ...scoreHeads]} rows={[['the grouping rule alone, names found by a program', '0.906', '0.969', '0.943', '0.934'], ['the same, then groups with the same entry joined', '0.930', '0.973', '0.959', '0.952'], ['each name linked alone; same entry, same group', '0.364', '0.856', '0.758', '0.752'], ['right names, every name alone', '0', '0.823', '0.699', '0.705'], ['right names, one group for each text', '0.566', '0.548', '0.451', '0.315']]} />
<Prose>Doing nothing at all gets a B-cubed of 0.823, because most names in these short texts occur once. So a high B-cubed means little until you know what “every name alone” gets on the same texts. The rule does well because our texts are short and their names are regular. The second row shows the other half of the bargain from section 1: after linking, the program joins groups that received the same entry, and all four scores rise a little. Linking helps grouping, too.</Prose>
<Prose>We can now score names, links and groups. If the result is poor, which step should be repaired?</Prose>

<H2>{"7. Put the right answers in"}</H2>
<Prose>In a chain each step works with what the step before it hands over. Start with a chain of made-up numbers. Finding the name is right 90% of the time, grouping 95%, the list 90% and the choice 70%, and suppose that the mistakes have nothing to do with each other. A name comes out right only if all four are right: 0.90 · 0.95 · 0.90 · 0.70 = 0.539. So 0.461 is missing. Which step is to blame?</Prose>
<RepairFigure id="chain" first={[0.060, 0.028, 0.060, 0.231]} last={[0.10, 0.05, 0.10, 0.30]} max={0.3} digits={3} />
<Prose>Make one step perfect and leave the others. With a perfect choice the chain gives 0.90 · 0.95 · 0.90 = 0.770, a gain of 0.231. The four gains are 0.060, 0.028, 0.060 and 0.231. Together they make 0.379, less than the 0.461 that is missing. A name with two mistakes is not saved by one repair, so no repair gets the credit.</Prose>
<Prose>Now ask the other way round: everything else is perfect already, and this step is repaired last. That gives 0.10, 0.05, 0.10 and 0.30, together 0.55, more than is missing. The first view says what you gain by working on one step today. The second says what this step will cost you in the end. Give both, and never add them up.</Prose>
<Prose>In a real chain the mistakes do depend on each other, so we do not multiply. We run it, and put the right answers in for one step at a time. (Papers call this an <strong>oracle</strong>.) Each replacement has to be defined with care, or it helps more than its own step:</Prose>
<ul>
<li><strong>names</strong>: the right spans, with their types;</li>
<li><strong>groups</strong>: the right clusters, but only of the names that were found; an invented name stays alone;</li>
<li><strong>list</strong>: the right entry takes the last place if it was not on the list, so that the list does not get longer;</li>
<li><strong>choice</strong>: the right entry if it is on the list, otherwise none. A name whose entry is missing from the list stays wrong, and that is the list’s fault.</li>
</ul>
<Prose>The chain now runs from the plain text to the links, on the first test. A published name finder, dslim/bert-base-NER, marks the names; then come the grouping rule, the list of three, and the model that reads both texts together. We count links to entries. A link is right if the place of the name and the entry are both right. The F1 is 0.775: 88 right links, 19 wrong ones, and 32 missing. So 0.225 is missing from 1.</Prose>
<RepairFigure id="repairs" first={[0.005, 0.025, 0.014, 0.158]} last={[0, 0.008, 0.053, 0.186]} max={0.186} digits={3} />
<Prose>The first repairs add up to 0.202, the last ones to 0.247. The missing 0.225 lies between them. The list shows best why both are needed. As the first repair it gains 0.014, just two more right links: an entry that is on the list still has to be chosen. After all other repairs it is worth 0.053, since then nothing else stands in the way.</Prose>
<Prose>Is the choice really the step to work on? We drew the texts again 10,000 times and compared each pair of steps. As a first repair, the choice gained more than each of the others in more than 99 of 100 draws, by text and by family. Groups gained more than names just as often. The list cannot be ranked against these two. But remember how the test was made: many names were made hard for the choice on purpose, its strangers were easy to refuse, and the finder had easy work. It found all 193 places, but gave 18 of them a wrong type and marked the word “The” twice as a name. Types matter, because the rule groups only names of one type. In other texts, another step can be the weak one.</Prose>
<Prose>What does the choice do wrong? With names, groups and lists all right, 31 names are still wrong. For 17 it says “no entry” although there is one. For 11 it takes the wrong entry, and 3 times it links someone who has none.</Prose>
<H3>{"A repair that makes things worse"}</H3>
<Prose>With a right choice alone, F1 is 0.933. With right names and a right choice, it is 0.924. How can right names do harm? It happens in two texts; here is one. The finder had found both mentions of Ivermoor in the text about the tide, but took one for a place and one for a firm. Because their types differed from Sol’s, the rule left them alone, and a right choice then linked both. With the right types, the last one joins Sol, and the group gets one answer for two people. A mistake in one step had hidden a mistake in the next. After every repair, run the whole chain again.</Prose>
<Prose><strong>Where did the wrong links start?</strong> Choose a practice text, then put in right answers for one step after another.</Prose>
<RepairLab totals={{ '': 0.775, D: 0.781, G: 0.800, L: 0.789, DG: 0.800, DL: 0.795, GL: 0.814, DGL: 0.814 }} />
<Prose>In “roof” the list was too short. In “hammer” the rule joined the geologist to her driver. In “bridge” nothing before the choice was wrong.</Prose>
<Program file="link_document.py" />
<Output file="link_document.py test, output">{`chooser: cross-encoder
   name by name: sentence, weight 0.25, cut-off 0.24
   groups: sentence, weight 0.25, cut-off 0.28

names found by the tagger in test
   193 of 193 right, 195 found

group first, or name by name? (right names given)
   name by name  147 of 193   full 44 W 8 P 8 N 5 X 2 C 4 U 7 S 16 O 53
   group first   158 of 193   full 44 W 8 P 8 N 6 X 1 C 14 U 8 S 16 O 53
   names rescued 13, names lost 2; documents better 13, worse 2, level 31
   difference 5.7 points, 95% interval over documents: 2.1 to 9.2
   difference 5.7 points, 95% interval over families: 2.3 to 9.0

the whole chain: F1 of links to entries; for \`none\`, said / right / there
   right answers for -     0.775   links right  88, wrong 19, missing 32   none 88 / 70 / 73
   right answers for D     0.781   links right  89, wrong 19, missing 31   none 85 / 69 / 73
   right answers for G     0.800   links right  90, wrong 15, missing 30   none 90 / 70 / 73
   right answers for L     0.789   links right  90, wrong 18, missing 30   none 87 / 70 / 73
   right answers for C     0.933   links right 105, wrong  0, missing 15   none 90 / 73 / 73
   right answers for DG    0.800   links right  90, wrong 15, missing 30   none 88 / 70 / 73
   right answers for DL    0.795   links right  91, wrong 18, missing 29   none 84 / 69 / 73
   right answers for DC    0.924   links right 103, wrong  0, missing 17   none 90 / 73 / 73
   right answers for GL    0.814   links right  92, wrong 14, missing 28   none 89 / 70 / 73
   right answers for GC    0.947   links right 108, wrong  0, missing 12   none 87 / 73 / 73
   right answers for LC    1.000   links right 120, wrong  0, missing  0   none 75 / 73 / 73
   right answers for DGL   0.814   links right  92, wrong 14, missing 28   none 87 / 70 / 73
   right answers for DGC   0.947   links right 108, wrong  0, missing 12   none 85 / 73 / 73
   right answers for DLC   0.992   links right 118, wrong  0, missing  2   none 75 / 73 / 73
   right answers for GLC   1.000   links right 120, wrong  0, missing  0   none 75 / 73 / 73
   right answers for DGLC  1.000   links right 120, wrong  0, missing  0   none 73 / 73 / 73
   shared words, groups        0.728   links right  71, wrong  4, missing 49   none 120 / 73 / 73
   same chooser, name by name  0.693   links right  78, wrong 27, missing 42   none 90 / 69 / 73

missing from 1: 0.225
   repaired first: D +0.005  G +0.025  L +0.014  C +0.158   sum 0.202
   repaired last:  D +0.000  G +0.008  L +0.053  C +0.186   sum 0.247
   share of resamples in which the first stage gains more than the second, repaired first
      documents: D>G 0%, G>D 99%  D>L 22%, L>D 71%  D>C 0%, C>D 100%  G>L 73%, L>G 26%  G>C 0%, C>G 100%  L>C 0%, C>L 100%
      families: D>G 0%, G>D 99%  D>L 22%, L>D 71%  D>C 0%, C>D 100%  G>L 73%, L>G 26%  G>C 0%, C>G 100%  L>C 0%, C>L 100%

mistakes of the choice when names, groups and lists are right
   {'none, should be a link': 17, 'a link, should be none': 3, 'wrong entry': 11}

groups of names: recall / precision / F1
   whole chain               MUC 0.914 / 0.946 / 0.930  B-cubed 0.974 / 0.973 / 0.973  CEAF-m 0.964 / 0.954 / 0.959  CEAF-e 0.966 / 0.939 / 0.952   average 0.952
   name by name              MUC 0.241 / 0.737 / 0.364  B-cubed 0.772 / 0.961 / 0.856  CEAF-m 0.762 / 0.754 / 0.758  CEAF-e 0.866 / 0.664 / 0.752   average 0.657
   whole chain, right names  MUC 0.931 / 0.931 / 0.931  B-cubed 0.979 / 0.978 / 0.978  CEAF-m 0.969 / 0.969 / 0.969  CEAF-e 0.966 / 0.966 / 0.966   average 0.959
   right names, all in one   MUC 1.000 / 0.395 / 0.566  B-cubed 1.000 / 0.377 / 0.548  CEAF-m 0.451 / 0.451 / 0.451  CEAF-e 0.211 / 0.620 / 0.315   average 0.476
   right names, each alone   MUC 0.000 / - / 0.000  B-cubed 0.699 / 1.000 / 0.823  CEAF-m 0.699 / 0.699 / 0.699  CEAF-e 0.857 / 0.599 / 0.705   average 0.509`}</Output>
<Prose>D stands for the names, G for the groups, L for the list and C for the choice. Finding, listing and scoring can also be written with ready-made parts:</Prose>
<Program file="with_libraries.py" />
<Output file="with_libraries.py output">{`Orla Tasker PER
   Orla Tasker            1.71
Tasker & Daughters ORG
   Tasker & Daughters    -0.60
Ned Tasker PER
   Orla Tasker            0.81
   Orrin Tasker          -6.61
   Tasker Green          -7.38`}</Output>
<Prose>All names are found, and the lists are right. But the scores need care. Ned gets 0.81 for Orla Tasker, more than the −0.60 of the boatyard, which is a right link. No cut-off can keep the second and refuse the first. This short version puts the whole report behind each name and uses no commonness; the first practice texts had chosen the sentence and a weight of 0.25. The parts are ready-made, their settings are not.</Prose>

<H2>{"8. Systems in use"}</H2>
<Prose>The steps of this lesson are the usual ones. What differs is what fills them.</Prose>
<Prose><strong>Vectors first, then reading together.</strong> BLINK (2020) knows each entry only by its title and description. A model that gives vectors makes the list, and a cross-encoder chooses from it. On its test with entries never seen in training, the right entry was among the first 64 for 82.06% of the names, against 69.13% for a word-matching search. A longer list raised this share, but made the choice harder.</Prose>
<Prose><strong>Writing the entry’s name.</strong> GENRE (2021) needs no list: a language model writes the title of the entry, and at each step only continuations that are still part of some title are allowed.</Prose>
<Prose><strong>Linking and grouping together.</strong> Zaporojets and colleagues (2022) let one model decide both. Take the names whose right entry was missing from their own list. A model that links each name alone gets none of them, by definition. Of those that share a group with another name whose list does hold the right entry, the joint model got 57.6%.</Prose>
<Prose><strong>A language model that chooses.</strong> LELA (2026) shows a language model the list, with “none of these” as an option, and trains nothing. On a test with job skills, where 813 of 1,824 names have no entry, its best setting reached 39.36% (± 2.24). Always answering “unknown” gives 44.57%, just as always “no entry” beats the look-up rule in our second test. Good reading does not replace a well-chosen way to refuse.</Prose>
<H3>{"Before you compare two published numbers"}</H3>
<Prose>Ask what was given to the system. In 2024 a group ran several linkers again without their ready-made candidate lists. Some that depend on such a list fell close to 0. Of the linkers that can work without one, one lost about 2% of its best score, one about 5% and one 20 to 30%.</Prose>
<Prose>Ask which names count. Many results leave out names without an entry. Zhu and colleagues (2023) tested this on one collection of news texts, AIDA. There accuracy generally drops once such names are included, most clearly for models that compare vectors. Hachey and colleagues (2014) showed how a filter helps: when only the names were kept that another system’s table can link, one linker’s precision rose from 67.5 to 79.7.</Prose>
<Prose>Ask how the simplest methods do, as in section 3. Averaged over five test sets, Bast and colleagues (2023) measured 63.8% for always taking the commonest entry and 89.2% for the best system. On rare entries the commonest entry is always wrong. They also looked at links that were counted as wrong because the right answers of a much-used collection, its <strong>key</strong>, said “no entry”. Many of these links were right: the key was incomplete or out of date.</Prose>
<H3>{"When a link is wrong about a person"}</H3>
<Prose>In a case decided in 2021, <a href="https://www.law.cornell.edu/supremecourt/text/20-297">US Supreme Court, No. 20-297</a>, a credit bureau had compared customers with a government list of terrorists, drug traffickers and other serious criminals. It compared first and last names, and nothing else. Whoever had the same name as someone on the list got an alert in their credit file. The suit was brought for 8,185 people. For 1,853 of them a report with the alert had gone to other companies. The Court let those 1,853 sue for this, and not the others.</Prose>
<Prose>In the words of this lesson, the bureau made a list by exact name and left out the choice. A date of birth would have told many people apart. For your own systems that means: keep a cut-off, and let a person look at doubtful cases where a link can do harm. Store with each link the text, the list, the scores and the date, so that it can be explained and undone. And never let a link that nobody checked raise the commonness of its entry, or mistakes will breed.</Prose>

<H2>{"9. Practice"}</H2>
<section className="lesson-exercises">
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. The queue on Marsh — warm-up"}</H3>
<Prose>A table holds three entries under the name “Marsh”: Marsh Brothers, a removal firm (40 earlier links), Lena Marsh, a dentist (12), and Marsh Street (3). A report says: “The queue on Marsh reached the baker.” The list keeps two entries, and the chooser picks Marsh Brothers. Which step made the mistake? Would a better chooser help?</Prose>
<details><summary>Hint</summary><Prose>Write down the list first.</Prose></details>
<details><summary>Solution</summary><Prose>The report means Marsh Street. The list holds Marsh Brothers and Lena Marsh, so the mistake was made by the list. No chooser could pick the street; the best answer left is “no entry”, which is also wrong. A list of three, or a list that keeps at least one entry of each type, would bring the street back. Then the choice still has to be made.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Turn up the weight — core"}</H3>
<Prose>Three candidates have the context scores 0.9, 0.3 and −0.2, and the commonness scores −0.5, 1.0 and 0.2. The cut-off is 0.6. What is the answer at weight 0.25, and at weight 1? At which weight does the leader change?</Prose>
<details><summary>Hint</summary><Prose>Set the totals of the first two equal.</Prose></details>
<details><summary>Solution</summary><Prose>At 0.25 the totals are 0.775, 0.55 and −0.15: link to the first. At 1 they are 0.4, 1.3 and 0: link to the second. The leader changes where 0.9 − 0.5<M>{"w"}</M> = 0.3 + <M>{"w"}</M>, at <M>{"w"}</M> = 0.4. There both have 0.7, still above the cut-off, so at no weight between the two is the answer “no entry”.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. One cut-off, two reasons — core"}</H3>
<Prose>Eight names. Three have an entry, and the right one has the best score: 1.4, 0.9 and 0.5. Three share a name with an entry but mean someone else; their best scores are 1.1, 0.3 and −0.2. For two the list is empty. A team uses the cut-off 0.7 and says: “It catches four of the five unlisted names, so it is well chosen.” Check this claim. Which cut-offs give the most right answers?</Prose>
<details><summary>Hint</summary><Prose>Which names get the answer “none” at any cut-off?</Prose></details>
<details><summary>Solution</summary><Prose>The two names with an empty list are refused at any cut-off, so they say nothing about it. Of the three unlisted names that the cut-off really decides, it catches two. At 0.7 six of eight answers are right: 1.4 and 0.9 are linked, 0.3 and −0.2 are refused, and two lists are empty. Any cut-off from 0.3 up to just below 0.5 gives seven, because the third listed name is linked as well. Only the 1.1 stays wrong. To move that one, the scores must get better, not the cut-off. With eight names, all this is only an exercise.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. The brother’s pond — core"}</H3>
<Prose>“Ada Quill sold the mill. Her brother, Ben Quill, kept the pond. Quill drained it in June.” The archive has an entry for Ada and none for Ben. Follow the grouping rule of section 5. Which answer does each name get? Then change the last sentence to “Quill spent the money in June.” What happens now?</Prose>
<details><summary>Hint</summary><Prose>The rule looks at the words of a name and at the distance. It does not read the sentence.</Prose></details>
<details><summary>Solution</summary><Prose>“Quill” joins Ben, the nearest earlier name with this word. The group {"{Ben Quill, Quill}"} has the longest name “Ben Quill”. If the chooser works, it gets no entry, and all three names are right. In the changed text “Quill” means Ada, who has the money, but the rule still joins it to Ben. The grouping is wrong, and so is the link: “no entry” instead of Ada. The rule was right the first time by luck. A better grouping would have to compare the sentence with both people.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. One missing, one invented — core"}</H3>
<Prose>The right clusters are {"{1, 2, 3}, {4, 5} and {6}"}. A program gives {"{1, 2}, {3, 4, 5} and {7}"}: it has missed mention 6 and invented mention 7. Compute recall, precision and F1 for MUC, B-cubed, CEAF-m and CEAF-e.</Prose>
<details><summary>Hint</summary><Prose>For B-cubed, recall is averaged over the six right mentions and precision over the six given ones. A missed or invented mention gets 0.</Prose></details>
<details><summary>Solution</summary><Prose>MUC: three links are needed, 1–2 and 4–5 are found, so recall is 2/3. Three were made, two are right: precision 2/3, F1 0.667. The two single mentions play no part. B-cubed recall: 2/3, 2/3, 1/3, 1, 1 and 0, together 3.667/6 = 0.611. Precision: 1, 1, 1/3, 2/3, 2/3 and 0, again 0.611. F1 is 0.611. CEAF-m: the best pairs share 2 + 2 = 4 of 6 on both sides, 0.667. CEAF-e: the two pairs are worth 4/5 each, together 1.6; there are three clusters on each side, so 0.533.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Two programs, two winners — core"}</H3>
<Prose>Two people, three mentions each. Program J puts all six mentions in one cluster. Program S splits each person into a single mention and a pair. The F1 scores of J are 0.889 (MUC) and 0.667 (B-cubed), those of S 0.667 and 0.714. Which would you use to search old newspapers for a person, and which to decide whose account is frozen?</Prose>
<details><summary>Hint</summary><Prose>Name the mistake that each program makes, then ask who has to live with it.</Prose></details>
<details><summary>Solution</summary><Prose>J joins two people, S splits them. In the newspaper search, a reader of J’s cluster sees everything about the person and some reports about another, and can skip those. With S, part of the reports is never shown, and the reader does not know it. J can be the better choice here, as long as the reader can see the texts. For the frozen account J is out of the question: it charges one person with what another did. S is safer, but its missing joins need a check, too. MUC prefers J and B-cubed prefers S; neither knows what the answer is for.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. More than everything — core"}</H3>
<Prose>A linker reaches an F1 of 0.62. A report says: “With perfect names we would gain 0.05, with perfect groups 0.03, with perfect lists 0.09 and with a perfect choice 0.24. The rest, up to 1, cannot be reached with this design.” Later someone adds: “Measured last, the four steps cost 0.52, so our test is broken.” What is right in these two statements?</Prose>
<details><summary>Hint</summary><Prose>How large is the gap to 1? What does F1 become when all four steps are right?</Prose></details>
<details><summary>Solution</summary><Prose>The gap is 0.38, and the first gains add up to 0.41, already more than the gap. So there is no “rest”, and even with a smaller sum there would be none: with all four steps right, F1 is 1 by construction. The sum says nothing, because each gain was measured beside the mistakes of the others. For the same reason the 0.52 is no sign of a broken test. The report should give both numbers for each step and say that the choice gains most as a first repair. It should also say how sure that is, with the texts drawn again.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. A clinic’s suppliers — stretch"}</H3>
<Prose>A small clinic has a list of 300 suppliers and gets 40 letters a day. It wants each letter filed under the right supplier. Firms change their names, some have branches, and new firms write as well. Plan the linker and its test.</Prose>
<details><summary>Hint</summary><Prose>Go through the steps in order: where does the list come from, what decides, when does it refuse, what is stored, and who looks at doubtful cases?</Prose></details>
<details><summary>Solution</summary><Prose>A good plan covers these points. <strong>Entries:</strong> is a branch an entry of its own? Write the rule down before anyone labels a letter. <strong>List:</strong> a table with old names and short forms, then spelling; measure candidate recall. <strong>Choice:</strong> first the simplest thing that could work: an exact match of tax number or bank details if the letter has them, then name with address. A model must beat this, and also the answer “no entry” for every letter, on the clinic’s own letters. <strong>Refusal:</strong> a new firm must become “no entry”, even if its name is that of a listed one, and several letters from it one new record. <strong>Test:</strong> letters from later weeks than those used for the settings, taken as they come, so that new firms are as frequent as in real life. If few of them have a listed name, collect more such letters and report them apart. Count wrong links and missed links apart, because a bill paid to the wrong firm is worse than one more letter to sort by hand. <strong>Afterwards:</strong> store the evidence and the date with each link, let staff correct it, and enter a corrected name in the table only after a check.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://web.stanford.edu/~jurafsky/slp3/">Jurafsky and Martin, Speech and Language Processing</a>, free online, draft of August 2026. Chapter 24 has a section on entity linking and one on scoring coreference. Read them after section 6.</li>
<li><a href="https://aclanthology.org/P14-2006/">Pradhan and colleagues (2014), Scoring Coreference Partitions of Predicted Mentions</a>. Six pages with one worked example for all the scores of section 6, invented and missing mentions included.</li>
<li><a href="https://arxiv.org/abs/2305.14937">Bast, Hertel and Prange (2023), A Fair and In-Depth Evaluation of Existing End-to-End Entity Linking Systems</a>. What goes wrong when linkers are compared. Read it after section 8.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://aclanthology.org/M95-1005/">Vilain and colleagues (1995)</a>: MUC. <a href="https://aclanthology.org/H05-1004/">Luo (2005)</a>: CEAF. B-cubed is by Bagga and Baldwin (1998), used here as given in Pradhan and colleagues.</li>
<li><a href="https://aclanthology.org/P16-1060/">Moosavi and Strube (2016)</a>: weaknesses of these scores, and another one.</li>
<li><a href="https://aclanthology.org/2020.emnlp-main.519/">Wu and colleagues (2020)</a>: BLINK. <a href="https://arxiv.org/abs/2010.00904">De Cao and colleagues (2021)</a>: GENRE.</li>
<li><a href="https://arxiv.org/abs/2108.13530">Zaporojets and colleagues (2022)</a>: linking and coreference in one model.</li>
<li><a href="https://arxiv.org/abs/2601.05192">LELA (2026)</a>: a language model that chooses from a list.</li>
<li><a href="https://arxiv.org/abs/2404.11061">Linkers without their candidate lists (2024)</a>. <a href="https://arxiv.org/abs/2305.15725">Zhu and colleagues (2023)</a>: names without an entry. <a href="https://aclanthology.org/P14-2076/">Hachey and colleagues (2014)</a>: kinds of mistakes and scores for linking.</li>
<li><a href="https://arxiv.org/abs/2507.12075">Martinelli and colleagues (2025)</a>: BookCoref.</li>
<li><a href="https://www.law.cornell.edu/supremecourt/text/20-297">US Supreme Court, No. 20-297 (2021)</a>.</li>
<li>Models: <a href="https://huggingface.co/dslim/bert-base-NER">dslim/bert-base-NER</a>, <a href="https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2">all-MiniLM-L6-v2</a>, <a href="https://huggingface.co/cross-encoder/ms-marco-MiniLM-L-6-v2">ms-marco-MiniLM-L-6-v2</a>.</li>
<li><a href={files + 'README.md'}>How to run the programs</a> and <a href={files + 'data-provenance.md'}>about the archive and the texts</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now turn a name into a list of possible entries and measure what the list loses; weigh commonness against the text; compare methods on the same text and beside the best simple rules, and say how the mixture of a test shapes its numbers; choose a cut-off and say which names it does not decide; group names first and spot a group that spreads a mistake; compute MUC, B-cubed and CEAF for a small text and name a mistake that each of them misses; and test which step of a chain to repair, without adding up gains.</Prose>
<Prose>Related lessons: <a href={topic('question-answering-reading-comprehension')}>Question Answering & Reading Comprehension</a> also has to refuse when no answer is there. <a href={topic('graphrag-agentic-rag')}>GraphRAG & Agentic RAG</a> meets the same thing under two names when it builds its graph. <a href={topic('data-curation-deduplication-minhash-bloom-filters')}>Data curation</a> looks for copies of texts: copies look alike, while two people can share a whole name.</Prose>
<Prose>Lessons that build on this one: <a href={topic('relation-extraction-open-information-extraction')}>Relation Extraction & Open Information Extraction</a> finds out what a text says about two linked names. <a href={topic('information-extraction-knowledge-graphs')}>Information Extraction & Knowledge Graphs</a> merges such facts.</Prose>
</section>
</div> };
