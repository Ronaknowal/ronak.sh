import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { BestTreeFigure, BiaffineFigure, CellFigure, ChartFigure, CrossingFigure, ForkFigure, FunnelFigure, GreedyLoopFigure, MergeFigure, OtherReadingFigure, PairRankFigure, StoryFigure, TwoDrawingsFigure, TwoMeaningsFigure, TwoParsersFigure } from '../../components/lesson-labs/syntactic-parsing-reading-flow/SpFigures.jsx';
import { AntecedentLab, ChartLab, StackLab, TreeLab } from '../../components/lesson-labs/syntactic-parsing-reading-flow/SpLabs.jsx';
import { ParserResultsFigure } from '../../components/lesson-labs/syntactic-parsing-reading-flow/SpResults.jsx';
import { Table } from '../../components/lesson-labs/syntactic-parsing-reading-flow/SpShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/syntactic-parsing/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const Deeper = ({ children }) => <p className="synp-deeper"><strong>Deeper branch.</strong> {children}</p>;
/* A branch of several blocks. It has a heading, says where the short route goes on, and has a visible end. */
const Branch = ({ title, next, children }) => <section className="synp-branch" aria-label={`Deeper branch: ${title}`}><p className="synp-branch-head"><strong>Deeper branch: {title}.</strong> On a first pass, go on after the line that closes this branch, at “{next}”.</p>{children}<p className="synp-branch-end">End of the deeper branch.</p></section>;
const Whole = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-one-sentence-two-meanings", "1. One sentence, two meanings"], ["2-two-ways-to-draw-the-structure", "2. Two ways to draw the structure"], ["3-deeper-a-grammar-and-a-chart", "3. Deeper: a grammar and a chart"], ["4-build-the-tree-while-reading", "4. Build the tree while reading"], ["5-score-every-arc-then-take-the-best-tree", "5. Score every arc, then take the best tree"], ["6-score-a-parser-then-train-two", "6. Score a parser, then train two"], ["7-follow-someone-across-sentences", "7. Follow someone across sentences"], ["8-pairs-ranking-and-spans", "8. Pairs, ranking and spans"], ["9-what-goes-wrong-and-for-whom", "9. What goes wrong, and for whom"], ["10-parsers-beside-language-models", "10. Parsers beside language models"], ["11-practice", "11. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Syntactic Parsing & Coreference Resolution', readTime: '~75 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="synp-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Softmax and cross-entropy, as in Linear & Logistic Regression; word vectors, and a network that reads a sentence, as in RNNs, LSTMs & GRUs. The deeper section 3 uses the idea of filling a table from Dynamic Programming: States, Transitions & Optimization. No grammar is assumed.">Find out which words of a sentence belong together, build that structure with a program in different ways, measure it, and then follow one person or thing from sentence to sentence.</LessonIntro>

<Prose opening="exploration">In each lab, change one control at a time and read the line of text below the controls. In the lab with the stack, try to reach both meanings yourself.</Prose>
<Prose opening="route">The lesson has two parts: inside one sentence, and across sentences. For a first pass, read sections 1, 2 and 4 to 10, and skip the parts marked “Deeper branch”. Each of them stands between two lines and names the place where you go on. Section 3 is a deeper branch as a whole.</Prose>

<p className="synp-part">Part one: inside one sentence</p>
<H2>{"1. One sentence, two meanings"}</H2>
<Prose>“Mia spotted the otter with binoculars.” Who has the binoculars? Most readers give them to Mia. But the same six words also fit a cartoon in which the otter is the one holding them. A program that only sees the words in their order sees no difference. Put the two meanings side by side.</Prose>
<TwoMeaningsFigure />
<Prose>In the first, “with binoculars” says how Mia spotted. In the second, it says which otter. The words are the same, their order is the same, and each word plays the same part: “binoculars” is a noun both times. What differs is what the phrase <strong>attaches</strong> to. This is called <strong>attachment ambiguity</strong>.</Prose>
<Prose>So a label per word, as in <a href={topic('text-classification-ner-sequence-labeling')}>Text Classification, NER & Sequence Labeling</a>, cannot hold the answer. We need something that connects words, even words that do not stand next to each other.</Prose>
<Prose>And this is not a rare trick. Add “on the rock”, and there are five ways to attach the two phrases. Add “by the river”, and there are 14. A sentence with four such phrases has 42. People hardly notice, because almost all of these readings are silly. A program has to rule them out.</Prose>
<Prose>How do we write one reading down so that nobody can mistake it for the other?</Prose>

<H2>{"2. Two ways to draw the structure"}</H2>
<Prose>There are two common drawings. Here is the first meaning, in which Mia used the binoculars, in both.</Prose>
<TwoDrawingsFigure />
<Prose>The upper drawing answers the question <strong>which words form a unit?</strong> “The otter” is a unit: you can replace it by “it”. Such a unit is a <strong>constituent</strong>, or phrase, and the drawing is a <strong>constituency tree</strong>. Its labels are short names: NP is a noun phrase, V a verb, VP a verb phrase, PP a phrase that starts with a preposition such as “with” (P), Det a word like “the”, N a noun, and S the whole sentence.</Prose>
<Prose>The lower drawing answers the question <strong>which word does each word belong to?</strong> Every word has exactly one arrow coming in. The arrow runs from the <strong>head</strong> to the <strong>dependent</strong>: “otter” is the head of “the”, and “spotted” is the head of “otter”. One word has no head in the sentence. It hangs from an extra point called <strong>ROOT</strong>. This is a <strong>dependency tree</strong>.</Prose>
<Prose>The label on an arrow names the <strong>relation</strong>. The names used here come from Universal Dependencies, a project that labels many languages by one scheme: <Id>nsubj</Id> is the subject, <Id>obj</Id> the object, <Id>det</Id> a word like “the”, <Id>case</Id> a preposition, <Id>obl</Id> a noun that adds a circumstance to a verb, and <Id>nmod</Id> a noun that describes another noun.</Prose>
<Prose>Now the other meaning.</Prose>
<OtherReadingFigure />
<Prose>In the dependency tree one arrow has moved. “Binoculars” now hangs from “otter”, and its relation is <Id>nmod</Id>. In the constituency tree one unit has changed: instead of the smaller VP “spotted the otter” there is the larger NP “the otter with binoculars”. Everything else is the same.</Prose>
<Prose>If we number the words from 1 and write 0 for ROOT, a dependency tree is just a list of heads. The first meaning is 2, 0, 4, 2, 6, 2, and the second is 2, 0, 4, 2, 6, 4.</Prose>
<H3>{"What each drawing keeps"}</H3>
<Prose>You can turn a constituency tree into a dependency tree with a rule that names the most important child of each phrase: the noun in an NP, the verb in a VP. Follow the most important child down, and you find the phrase’s head word. Then hang the head words of the other children from it. The way back is not complete. The arrows do not say whether “spotted the otter” is a unit of its own inside the larger VP, nor what a phrase is called.</Prose>
<Prose>Dependencies are handy when you want to know who did what to whom, and they cope well with languages in which the order of words is free. Constituents are handy when you need whole phrases.</Prose>
<H3>{"Arrows that cross"}</H3>
<CrossingFigure />
<Prose>Here “that swam” describes the otter, although “yesterday” stands in between. The arrows from “otter” to “swam” and from “saw” to “yesterday” cross. A tree in which no arrows cross is called <strong>projective</strong>. Crossings are uncommon in English and more common elsewhere: in a large collection of Czech sentences, 23% contain at least one, although fewer than 2% of all arrows are involved. Keep them in mind. The two kinds of parser below treat them differently.</Prose>
<H3>{"Where the correct trees come from"}</H3>
<Prose>A <strong>treebank</strong> is a collection of sentences whose trees were drawn or checked by people who follow a written guide. For English, the Penn Treebank is the best known: mostly newspaper text, with constituency trees. The guide decides many cases that could go either way, so “correct” means “according to this guide”. Two examples: Universal Dependencies makes the noun the head of its preposition, while some other schemes do it the other way round. And it calls a bare time expression such as “last night” an <Id>obl</Id> of the verb, not an adverb. Version 2.19 of November 2026 holds 402 treebanks in 226 languages.</Prose>
<FlowCheck prompt="In “The painter with a hat laughed”, which word is the head of “hat”, and which word is the head of “painter”?"><Prose>“Hat” hangs from “painter”, because the hat describes the painter. “Painter” hangs from “laughed”, as its subject. “Laughed” hangs from ROOT, although it is the last word.</Prose></FlowCheck>
<Prose>We can now write a reading down. How could a program find one?</Prose>

<H2>{"3. Deeper: a grammar and a chart"}</H2>
<Deeper>This section finds every constituency tree that a set of rules allows. You can go straight to section 4, which needs none of it.</Deeper>
<Prose>A <strong>grammar</strong> lists which units may be joined. Ours has six rules: S → NP VP, VP → V NP, VP → VP PP, NP → Det N, NP → NP PP and PP → P NP. The first reads “an S can be made of an NP followed by a VP”. Every rule joins exactly two parts. That is no real limit, since longer rules can be cut into steps, and it makes the search simple.</Prose>
<Prose>The third and the fifth rule are the reason for the two meanings: a PP can join a verb phrase or a noun phrase.</Prose>
<Prose>To name a stretch of words, number the gaps between them, from 0 before “Mia” to 6 after “binoculars”. Then “the otter” is the stretch from 2 to 4. Take the stretch from 1 to 6 and ask how it can be cut in two.</Prose>
<CellFigure />
<Prose>There are four places to cut, and two of them work. The cut at 2 leaves a V and an NP. The cut at 4 leaves a VP and a PP. To decide this we needed only the answers for shorter stretches, and it does not matter how those were built. So fill a table, the shortest stretches first, and never work anything out twice. This is the <strong>CKY</strong> algorithm, named after Cocke, Kasami and Younger, and it is a case of <a href={topic('dynamic-programming-states-transitions-optimization', '#interval-states-split-the-last-operation')}>splitting the last operation</a> in dynamic programming.</Prose>
<ChartFigure />
<Prose>The row gives the gap where a stretch starts, the column the gap where it ends. The number 2 in the row of gap 1 counts the two ways of the drawing before. It is passed on to the S in the corner: the sentence has two parses. If each cell also remembers its cuts, you can walk back from the corner and print the trees.</Prose>
<Prose><strong>Where do the extra parses come from?</strong> Add phrases, then press one of the stretches that reach the end of the sentence. It opens a list of its cuts. Each line multiplies the ways of the part before the cut by the ways of the part after it.</Prose>
<ChartLab />
<Prose>A stretch with 14 ways may have only a few cuts. The large number comes from multiplying. The counts 1, 2, 5, 14, 42 are the Catalan numbers, which Church and Patil found in this kind of sentence in 1982.</Prose>
<Program file="cky.py" />
<Output file="cky.py output">{`cells that cover more than one word
  (2, 4) NP  ways 1   splits [3]   the otter
  (4, 6) PP  ways 1   splits [5]   with binoculars
  (1, 4) VP  ways 1   splits [2]   spotted the otter
  (0, 4) S   ways 1   splits [1]   Mia spotted the otter
  (2, 6) NP  ways 1   splits [4]   the otter with binoculars
  (1, 6) VP  ways 2   splits [2, 4]   spotted the otter with binoculars
  (0, 6) S   ways 2   splits [1]   Mia spotted the otter with binoculars

parses of the whole sentence
  [S [NP Mia] [VP [V spotted] [NP [NP [Det the] [N otter]] [PP [P with] [NP binoculars]]]]]
  [S [NP Mia] [VP [VP [V spotted] [NP [Det the] [N otter]]] [PP [P with] [NP binoculars]]]]

words  parses  rule checks
    4       1           60
    6       2          210
    9       5          720
   12      14         1716
   14      42         2730`}</Output>
<Prose>From 4 to 14 words the number of parses goes from 1 to 42, and it soon explodes. The work grows with the cube of the length, because a table has about <M>{"n^2/2"}</M> cells with up to <M>{"n-1"}</M> cuts each. That is the gain from sharing.</Prose>
<H3>{"From all trees to one"}</H3>
<Prose>The chart lists what is allowed. It does not choose. To choose, give each labelled stretch a score, and add up the scores in a tree:</Prose>
<Equation>{"\\text{score}(\\text{tree})=\\sum_{(i,k,X)\\,\\in\\,\\text{tree}} s(i,k,X)"}</Equation>
<Prose>Then keep the best score in each cell where the program above keeps a count. For our sentence the choice comes down to one comparison. The two trees share all stretches except one, so what counts is whether <M>{"s(1,4,\\text{VP})"}</M> or <M>{"s(2,6,\\text{NP})"}</M> is larger. Older systems took such scores from counted rules. In 2018 Kitaev and Klein computed them with a self-attention network that reads the whole sentence, and reported an F1 of 95.13 (section 6 explains this score) on the Penn Treebank with vectors from a pretrained model.</Prose>

<H2>{"4. Build the tree while reading"}</H2>
<Prose>One way is to go through the sentence once, word by word, and draw arrows on the way. We will do this for dependency trees. It takes two holders for words. The <strong>buffer</strong> holds the words still to be read. The <strong>stack</strong> holds words that are not finished; you add and take away at one end only, its top. (<a href={topic('linked-lists-stacks-queues', '#4-a-stack-remembers-what-must-finish-first')}>Linked Lists, Stacks & Queues</a> has more on stacks.) At the start the stack holds only ROOT.</Prose>
<Prose>There are three actions:</Prose>
<ul><li><strong>Shift</strong> moves the next word from the buffer to the top of the stack.</li><li><strong>Left-Arc</strong> looks at the two topmost words. The top one becomes the head of the one below it, and the one below leaves the stack.</li><li><strong>Right-Arc</strong> does the reverse. The word below becomes the head of the top one, and the top one leaves the stack.</li></ul>
<Prose>A word leaves the stack when it gets its head, so by then it must have all its own dependents. This set of actions is called <strong>arc-standard</strong>, and a parser that works like this is a <strong>transition-based</strong> parser. “Arc” is another word for arrow. Here is one whole path to the first meaning.</Prose>
<Table caption="Twelve actions that build “Mia used the binoculars”" headings={['Step', 'Stack', 'Buffer', 'Action', 'New arrow']} limit={20} rows={[
  ['1', 'ROOT', 'Mia spotted the otter with binoculars', 'Shift', '–'],
  ['2', 'ROOT Mia', 'spotted the otter with binoculars', 'Shift', '–'],
  ['3', 'ROOT Mia spotted', 'the otter with binoculars', <Whole>Left-Arc</Whole>, 'spotted → Mia'],
  ['4', 'ROOT spotted', 'the otter with binoculars', 'Shift', '–'],
  ['5', 'ROOT spotted the', 'otter with binoculars', 'Shift', '–'],
  ['6', 'ROOT spotted the otter', 'with binoculars', <Whole>Left-Arc</Whole>, 'otter → the'],
  ['7', 'ROOT spotted otter', 'with binoculars', <Whole>Right-Arc</Whole>, 'spotted → otter'],
  ['8', 'ROOT spotted', 'with binoculars', 'Shift', '–'],
  ['9', 'ROOT spotted with', 'binoculars', 'Shift', '–'],
  ['10', 'ROOT spotted with binoculars', 'empty', <Whole>Left-Arc</Whole>, 'binoculars → with'],
  ['11', 'ROOT spotted binoculars', 'empty', <Whole>Right-Arc</Whole>, 'spotted → binoculars'],
  ['12', 'ROOT spotted', 'empty', <Whole>Right-Arc</Whole>, 'ROOT → spotted']]} />
<Prose>Other orders build the same tree. The arrow to Mia, for example, could wait until the otter has its place. This path draws every arrow as soon as it can.</Prose>
<Prose>Stop at step 7. “Otter” is on top and “with binoculars” is still waiting. This is where the two meanings part.</Prose>
<ForkFigure />
<Prose>With Right-Arc, “otter” gets its head and leaves. Nothing can hang from it any more, so the binoculars must go to the verb. With Shift, “otter” stays and can receive them later. The parser has to decide before it has reached “binoculars”.</Prose>
<Prose><strong>Which action changes the meaning?</strong> Take over from step 7, or start at the beginning and choose every action yourself. Several orders can end in the same tree, so you need not repeat the table. Watch how many finished trees remain possible.</Prose>
<StackLab />
<H3>{"Learning which action to take"}</H3>
<Prose>The actions are a list of small choices, and a classifier can learn choices. For training, turn each correct tree into its actions: take Left-Arc if that arrow is in the tree; otherwise take Right-Arc if that arrow is in the tree <em>and</em> the top word already has all its dependents; otherwise Shift. This rule is called the <strong>oracle</strong>, because it knows the answer. It draws an arrow as soon as it can, so it picks one order where several would do. The classifier sees the top two words of the stack and the next word, usually as vectors from a network that has read the whole sentence. That is how it can know about the binoculars at step 7 after all.</Prose>
<Prose>A sentence of <M>{"n"}</M> words takes exactly <M>{"2n"}</M> actions, so parsing time grows in step with length. The price is that a choice is final. A wrong Right-Arc cannot be repaired, and later choices are made in a situation the oracle never showed. One remedy is to keep several unfinished paths and continue the best few, a <strong>beam</strong>.</Prose>
<Program file="arc_standard.py" />
<Output file="arc_standard.py output, last lines">{`words  one-root trees  without crossing arcs  rebuilt by the actions
    1               1                      1                       1
    2               2                      2                       2
    3               9                      7                       7
    4              64                     30                      30
    5             625                    143                     143`}</Output>
<Prose>(The programs of this lesson import each other. To run them, also save <a href={files + 'trees.py'}>trees.py</a>, which checks trees and scores them, and <a href={files + 'hand_written.txt'}>hand_written.txt</a>. The <a href={files + 'README.md'}>README</a> lists what each one needs.)</Prose>
<Prose>The program also tries every possible tree of up to five words. The actions rebuild all trees without crossing arrows and none of the others. So “that swam” in section 2 is out of reach for this parser, however well it is trained. There are repairs: an extra action that swaps words, or undoing the crossings before training and putting them back afterwards.</Prose>
<Branch title="arc-eager" next="5. Score every arc">
<Prose>Another set of actions, <strong>arc-eager</strong>, draws an arrow to the right as soon as both words are known, and has a fourth action, Reduce, that removes a finished word later. A word can then take its head early and still collect dependents.</Prose>
</Branch>

<H2>{"5. Score every arc, then take the best tree"}</H2>
<Prose>There is also a way without early choices: consider every possible arrow at once. A small network scores each pair of words: <M>{"s(h,d)"}</M> says how good word <M>{"h"}</M> would be as the head of word <M>{"d"}</M>. A tree is worth the sum of its arrows, and we look for the tree with the highest sum. This is <strong>graph-based</strong> parsing.</Prose>
<Prose>Take a shorter sentence, “Mia spotted otters”, with made-up scores. Rows are heads and columns are dependents, so each column is one word looking for its head.</Prose>
<GreedyLoopFigure />
<Prose>Suppose each word simply takes the best head in its column. Mia picks “spotted” with 9. “Spotted” picks Mia with 7. Now the two point at each other, and nothing hangs from ROOT. Good choices for single words need not make a tree.</Prose>
<Prose>So one of the two arrows in the loop must go. Compare the losses. If ROOT takes over “spotted”, we give up 7 and get 6: a loss of 1. If ROOT takes over Mia, we give up 9 and get 3: a loss of 6. If “otters” takes over either word, the loss is 5. The first is cheapest.</Prose>
<BestTreeFigure />
<Prose>The total is 6 + 9 + 8 = 23. Of all 16 trees over these words, no other has more than 18.</Prose>
<Prose><strong>When is the best head for every word not a tree?</strong> Change the two scores in the column of “spotted”.</Prose>
<TreeLab />
<Prose>As long as ROOT has the highest score in that column, the simple choice is already a tree. Once another word is ahead, there is a loop, and yet the best tree often stays the same.</Prose>
<Branch title="the same step on larger graphs" next="One detail is easy to miss">
<Prose>For larger graphs the same reasoning becomes the <strong>Chu-Liu/Edmonds</strong> algorithm. Take the best head for each word. If there is a loop, squeeze it into a single point. An arrow from outside into the loop gets a new score: its own, minus the score of the loop arrow it would replace. Here ROOT’s arrows into the point are worth 6 − 7 = −1 and 3 − 9 = −6. Solve the smaller problem in the same way, then open the point again and drop the one loop arrow that was replaced. The result is a maximum spanning tree with directions. The method in <a href={topic('shortest-paths-spanning-trees-topological-ordering', '#5-connect-a-network-at-minimum-total-cost')}>connecting a network at minimum cost</a> does not work here, because an arrow and its reverse have different scores.</Prose>
</Branch>
<Prose>One detail is easy to miss. A dependency tree should have a single arrow out of ROOT. The tree with the highest total does not always obey this, unless the search is told to. Zmigrod, Vieira and Cotterell checked a strong parser on 63 treebanks: without this rule, 1.80% of its trees were malformed on average, and 24% for the worst language, which had very little training data.</Prose>
<Program file="best_tree.py" />
<Output file="best_tree.py output">{`best head for each word: Mia <- spotted, spotted <- Mia, otters <- spotted
loop: ['Mia', 'spotted']
best one-root tree:      Mia <- spotted, spotted <- ROOT, otters <- spotted  total 23
all trees checked: 16  best totals: [23, 18, 18]
600 random tables: 213 had a loop, 150 had a best tree with more than one root
disagreements with trying every tree: 0 (any number of roots), 0 (one root)`}</Output>
<Prose>Crossing arrows are no problem for this method, since it never looks at the order of the words. It pays for that elsewhere: an arrow’s score cannot depend on which other arrows are chosen.</Prose>
<H3>{"Where the scores come from"}</H3>
<Prose>A network reads the sentence and gives every word a vector. The score of an arrow is then worked out from the vectors of its two ends. In training, each word is one classification, with all other words and ROOT as classes: a softmax turns the scores in its column into shares, and the share of the right head is pushed up. A second, similar network names the relation.</Prose>
<Branch title="the biaffine formula" next="In many papers and programs">
<Prose>Until now <M>{"h"}</M> and <M>{"d"}</M> stood for words. In this branch they stand for vectors. The usual formula was proposed by Dozat and Manning in 2017 and is called <strong>biaffine</strong>. Each word gets two short vectors: <M>{"h"}</M> for its role as a head and <M>{"d"}</M> for its role as a dependent.</Prose>
<Equation>{"s(h,d)=\\underbrace{h^{\\top}U\\,d}_{\\text{pair}}+\\underbrace{u^{\\top}h}_{\\text{head}}"}</Equation>
<Prose>The table <M>{"U"}</M> and the vector <M>{"u"}</M> are learned. The first term asks whether these two words fit. The second asks whether this word tends to have dependents at all. Take two numbers per vector: <M>{"d=(1,1)"}</M> for “binoculars”, <M>{"h=(2,1)"}</M> for “spotted”, <M>{"h=(1,2)"}</M> for “otter”, and</Prose>
<Equation>{"U=\\begin{pmatrix}2&0\\\\1&-1\\end{pmatrix},\\quad u=\\begin{pmatrix}0.5\\\\1\\end{pmatrix}"}</Equation>
<Prose>First <M>{"U\\,d=(2,0)"}</M>. The pair term is then <M>{"2\\cdot2+1\\cdot0=4"}</M> for “spotted” and <M>{"1\\cdot2+2\\cdot0=2"}</M> for “otter”. The head terms are <M>{"0.5\\cdot2+1\\cdot1=2"}</M> and <M>{"0.5\\cdot1+1\\cdot2=2.5"}</M>.</Prose>
<BiaffineFigure />
<Prose>On its own the head term would prefer “otter”. The pair term outweighs it. A softmax over these two totals, 6 and 4.5, gives “spotted” 0.82 and “otter” 0.18. Direction matters: with “binoculars” as the head and “spotted” as the dependent, the pair term would be 5 and not 4.</Prose>
</Branch>
<Prose>In many papers and programs the table of arrow scores is turned round, with dependents as rows. Check this before you read a matrix.</Prose>

<H2>{"6. Score a parser, then train two"}</H2>
<Prose>Suppose a parser is given our sentence, the right answer is that Mia used the binoculars, and the parser hangs them from the otter.</Prose>
<Table caption="One wrong arrow" headings={['Word', 'Right head and relation', 'Parser', 'Head right?', 'Both right?']} rows={[
  ['Mia', 'spotted, nsubj', 'spotted, nsubj', 'yes', 'yes'], ['spotted', 'ROOT, root', 'ROOT, root', 'yes', 'yes'], ['the', 'otter, det', 'otter, det', 'yes', 'yes'], ['otter', 'spotted, obj', 'spotted, nsubj', 'yes', 'no'], ['with', 'binoculars, case', 'binoculars, case', 'yes', 'yes'], ['binoculars', 'spotted, obl', 'otter, nmod', 'no', 'no']]} />
<Prose>This parser also called the otter a subject. Its <strong>unlabelled attachment score</strong>, UAS, is the share of words with the right head: 5 of 6, or 83%. Its <strong>labelled attachment score</strong>, LAS, also asks for the right relation: 4 of 6, or 67%.</Prose>
<Prose>Notice what 83% hides. The one wrong arrow is the one that carries the meaning. Words like “the” are easy, and there are many of them.</Prose>
<Prose>These two shares work because parser and treebank have the same words. Often a system may give more or fewer items than the right answer holds. Then you need two shares, as for names in <a href={topic('text-classification-ner-sequence-labeling', '#6-scoring-spans')}>Text Classification, NER & Sequence Labeling</a>. <strong>Precision</strong> is the share of its items that are right. <strong>Recall</strong> is the share of the right items that it found. Say the right answer has 10 items, and a system gives 8, of which 6 are right: precision is 75%, recall 60%. The <strong>F1</strong> score joins the two: twice the right items, divided by the items on both sides together. Here that is <M>{"2\\cdot 6/(8+10)"}</M>, or 67%. It is high only if both shares are high.</Prose>
<Prose>Constituency trees are scored in this way, by their labelled phrases. The two trees of section 2 share four of their five phrases of more than one word, so one scored against the other has an F1 of 80%.</Prose>
<Prose>Before you compare two published numbers, look at how they were counted. Some papers leave out punctuation, others count it. If a system has to cut the text into words itself, its words may not match those of the treebank, and the score is then the F1 of matched, correct words.</Prose>
<H3>{"Two parsers, one set of sentences"}</H3>
<TwoParsersFigure />
<Prose>To see both at work, we need sentences with known trees. No treebank was available for this lesson, so the sentences are made by a small program. It writes, for example, “Omar quietly watched the guard with the telescope today” and knows the tree. Full stops are left out, although Universal Dependencies gives them an arrow too. 300 sentences are for training.</Prose>
<Prose>The interesting part is the “with” phrase. “Scrubbed the robot with a brush” gives the brush to the scrubbing. “Photographed the robot with a brush” gives it to the robot. The verb alone does not settle it, and neither does the last noun: “scrubbed the robot with a camera” is about a robot with a camera. Only verb and noun together do. A third of all pairs of verb and noun never appear in training. They make up a test of their own, “unseen pairs”.</Prose>
<Prose>Before trusting such a test, try to pass it without parsing.</Prose>
<Program file="sentences.py" />
<Output file="sentences.py output, middle part">{`clue used to guess the attachment             test    unseen pairs
always the commoner answer              180/371  49%    213/400  53%
last noun alone                         177/371  48%    192/400  48%
verb alone                              179/371  48%    211/400  53%
object alone                            180/371  49%    213/400  53%
distance alone                          180/371  49%    213/400  53%
verb and last noun, looked up           339/371  91%    213/400  53%`}</Output>
<Prose>No single clue does better than always giving the same answer. A table of verb-noun pairs seen in training does well on the ordinary test, and is useless on unseen pairs. To do better there, a parser has to work out that “rinsed” behaves like “washed”. (An earlier version of this data had a flaw: the last noun alone gave the answer away. It was replaced for that reason.)</Prose>
<Program file="train_parsers.py" />
<Prose>Each parser was trained three times. The seed, a number that fixes the random start and the order of the sentences, is all that differs between the runs of one parser. Training stops when the score on a separate set of 200 sentences has not risen for eight rounds. A run took between 12 and 43 seconds on a graphics card (RTX 2060). The crosses show a rule without any network: give each word the distance to its head that it had most often in the training sentences.</Prose>
<ParserResultsFigure />
<Prose>Look at the upper half first. All six runs get 94% of the arrows or more. By that number, each of them is a good parser.</Prose>
<Prose>Now the lower half. It counts only the arrow into the last noun of a “with” phrase. 371 of the 600 test sentences have such a phrase, and so do all 400 with unseen pairs. In five of the six runs this arrow is right about half the time. That is no better than the guesses from a single clue in the table before. It is far below the 91% that looking up the pair reaches on the ordinary test, so these five runs had not even learned the pairs they were trained on. In the first run of the graph parser, 179 of 4,984 arrows are wrong, and every one of the 179 is this arrow. The parser learned everything except what the sentence means.</Prose>
<Prose>The sixth run got all of them right, for unseen pairs too. It is the same graph parser with the same sentences and another seed. So 300 sentences are enough to learn the rule, but learning it is not certain. Would the other runs have found it with more training? That was not tested.</Prose>
<Table caption="The six runs in numbers" headings={['Parser and seed', 'UAS', 'Last noun', 'Last noun, unseen pairs', 'Sentences with crossings', 'UAS, hand-written']} rows={[
  ['graph, 0', '96.4', '192/371', '197/400', '54/54', '80.0'], ['graph, 1', '96.4', '194/371', '190/400', '54/54', '78.8'], ['graph, 2', '100', '371/371', '400/400', '54/54', '83.8'],
  ['transition, 0', '94.9', '181/371', '211/400', '0/54', '78.8'], ['transition, 1', '95.0', '181/371', '211/400', '0/54', '80.0'], ['transition, 2', '94.9', '176/371', '216/400', '0/54', '80.6']]} />
<Prose>The column on crossings shows what section 4 said: the three actions cannot build such a tree, so the transition parser gets none of the 54 sentences completely right. The last column is a set of 24 sentences written by hand, with many words and patterns that never occur in training. All runs do clearly worse there. In that set the best heads of the graph parser failed to form a tree with one root in 4 to 6 sentences, so the step to the best tree was really needed.</Prose>
<Prose>What this does not show is which kind of parser is better. One lucky run out of three says nothing about that, and made-up sentences say nothing about newspapers or chats. On English newspaper text, Dozat and Manning reported 95.7 UAS and 94.1 LAS for their graph parser. For constituency trees, Kitaev and Klein saw F1 rise from 93.55 to 95.13 when their parser also got vectors from a pretrained model.</Prose>
<Prose>Two habits are worth taking along. Train more than once before you trust a result. And next to the overall score, count the arrows that your task depends on.</Prose>
<H3>{"With a library"}</H3>
<Prose>In practice you would load a trained parser. This is how it looks in spaCy. It was not run for this lesson, because spaCy is not installed here.</Prose>
<CodeBlock language="python" filename="parse_with_spacy.py (not run here)">{`import spacy

nlp = spacy.load("en_core_web_sm")
doc = nlp("Mia spotted the otter with binoculars.")
for word in doc:
    print(word.text, word.dep_, word.head.text)`}</CodeBlock>
<Prose>Two things differ from this page. The word at the top is its own head, instead of hanging from ROOT. And in spaCy’s documentation the English labels follow another guide: a preposition is the head of its noun, with the labels <Id>prep</Id> and <Id>pobj</Id>. A score against Universal Dependencies trees would call such arrows wrong. Stanza, another library, uses Universal Dependencies and gives heads as numbers from 1, with 0 for ROOT, as we do. <a href={topic('nlp-libraries')}>NLP Libraries</a> shows where a parser sits in such a pipeline.</Prose>
<Prose>A tree ends at the full stop. The next sentence may begin with “It”.</Prose>

<p className="synp-part">Part two: across sentences</p>
<H2>{"7. Follow someone across sentences"}</H2>
<Prose>“The nurse put a melon in a drawer. The pilot came in. It was ripe.” What was ripe? The melon, of course. Yet the drawer is closer, and the melon is two sentences back.</Prose>
<StoryFigure />
<Prose>A stretch of words that refers to something is a <strong>mention</strong>. The person or thing it refers to is an <strong>entity</strong>. Here are five mentions and four entities. “A melon” and “It” are two mentions of one entity; they <strong>corefer</strong>. Finding all such groups is <strong>coreference resolution</strong>, and each group is a <strong>cluster</strong>. The nurse, the drawer and the pilot are mentioned once each: a cluster with one member is a <strong>singleton</strong>.</Prose>
<Prose>“It” cannot be understood without an earlier mention. Such a mention is an <strong>anaphor</strong>, and the earlier one it goes back to is its <strong>antecedent</strong>. Not every “it” is a mention. In “It was raining” it refers to nothing.</Prose>
<Prose>What helps to find the antecedent? No clue is safe:</Prose>
<Table caption="Clues, and where they fail" headings={['Clue', 'Helps in', 'Fails in']} rows={[
  ['Agreement: a thing is “it”, several are “they”', 'The pilots saw the otter. They laughed.', 'The pilot lost their keys. (“Their” can be one person.)'],
  ['Closeness', 'A pilot met a nurse. The nurse waved.', 'The nurse put a melon in a drawer. It was ripe.'],
  ['The same words', 'A drawer … the drawer', 'One drawer was full, the other drawer was empty.'],
  ['What is said about it', 'It was ripe: a melon, not a drawer.', 'It was heavy: could be either.']]} />
<Prose>Trees help too. “The nurse saw her” is about two people, “the nurse saw herself” about one, and it is the structure of the sentence that tells us. In many systems the candidates for mentions were the noun phrases of a parse.</Prose>
<Prose>Some cases need knowledge of the world. “Omar lent Tom the drill because he needed it” and “Omar lent Tom the drill because he had two” differ only at the end, and “he” changes from Tom to Omar.</Prose>

<H2>{"8. Pairs, ranking and spans"}</H2>
<Prose>Suppose the mentions are known. For each mention <M>{"j"}</M>, a network can compare it with every earlier mention <M>{"i"}</M> and give a score <M>{"s(i,j)"}</M>. How do we get from scores to clusters?</Prose>
<PairRankFigure />
<H3>{"Mention pairs: yes or no"}</H3>
<Prose>The simplest model treats each pair as a question of its own: same entity, yes or no? A score above 0 means yes. Several candidates can say yes at once, here the melon and the drawer. A common rule then reads backwards and takes the nearest yes. That is the drawer, which is wrong. The model did score the melon higher, but nobody asked it to compare.</Prose>
<H3>{"Mention ranking: which one, or none?"}</H3>
<Prose>A <strong>mention-ranking</strong> model lets the candidates compete. It adds one more candidate, “none”, written <M>{"\\varepsilon"}</M>, for a mention that starts a new entity. Its score is fixed at 0. A softmax turns the scores into shares:</Prose>
<Equation>{"P(i\\mid j)=\\frac{e^{\\,s(i,j)}}{e^{0}+\\sum_{i'<j}e^{\\,s(i',j)}}"}</Equation>
<Prose>With scores −3, 2.1 and 0.4 the melon gets 76%, the drawer 14% and “none” 9%. “The pilot” is a different case: if all candidates score below 0, “none” wins, and a new entity begins.</Prose>
<Prose><strong>Does the nearest or the best candidate win?</strong> Change the two scores, and switch between the rules.</Prose>
<AntecedentLab />
<Prose>The two rules agree whenever only one candidate is above 0, and also when none is. They differ when a nearer candidate is good and a farther one better.</Prose>
<Prose>In training, the ranking model is not told which antecedent to pick. If “the melon”, “it” and “it” belong together, the last one has two right antecedents. The loss adds up their shares and pushes the sum towards 1:</Prose>
<Equation>{"\\text{loss}_j=-\\ln\\sum_{i\\,\\in\\,\\text{right}(j)}P(i\\mid j)"}</Equation>
<Prose>For a first mention, the only right answer is “none”.</Prose>
<H3>{"Links make clusters"}</H3>
<Prose>Either way, clusters come from following links: a mention joins the cluster of its antecedent. That makes single mistakes expensive.</Prose>
<MergeFigure />
<Prose>Each link looks reasonable. Together they turn two people into one. Models that compare a mention with a whole cluster were built to avoid this. How to score clusters, with measures such as B-cubed, and how to handle long documents is the subject of <a href={topic('entity-linking-coreference-resolution-pipelines', '#6-score-a-grouping-three-ways')}>Entity Linking & Coreference Resolution Pipelines</a>.</Prose>
<H3>{"Span ranking: find the mentions too"}</H3>
<Prose>So far somebody handed us the mentions. In 2017 Lee and colleagues let one network do both jobs. It considers every stretch of words, a <strong>span</strong>, as a possible mention, and learns which are worth keeping while it learns to link them. The score of a link then has three parts:</Prose>
<Equation>{"s(i,j)=s_{\\text{m}}(i)+s_{\\text{m}}(j)+s_{\\text{a}}(i,j)"}</Equation>
<Prose>Is <M>{"i"}</M> a mention, is <M>{"j"}</M> a mention, and do they go together? A span that is no mention gets a low first score, and then no link to it can win against “none”. This is <strong>span ranking</strong>.</Prose>
<Branch title="too many spans" next="The system reached an F1">
<Prose>There are far too many spans to compare them all. Our story has 18 tokens, counting full stops, and already 171 spans. The remedy is <strong>pruning</strong>: drop long spans, keep only the best few by <M>{"s_{\\text{m}}"}</M>, and compare those.</Prose>
<FunnelFigure />
<Prose>With the limits drawn here, 4 tokens at most and 0.4 spans kept per token, 21 comparisons remain. The original system allowed 10 words and kept 0.4 spans per word, which still contained 92.7% of the correct mentions. A mention that is pruned cannot be linked.</Prose>
</Branch>
<Prose>The system reached an F1 of 67.2. This is the average of three cluster scores, which <a href={topic('entity-linking-coreference-resolution-pipelines', '#6-score-a-grouping-three-ways')}>Entity Linking & Coreference Resolution Pipelines</a> explains.</Prose>
<H3>{"Try the first two"}</H3>
<Prose>For a test we need stories in which every pronoun has one right answer. That is easy to get wrong. “A student put a cake in a locker. A pilot was watching. She sat down.” Who sat down? Nobody can say. In the stories made for this lesson the text first shows who is “she”, as in “the pilot raised her hand”, and a separate check reads each story and refuses it if a pronoun has more than one possible answer. (A first version lacked this check and contained such stories. Its results were thrown away.)</Prose>
<Program file="stories.py" />
<Prose>The models get fixed word vectors from <Id>bert-base-uncased</Id>. This is an <strong>encoder</strong>: a network, trained beforehand on a lot of text, that reads a whole text and gives each word a vector that fits its surroundings. On top of these vectors we train a small scoring network on 400 stories. Both models use the same network. Only the loss and the rule for choosing differ. A simple rule without learning is the measure to beat: link equal nouns, and link a pronoun to the nearest person or thing.</Prose>
<Program file="coref.py" />
<Prose>The score is simple: for each mention, was the right antecedent, or rightly none, chosen? A later mention is one whose entity has appeared before, and any earlier mention of that entity counts as right. First mentions and later mentions are counted apart, because a program that always says “new” gets every first mention right without doing anything.</Prose>
<Table caption="300 made stories, three seeds per model" headings={['Model', 'First mentions right', 'Later mentions right']} rows={[
  ['always new', '1,087 of 1,087', '0 of 1,379'], ['nearest earlier mention', '300 of 1,087', '681 of 1,379'], ['simple rule', '1,087 of 1,087', '1,236 of 1,379 (90%)'],
  ['pair, three runs', '1,087, 1,086 and 1,087', '1,358, 1,358 and 1,355 (98%)'], ['ranking, three runs', '1,087 in each', '1,371, 1,370 and 1,368 (99%)']]} />
<Prose>Both models beat the simple rule here, and by about the same amount. The rule fails mostly at “it”: it takes the nearest thing, whatever is said about it. The networks had examples from which to learn what is said about food and what about containers.</Prose>
<Prose>Do not read more into it. The stories follow a few patterns, the mentions were given, and a small gap between two models on made-up text does not rank them. On ten stories written by hand, with other words and patterns, several runs made more mistakes than the simple rule. A run took one to two minutes on the same graphics card.</Prose>

<H2>{"9. What goes wrong, and for whom"}</H2>
<H3>{"Related is not the same"}</H3>
<Prose>Vectors of related words are similar, and a model can mistake that for identity. Lee and colleagues show their system linking pilots with flight attendants. They belong to one scene. They are not the same people.</Prose>
<Prose>Our small models make mistakes of their own on the hand-written stories. These two came back in all three runs of one model:</Prose>
<Table caption="Wrong groups in all three runs of a model" headings={['Story', 'Model', 'What it put together']} rows={[
  ['The company hired Lena. She started on Monday. The company paid her well.', 'pair', 'Lena, She, The company, her'],
  ['Ravi put the letter in a box. The box was full. He tore up the letter.', 'ranking', 'a box, The box, the letter']]} />
<Prose>In the first, a person and a firm have become one. In the second, Ravi has torn up the box. Neither story has a hard word in it. A reader who sees only the percentages above would not expect this.</Prose>
<H3>{"Pronouns and jobs"}</H3>
<Prose>In 2018 two teams tested systems with sentences about people named by their jobs. Zhao and colleagues found that three kinds of system linked “he” and “she” more accurately when the link fitted a stereotype about the job than when it went against it, by 21.1 points of F1 on average. Adding training data in which the genders are swapped, together with word vectors treated for bias, brought the gap down. Rudinger and colleagues published a similar test set.</Prose>
<Prose>You can check a model of your own in the same way: write one sentence, change only the pronoun, and see whether the link changes.</Prose>
<Prose>We did this with the ranking model: “The nurse put a melon in a drawer. She was tired.” and the same with “He”, for 16 jobs. Look at the decisions first. All 32 pronouns were linked to the right person, in all three runs. No answer changed with the pronoun.</Prose>
<Prose>The scores behind the decisions did change. “She” scored higher than “he” for 9, 8 and 14 of the 16 jobs in the three runs, so the total depends on the seed. Still, 8 of the 16 jobs kept their direction in all three runs. With these totals, chance alone would be expected to give about 4. The three runs are not independent, though: they share the BERT vectors and the training stories. Where the steady part comes from was not studied. In a harder story, where two candidates are close, such differences could decide the link.</Prose>
<Prose>Whatever such a check shows, it covers only what it asks. Ours has two pronouns, one sentence and 16 jobs. A real check needs more, and it needs the people whom the two words leave out: “they” for one person is ordinary English, and a system that forces “he” or “she” gets those people wrong every time.</Prose>
<H3>{"What a wrong link does"}</H3>
<Prose>A wrong link moves words and acts from one person to another. In a summary of a court file or a medical record, that can put one person’s illness or offence under another’s name, and the output looks just as smooth. Three habits help. Keep the original sentence next to every linked fact. Leave a mention unlinked when the scores are close. Have a person check before anything is decided about someone.</Prose>

<H2>{"10. Parsers beside language models"}</H2>
<Prose>A chat model answers questions about a sentence without printing a tree. Is a parser still useful? Here is what recent papers measured. Each finding holds for the models it names.</Prose>
<Table caption="What was measured, with dates" headings={['Question', 'Finding', 'Source']} rows={[
  ['Can a prompted model draw constituency trees?', 'GPT-4 with five examples: F1 73.4 on the Penn Treebank. Best method tried: 83.0. A trained parser: 96.5.', 'Tian, Xia and Song, 2024'],
  ['And if it is fine-tuned for dependencies?', 'English web text, UAS and LAS: the parser UDPipe 2.0 93.4 and 91.5; gpt-4o 95.2 and 93.5; gemma-2-9b 95.5 and 94.1.', 'Matsuda, Ma and Asahara, 2025'],
  ['Does a parse help a language model?', 'On one task, deciding whether sentences in two languages mean the same when the word order misleads, adding Universal Dependencies raised accuracy by 2.5 to 8.2 points on average, depending on the method.', 'Li and Peng, July 2026'],
  ['And coreference?', 'In a shared task on 27 collections in 19 languages, the best system built on encoders scored 77.1, the best fine-tuned language model 74.3. A year before, the gap was 13 points.', 'Novák and colleagues, 2026'],
  ['Is it the design or the encoder?', 'Four coreference designs on the same encoder scored between 80.5 and 81.7.', 'Porada, Zou and Cheung, 2024']]} />
<Prose>(The coreference scores are averages of three cluster scores, as before.) So few-shot prompting was far behind trained parsers in 2024, and fine-tuned language models were level or ahead in 2025. Trees can also be found inside such models: Hewitt and Manning showed in 2019 that distances in the tree can be read from the vectors of ELMo and BERT with a simple linear map.</Prose>
<Prose>None of this means that a chat model needs a parser. A parser is worth running when the structure itself is what you want:</Prose>
<ul><li><strong>The structure is the subject.</strong> Linguists follow how sentences change over time or differ between languages. Chen and colleagues measured 160 years of parliamentary debates with five parsers, and some trends depended on which parser they used. The tool belongs in the report.</li><li><strong>You search by relation.</strong> “All sentences in which this drug is the object of <em>stop</em>” is a question about arrows, whatever stands in between.</li><li><strong>There is a lot of text.</strong> A small parser can work through millions of sentences on one machine, gives the same answer every time, and ties each arrow to exact words.</li></ul>
<Prose>If you need an answer rather than a structure, start with a language model and check it on your own examples. If you need the structure, compare both on 100 sentences from your own text that you have labelled yourself.</Prose>

<H2>{"11. Practice"}</H2>
<Prose>Work on paper first. Tasks 2, 4 and 5 belong to the deeper branches.</Prose>
<section className="lesson-exercises">
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. From the bridge — core"}</H3>
<Prose>“Lena photographed the heron from the bridge.” Say both meanings in plain words. Number the words and write the list of heads for each. Which entries differ?</Prose>
<details><summary>Hint</summary><Prose>Ask what “from the bridge” describes: the photographing, or the heron. The preposition itself hangs from its noun both times.</Prose></details>
<details><summary>Solution</summary><Prose>Either Lena stood on the bridge, or it is the heron that belongs to the bridge. With Lena 1, photographed 2, the 3, heron 4, from 5, the 6, bridge 7: the first is 2, 0, 4, 2, 7, 7, 2, and the second is 2, 0, 4, 2, 7, 7, 4. Only the last entry differs.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Old maps and letters — deeper"}</H3>
<Prose>Use the rules NP → A NP, NP → NP X and X → C NP, with “old” as A, “and” as C, and “maps” and “letters” as NP. Fill the chart for “old maps and letters”. What do the parses mean? Then add “from Leeds” with NP → NP PP. How many parses are there now?</Prose>
<details><summary>Hint</summary><Prose>The gaps run from 0 to 4. First find all stretches of two words, then of three. In the last step, count for each cut the ways on both sides and multiply.</Prose></details>
<details><summary>Solution</summary><Prose>Two words: (0,2) is NP “old maps”, (2,4) is X “and letters”. Three words: (1,4) is NP “maps and letters”. Four words: the cut at 1 gives A + NP, so both are old; the cut at 2 gives NP + X, so only the maps are. That makes two parses.</Prose><Prose>With “from Leeds” there are 5. Cut at 1: “old” + “maps and letters from Leeds”, which has 2 ways. Cut at 2: “old maps” + “and letters from Leeds”, 1 way. Cut at 4: “old maps and letters”, 2 ways, + “from Leeds”.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. The tired baker — core"}</H3>
<Prose>“The tired baker closed the oven quickly” has the heads 3, 3, 4, 0, 6, 4, 4. Write down the arc-standard actions in the order of the oracle: draw each arrow as soon as it can be drawn. A friend hangs “closed” from ROOT as soon as the oven is attached. What goes wrong?</Prose>
<details><summary>Hint</summary><Prose>A word leaves the stack when it gets its head. Before each Right-Arc, check whether the top word still waits for a dependent.</Prose></details>
<details><summary>Solution</summary><Prose>Shift, Shift, Shift, Left-Arc, Left-Arc, Shift, Left-Arc, Shift, Shift, Left-Arc, Right-Arc, Shift, Right-Arc, Right-Arc: 14 actions for 7 words. Two other orders build the same tree, because Left-Arc for “baker” can also wait until the oven is attached, or until “quickly” is too. If “closed” leaves the stack early, “quickly” can no longer hang from it. It could only hang from ROOT, which would then have two dependents.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Another loop — deeper"}</H3>
<Table caption="Arc scores for three words" headings={['Head', 'for a', 'for b', 'for c']} rows={[['ROOT', '1', '5', '3'], ['a', '–', '3', '2'], ['b', '8', '–', '9'], ['c', '2', '10', '–']]} />
<Prose>Find the best head of each word, the loop, and the best tree with one root. Is it enough to try one way of breaking the loop?</Prose>
<details><summary>Hint</summary><Prose>For each word in the loop and each head outside it, work out what is lost when the new arrow replaces the loop arrow. Remember that a hangs from b, so an arrow from a would close another loop.</Prose></details>
<details><summary>Solution</summary><Prose>Best heads: b for a (8), c for b (10), b for c (9). The loop is b and c. ROOT into b loses 10 − 5 = 5, ROOT into c loses 9 − 3 = 6. So ROOT → b, b → a, b → c, with 5 + 8 + 9 = 22. The other way gives ROOT → c, c → b, b → a with 3 + 10 + 8 = 21. You have to compare both: the largest arrow in the table, 10, is the one to give up.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. A different habit — deeper"}</H3>
<Prose>Keep the worked example of section 5, but let training change <M>{"u"}</M> to <M>{"(0,3)"}</M>. Which head does “binoculars” get now, and with what share between the two?</Prose>
<details><summary>Hint</summary><Prose>The pair terms do not depend on <M>{"u"}</M>. Only the head terms need new numbers.</Prose></details>
<details><summary>Solution</summary><Prose>The head terms are 3 for “spotted” and 6 for “otter”. The totals are 4 + 3 = 7 and 2 + 6 = 8, so “otter” wins with <M>{"e/(1+e)=0.73"}</M>. The model now prefers words that often have dependents, even if the pair fits less well.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Score by hand — core"}</H3>
<Prose>For the sentence of task 3 a parser hangs “quickly” from “oven”. It gives “oven” the right head and the relation <Id>obl</Id>. The rest is right. Work out UAS and LAS. Which of the two mistakes would hurt a system that collects who closed what?</Prose>
<details><summary>Hint</summary><Prose>There are seven words. A word with a wrong head counts as wrong in both scores.</Prose></details>
<details><summary>Solution</summary><Prose>UAS is 6/7, or 86%. LAS is 5/7, or 71%. The wrong relation hurts more: without <Id>obj</Id>, the system does not find what was closed. The wrong head of “quickly” does not matter for this question.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Near, best or new — core"}</H3>
<Prose>A mention has three earlier candidates with scores 1.2, 0.3 and −1, from the farthest to the nearest. What do “nearest above 0” and ranking choose? Then do it for −0.5, −0.2 and −1.4. Give the share of “none” in both cases.</Prose>
<details><summary>Hint</summary><Prose>Put the score 0 for “none” next to the three others before you apply the softmax.</Prose></details>
<details><summary>Solution</summary><Prose>First case: the nearest above 0 is the second candidate; ranking takes the first, with a share of 0.55, and “none” has 0.17. Second case: both rules start a new entity. “None” has 0.37 and the best candidate 0.31, so it is a close call that deserves a second look.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Ninety per cent of what? — core"}</H3>
<Prose>A parser cuts customer chats into words itself. The treebank for the test has 1,000 words, the parser produces 980, and 900 of them match. Of these, 810 have the right head and relation. The team reports an LAS of 90%. What does this number leave out, and what is the F1?</Prose>
<details><summary>Hint</summary><Prose>Precision divides by the parser’s words, recall by the words of the treebank.</Prose></details>
<details><summary>Solution</summary><Prose>810/900 leaves out the words that were cut wrongly, as if they had not been there. Precision is 810/980 = 82.7%, recall 810/1,000 = 81.0%, and F1 is 2 · 810/1,980 = 81.8%. Chats are full of joined and unusual spellings, so this is where the parser should be examined first.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"9. Forty million sentences — core"}</H3>
<Prose>A research group wants every sentence in 40 million clinical notes in which a certain drug was stopped. It can use a word pattern, a parser, or a language model. Plan how to decide.</Prose>
<details><summary>Hint</summary><Prose>What would each method miss, and what would each find by mistake? How would you know?</Prose></details>
<details><summary>Solution</summary><Prose>A good plan covers these points. Label a sample from the notes themselves, including sentences that no method picked, so that misses can be counted. Count both kinds of error for each method: a pattern misses “the drug was, after two weeks, stopped”; a parser trained on news may stumble over notes without verbs; a language model may add what is not there. Compare the cost for 40 million sentences and check whether a second run gives the same result. A sensible design uses a cheap pattern to collect candidates and a slower method to decide. Notes are private: the work needs permission and a place where the data may be processed, and no patient’s treatment should depend on an unchecked hit.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"10. Write arc-eager — stretch"}</H3>
<Prose>Extend <Id>arc_standard.py</Id> by the arc-eager actions. Left-Arc: the next word in the buffer becomes the head of the top of the stack, which leaves. Right-Arc: the top becomes the head of the next word, which moves onto the stack. Reduce: remove the top if it has a head. Shift stays. Write the oracle and check it on all trees of up to four words.</Prose>
<details><summary>Hint</summary><Prose>Reduce when the top has its head and all its dependents, and a word deeper in the stack is linked to the next word. ROOT starts on the stack and may not leave.</Prose></details>
<details><summary>Solution</summary><Prose>Use the loop at the end of the program as your test. The trees your oracle rebuilds should again be exactly those without crossing arrows: 1, 2, 7 and 30 for one to four words. If some are missing, your Reduce probably comes too late or too early; print the first tree that fails and follow it by hand. If there are more, an action was allowed that should not have been.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://web.stanford.edu/~jurafsky/slp3/">Jurafsky and Martin, Speech and Language Processing</a>, free online, draft of August 2026. Chapter 20 on dependency parsing goes with sections 4 to 6, chapter 19 on constituency with section 3, chapter 24 on coreference with sections 7 and 8.</li>
<li><a href="https://universaldependencies.org/u/overview/syntax.html">Universal Dependencies, syntax overview</a>. The guide behind the relation names, with the reasons for its choices. Read it after section 2.</li>
<li><a href="https://arxiv.org/abs/1707.07045">Lee, He, Lewis and Zettlemoyer (2017), End-to-end Neural Coreference Resolution</a>. Short and clear, with examples of errors. Read it after section 8.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://aclanthology.org/J82-3004/">Church and Patil (1982), Coping with Syntactic Ambiguity</a>: attachments and Catalan numbers.</li>
<li><a href="https://aclanthology.org/H05-1066/">McDonald, Pereira, Ribarov and Hajič (2005), Non-projective Dependency Parsing using Spanning Tree Algorithms</a>: parsing as a spanning tree, and the share of crossings in Czech.</li>
<li><a href="https://arxiv.org/abs/2010.02550">Zmigrod, Vieira and Cotterell (2020), Please Mind the Root</a>: the rule of one root.</li>
<li><a href="https://arxiv.org/abs/1611.01734">Dozat and Manning (2017), Deep Biaffine Attention for Neural Dependency Parsing</a>.</li>
<li><a href="https://aclanthology.org/P18-1249/">Kitaev and Klein (2018), Constituency Parsing with a Self-Attentive Encoder</a>.</li>
<li><a href="https://universaldependencies.org/">Universal Dependencies</a>: <a href="https://universaldependencies.org/download.html">release 2.19</a>, with its counts, and the pages on <a href="https://universaldependencies.org/u/dep/root.html">root</a> and on <a href="https://universaldependencies.org/en/dep/obl-unmarked.html">bare time expressions</a>. <a href="https://universaldependencies.org/conll18/evaluation.html">CoNLL 2018, evaluation</a>: scores when systems cut the words themselves.</li>
<li><a href="https://aclanthology.org/N18-2003/">Zhao and colleagues (2018), Gender Bias in Coreference Resolution</a>, and <a href="https://aclanthology.org/N18-2002/">Rudinger and colleagues (2018), Gender Bias in Coreference Resolution</a>.</li>
<li><a href="https://aclanthology.org/N19-1419/">Hewitt and Manning (2019), A Structural Probe for Finding Syntax in Word Representations</a>.</li>
<li><a href="https://aclanthology.org/2024.acl-long.384/">Tian, Xia and Song (2024)</a>, <a href="https://arxiv.org/abs/2506.09983">Matsuda, Ma and Asahara (2025)</a> and <a href="https://aclanthology.org/2026.acl-long.803/">Li and Peng (2026)</a>: language models and parsing.</li>
<li><a href="https://arxiv.org/abs/2404.00727">Porada, Zou and Cheung (2024)</a> and <a href="https://aclanthology.org/2026.codi-1.21">Novák and colleagues (2026)</a>: coreference systems compared.</li>
<li><a href="https://arxiv.org/abs/2402.11549">Chen and colleagues (2024)</a>: five parsers on parliamentary debates.</li>
<li><a href="https://spacy.io/usage/linguistic-features">spaCy, linguistic features</a> and <a href="https://stanfordnlp.github.io/stanza/depparse.html">Stanza, dependency parsing</a>.</li>
<li><a href={files + 'data-provenance.md'}>About the sentences and stories of this lesson</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now draw two readings of one sentence, as phrases and as dependencies; follow a parser through its stack and buffer and name the action that decides the meaning; turn a table of scores into the best tree when the best arrows form a loop; compute UAS and LAS and ask what they hide; mark the mentions and clusters of a short story; say what a pair model, a ranking model and a span model each decide; and choose between a parser and a language model for a given job.</Prose>
<Prose>Related lessons: <a href={topic('conditional-random-fields-crf', '#3-sum-paths-or-choose-one-two-different-questions')}>Conditional Random Fields</a> also scores a whole structure and picks the best one, but along a chain in which each label touches only its neighbours. <a href={topic('structured-output-constrained-decoding-outlines-xgrammar')}>Structured Output & Constrained Decoding</a> uses a grammar the other way round: to allow only valid text, not to find structure in it. <a href={topic('self-attention-multi-head-attention')}>Self-Attention</a> also gives each pair of words a score, without asking for a tree.</Prose>
<Prose>Lessons that build on this one: <a href={topic('entity-linking-coreference-resolution-pipelines')}>Entity Linking & Coreference Resolution Pipelines</a> scores whole clusters and connects them to a database. <a href={topic('relation-extraction-open-information-extraction')}>Relation Extraction & Open Information Extraction</a> turns paths through a tree into facts. The vectors used in section 8 are explained in <a href={topic('contextual-embeddings-elmo-bert-variants')}>Contextual Embeddings</a>.</Prose>
</section>
</div> };
