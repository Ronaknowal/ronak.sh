import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { BarsFigure, CasesFigure, ClaimFigure, ConflictFigure, LinkFigure, PhraseFigure, ReadingFigure, SchemaFigure } from '../../components/lesson-labs/knowledge-graph-reading-flow/IkFigures.jsx';
import { AuditLab, ClockLab, LinkLab } from '../../components/lesson-labs/knowledge-graph-reading-flow/IkLabs.jsx';
import { Table } from '../../components/lesson-labs/knowledge-graph-reading-flow/IkShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/knowledge-graphs/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
/* A branch of several blocks. It has a heading, says where the short route goes on, and has a visible end. */
const Branch = ({ title, next, children }) => <section className="ikgr-branch" aria-label={`Deeper branch: ${title}`}><p className="ikgr-branch-head"><strong>Deeper branch: {title}.</strong> On a first pass, go on after the line that closes this branch, at “{next}”.</p>{children}<p className="ikgr-branch-end">End of the deeper branch.</p></section>;
const topic = (id, hash = '') => `/learn/topic/${id}${hash}`;

export const sections = [["1-a-claim-is-what-one-text-says", "1. A claim is what one text says"], ["2-decide-what-may-be-stored", "2. Decide what may be stored"], ["3-give-each-fact-a-start-and-an-end", "3. Give each fact a start and an end"], ["4-several-texts-one-fact", "4. Several texts, one fact"], ["5-one-wrong-link-many-wrong-answers", "5. One wrong link, many wrong answers"], ["6-ask-and-show-the-evidence", "6. Ask, and show the evidence"], ["7-check-the-graph-and-answer-to-the-people-in-it", "7. Check the graph, and answer to the people in it"], ["8-practice", "8. Practice"], ["further-learning", "Further learning"], ["technical-references", "Technical references"], ["readiness-and-next-study", "Readiness and next study"]];

export default { title: 'Information Extraction & Knowledge Graphs', readTime: '~55 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="ikgr-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Names linked to entries, as in Entity Linking & Coreference Resolution Pipelines; relations read from a sentence, as in Relation Extraction & Open Information Extraction; tables, keys and joins, as in SQL, Relational Data & Transactions for ML.">Turn what many texts say into facts with dates and sources, notice when the texts disagree, follow a mistake to the answers it spoils, and check how much of the result is right.</LessonIntro>

<Prose opening="exploration">In each lab, change one control at a time and read the line of text below the drawing or the controls.</Prose>
<Prose opening="route">For a first pass, read sections 1 to 7 and practice 1 to 5. Skip the three parts marked “Deeper branch” in sections 2, 4 and 7.</Prose>

<Prose>Seven short texts from two years mention a Maya Chen. When did Maya Chen start at Northwind Bank, and where does Maya Chen work now?</Prose>
<Table caption="Seven texts in the order of their dates" headings={['Text', 'Date', 'Source', 'Words']} rows={[
['d1', '10 June 2023', 'Cedar Labs staff page', 'Maya Chen joined Cedar Labs in 2019.'],
['d2', 'Tuesday 5 March 2024', 'Harbour Post', 'Maya Chen left Cedar Labs in Porto for a job at Northwind Bank.'],
['d3', 'Wednesday 13 March 2024', 'Trade Letter', 'Maya Chen started at Northwind Bank last week.'],
['d4', '14 March 2024', 'City Digest', 'Maya Chen started at Northwind Bank last week, the Trade Letter reports.'],
['d5', '20 April 2024', 'Northwind Bank staff page', 'Maya Chen, our head of data, has been with Northwind Bank since 1 April 2024.'],
['d6', '18 May 2024', 'concert programme', 'Maya Chen, violin, has played with the Porto Quartet since 2016.'],
['d7', '2 September 2025', 'Harbour Post', 'Maya Chen, formerly of Northwind Bank, now works at Tidal Works.']]} />
<Prose>Two of these texts disagree about the start. One is a copy. One ends a job without a date. And one is about somebody else with the same name. A person sorts this out while reading. This lesson makes a program do it, and say where it cannot.</Prose>
<Prose>Every person, firm and text here is invented. A language model wrote them for this lesson.</Prose>

<H2>{"1. A claim is what one text says"}</H2>
<ClaimFigure />
<Prose>Text d2 says two things about the data manager. Each is an arrow from one entry to another: a <strong>first entry</strong>, a relation and a <strong>second entry</strong>. Finding the names is known from <a href={topic('text-classification-ner-sequence-labeling')}>Text Classification, NER & Sequence Labeling</a>, choosing their entries from <a href={topic('entity-linking-coreference-resolution-pipelines')}>Entity Linking & Coreference Resolution Pipelines</a>, and reading the relation from <a href={topic('relation-extraction-open-information-extraction')}>Relation Extraction & Open Information Extraction</a>. We take these steps as done and right, until section 5 breaks one.</Prose>
<Prose>What one text says is a <strong>claim</strong>. We store it with the text, the words and the date of the text. What we conclude from all claims together is a <strong>fact</strong>. Entries joined by such facts are a <strong>knowledge graph</strong>.</Prose>
<Prose>Keep three things apart. A text states something. Our graph holds something. And something is true. Text d3 may be wrong, and our graph may misread a text that is right. If we keep only the facts, we can no longer find out which of the two happened. So claims are kept as they are, and facts are computed from them.</Prose>
<Prose>The claim about the bank is weak. “For a job at” names the new employer and no start. The guide in Relation Extraction counted such a job at once, because it only asked which relation a sentence states. Here we also ask on which days it holds, and the text does not even say that the job has begun. So we keep the relation, store it with “start not stated” and do not guess.</Prose>
<Prose>“Joined”, “started at” and “has been with” all point from a person to an employer. Are they one relation or three?</Prose>

<H2>{"2. Decide what may be stored"}</H2>
<SchemaFigure />
<Prose>A <strong>schema</strong> lists the types of entries and the relations between them. For each relation it says which types it may join, whether it can change, and how many can hold at once. A person may have several jobs, so <Id>works_for</Id> allows <strong>several at a time</strong>. An organisation has one leader, so <Id>leads</Id> allows <strong>one at a time</strong>.</Prose>
<Prose>These numbers decide what counts as a conflict. If two people are named as head of Cedar Labs on the same day, something is wrong. If one person has two employers on the same day, nothing need be. A schema that allows only one job would delete true second jobs. That is a decision about the world, and somebody has to make it.</Prose>
<Prose>Next, each phrase gets a relation. This table is a <strong>phrase map</strong>.</Prose>
<PhraseFigure />
<Prose>“Is linked with” fits no relation. It could mean a contract, an owner or a friendship. We do not press it into the nearest relation. We <strong>set it aside</strong>, with its text, and count the pile. Of the 53 claims in this lesson’s 30 texts, 4 are set aside. If the pile grows, the schema is too small for the texts.</Prose>
<Prose>A phrase map must also read what a phrase does not say. “Cedar Labs in Porto” in d2 is not stored as <Id>based_in</Id>, because that relation means the head office, and the text does not say so. And “will join” is a plan, not a job.</Prose>
<FlowCheck prompt="A schema says that an organisation is based in one city at a time. Two texts of the same week give Lyon and Turku. Is this a conflict? What if the relation were called has_office_in?"><Prose>With based_in, one city at a time, the two cannot both be right on one day, unless the firm moved between them. With has_office_in and several at a time, both can be right, and nothing needs to be decided.</Prose></FlowCheck>
<Branch title="grouping phrases when no list exists" next="Two employers now stand in one graph">
<Prose>Sometimes nobody has a list of relations. Then the pairs of entries can help: if “joined” and “started at” connect the same people with the same firms again and again, they may mean the same.</Prose>
<Table caption="Pairs that each phrase connects, a made-up case" headings={['Phrase', 'Pairs']} rows={[['joined', 'Ana–Oak, Ben–Elm, Cleo–Fir'], ['started at', 'Ana–Oak, Ben–Elm'], ['heads', 'Dan–Oak, Eva–Elm, Finn–Ash'], ['runs', 'Dan–Oak, Finn–Ash, Gus–Marathon']]} />
<Prose>“Joined” and “started at” share two pairs of three, so they are grouped, and rightly. “Heads” and “runs” share two pairs as well. But “runs” has a second meaning: Gus runs a marathon. After grouping, Gus heads the marathon. Another phrase that shares pairs with this second meaning, such as “took part in”, is then drawn into the same group. One phrase with two meanings joins two groups that have nothing to do with each other.</Prose>
<Prose>Galárraga and colleagues (2014) grouped verb phrases in this way. Of the pairs of phrases that landed in one group, 99.7% belonged together with a strict cut-off and the types of the entries, and 94.6% without the types. With a looser cut-off these became 77.9% and 33.7%. The strict setting grouped only a small part of the phrases.</Prose>
<Prose>Zhang and Soh (2024) let a language model write a definition of each relation and then compare the definitions. On three sets of texts, people judged 95.6%, 86.7% and 89.8% of the facts right afterwards. Before the grouping it was 98.2%, 90.3% and 90.9%. In exchange the number of relations fell, from 529 to 200 on the first set. An older method in their comparison had put the place of birth, the date of death and the cause of death into one group.</Prose>
</Branch>
<Prose>Two employers now stand in one graph, Cedar Labs and Northwind Bank. Did Maya Chen move, or are there two jobs?</Prose>

<H2>{"3. Give each fact a start and an end"}</H2>
<Prose>A table with one column “employer” would replace Cedar Labs by the bank. Then the old job is gone, and nobody can ask about 2021 any more. The lesson on <a href={topic('sql-relational-data-transactions-for-ml')}>SQL</a> met this with the room of a sensor. So we do not overwrite. A fact gets a <strong>start</strong> and an <strong>end</strong>.</Prose>
<H3>{"Write what the words allow"}</H3>
<Prose>Texts rarely give a day. “In 2019” allows any start from 1 January to 31 December. “Last week”, written on Wednesday 13 March 2024, allows Monday 4 to Sunday 10 March. We store this as a <strong>range</strong>: the first possible day, and the day after the last possible one. A range written like this includes its first day and not its last, which makes neighbouring ranges fit without a gap.</Prose>
<Table caption="Phrases and the ranges they give" headings={['Words', 'Date of the text', 'What is stored']} rows={[['joined in 2019', '10 June 2023', 'start from 1 Jan 2019, before 1 Jan 2020'], ['started last week', '13 March 2024', 'start from 4 March, before 11 March 2024'], ['since 1 April 2024', '20 April 2024', 'start from 1 April, before 2 April 2024'], ['worked until June 2023', '12 September 2023', 'last day from 1 to 30 June 2023'], ['formerly of', '2 September 2025', 'end on or before 2 September 2025'], ['now works at', '2 September 2025', 'holds on this day; start not stated']]} />
<Prose>“Last week” means nothing without the date of the text. Lose that date, and the claim is worthless.</Prose>
<H3>{"Certain, possible, not stated"}</H3>
<Prose>A fact is <strong>certain</strong> from its latest possible start up to the last text that states it. If a text gives the end, the fact is certain up to the first day on which it can have ended, also when the text is written later: “worked until June 2023” makes every day up to 1 June certain, once the start has passed. Before its latest possible start it is only <strong>possible</strong>. After the last text it is again only possible: nobody mentions the job any more, but silence ends nothing.</Prose>
<BarsFigure />
<Prose>Read the row of Cedar Labs. The job is certain until 10 June 2023, the date of d1. On 5 March 2024 d2 says it is over. Between these dates it ended, and no text says when. So for 1 January 2024 the honest answer is <strong>not stated</strong>.</Prose>
<Prose>This rule is strict on purpose. A shop that needs an answer may prefer to say “probably Cedar Labs, last stated in June 2023”. Both are defensible, as long as the reader sees which one it is.</Prose>
<H3>{"Two clocks"}</H3>
<Prose>Who worked where on 1 April 2024? On 15 March we would have answered from four texts, on 20 April from five. Each question therefore has two dates: the <strong>true-on day</strong> that it asks about, and the <strong>known-by day</strong>, up to which we use texts. Papers and databases call them valid time and transaction time. In the lesson on SQL, the “as of” join for a feature kept later readings out. The known-by day does the same here.</Prose>
<Prose><strong>What did we know, and when?</strong> The lab asks about 12 March 2024. Set the second control to d1–d3, then to d1–d5. Then switch to the store that keeps one job, and ask about 2023.</Prose>
<ClockLab />
<Prose>The answer stands below the drawing, with its texts in brackets. If it is “not stated”, the date of the last text that states a job follows. After d3 the answer for 12 March is the bank. When d5 arrives, the same question gets a different answer: two texts now give two starts, and for 12 March they differ. The world of March did not change in April. What we knew did. The store with one job answers “Tidal Works” for every day, because it has kept nothing else.</Prose>
<H3>{"Events"}</H3>
<Prose>A job lasts; joining happens on one day. The second is an <strong>event</strong>, and it can start or end a fact. An event often has more than two parts, so it is stored as a record with named <strong>roles</strong>:</Prose>
<Table caption="Two events with their roles" headings={['Role', 'New job', 'Move of a head office']} rows={[['who', 'Maya Chen', 'Juniper Press'], ['from', 'not stated', 'Lyon'], ['to', 'Northwind Bank', 'Turku'], ['when', '4 to 10 March 2024', '3 to 9 June 2024'], ['stated by', 'd3', 'd15, another of the 30 texts'], ['ends', 'nothing by itself', 'based in Lyon'], ['starts', 'works for the bank', 'based in Turku']]} />
<Prose>The move ends one fact and starts another on the same day. If we stored only two separate facts, that connection would be lost. An empty role is written as “not stated”, like a missing date. How a program finds events and fills their roles is not shown here. Chapter 21 of Jurafsky and Martin, listed at the end, explains it.</Prose>
<Prose>For 12 March the program answered “texts differ”. What should it do with the two starts?</Prose>

<H2>{"4. Several texts, one fact"}</H2>
<CasesFigure />
<Prose>Two reports of one relation stand in one of five cases, and the dates and sources decide which:</Prose>
<ul>
<li><strong>Same.</strong> Both say the same thing. One fact, two sources.</li>
<li><strong>More exact.</strong> “In 2022” and “on 1 October 2022” agree. One fact, with the narrower range.</li>
<li><strong>Copied.</strong> d4 names d3 as its source. It adds a reader and no evidence, so a <strong>copy counts once</strong>. Copies that do not name their source must be found by their wording, as in <a href={topic('text-preprocessing-cleaning-tokenization-normalization-deduplication')}>Text Preprocessing</a>.</li>
<li><strong>One after the other.</strong> The ranges do not meet. Cedar Labs, then the bank. Two facts.</li>
<li><strong>In conflict.</strong> Both cannot be right. Only here must we choose, or say that we do not.</li>
</ul>
<Prose>Take d3 and d5. One start lies between 4 and 10 March, the other is 1 April. No day fits both ranges, so this is a conflict. But both texts say that Maya Chen works at the bank. What does that leave for a single day?</Prose>
<ConflictFigure />
<Prose>Keep both starts as two <strong>readings</strong> of the texts, and ask each. On 10 April both say yes, so the answer is yes, although the start is not settled. On 20 March one says yes and the other no. We call this answer <strong>disputed</strong> and show both texts. The answer is also disputed if one reading makes a fact certain and the other leaves it only possible, or if one says no and the other possible. That is a strict choice: some people would let the certain one win. A conflict damages only the days on which it makes a difference.</Prose>
<Program file="one_day.py" />
<Output file="one_day.py, output">{`one start fits both texts: False
2024-03-01 -> no
2024-03-07 -> disputed: no / possible, not certain
2024-03-20 -> disputed: no / yes
2024-04-10 -> yes
2024-07-01 -> possible, not certain`}</Output>
<Prose>The program that builds the graph does the same for all 30 texts. It finds 25 facts, and 4 of them have more than one reading.</Prose>
<Prose>Sometimes a system must give one value. Then it needs a rule: believe the newest report, or the one that most texts give, or the most reported near the day in question. Each rule is wrong in some world. The newest report is right about a change and helpless against one late mistake. A count of all reports smooths out a mistake and clings to a job that ended. And no rule sees which text knows better. A staff page usually knows a start better than a newspaper, but that is knowledge about sources, not about counts.</Prose>
<FlowCheck prompt="Three texts say that a firm is based in Lyon, one says Turku. The three Lyon texts are: a letter, a digest that quotes the letter, and a blog that quotes the digest. How many voices does Lyon have?"><Prose>One. The digest and the blog go back to the letter. By count it is one against one, and the dates and the kinds of source have to help.</Prose></FlowCheck>
<Branch title="which rule is best depends on the world" next="So far every Maya Chen was the right Maya Chen">
<Prose>We can draw worlds in which the truth is known. A person changes jobs at random over 1,000 days. Ten texts on random days name the employer. Some are wrong, and half of these name the job before. Six worlds differ in the average number of changes and in the share of wrong texts. We ask about the last day and about a random day. “Near the day” counts the reports within a <strong>window</strong> of <M>{"w"}</M> days on either side, with <M>{"w"}</M> chosen from seven sizes on 500 other people.</Prose>
<Table caption="People for whom the rule names the right employer, mean of ten draws of 1,500 people. To day: newest up to the day asked. Most: most reported. Near: most reported near the day" headings={['Changes', 'Wrong', 'Day', 'Newest', 'To day', 'Most', 'Near']} rows={[['0', '10%', 'either', '90%', '90%', '100%', '100%'], ['0', '30%', 'either', '70%', '70%', '100%', '100%'], ['1', '10%', 'last', '83%', '83%', '66%', '84%'], ['1', '10%', 'random', '63%', '83%', '80%', '90%'], ['1', '30%', 'last', '64%', '64%', '63%', '72%'], ['1', '30%', 'random', '52%', '65%', '79%', '83%'], ['3', '10%', 'last', '72%', '72%', '41%', '72%'], ['3', '10%', 'random', '41%', '73%', '59%', '80%'], ['3', '30%', 'last', '56%', '56%', '37%', '57%'], ['3', '30%', 'random', '35%', '57%', '56%', '68%']]} />
<Prose>If nobody changes jobs, counting all reports is almost always right, and the newest report is wrong as often as a text is. With three changes the order turns round for the last day: with 10% wrong texts, 41% against 72%. For a random day in the past, the newest report of all is poor, because it speaks about another time.</Prose>
<Prose>“Near the day” is never clearly behind, and that is partly built in: with a window of 0 days it is the nearest report, and with 1,000 days it is the most reported. What it needs is the right window, and the best one moved from 1,000 days without changes to 240 or fewer with three. We could choose it because we knew the truth for 500 people. Without such examples you do not know which of these worlds you live in.</Prose>
<Prose>Copies matter too. In a world with one change and 30% wrong texts, half of the texts that could repeat an earlier one did so. We asked about the last day, with a window of 480 days. Counting each original once gave 69.7% right, counting every copy 67.3%, and it was better in all ten draws. The programs are <a href={files + 'which_value.py'}><Id>which_value.py</Id></a> and <a href={files + 'copies.py'}><Id>copies.py</Id></a>.</Prose>
</Branch>
<Prose>So far every Maya Chen was the right Maya Chen. What if one is not?</Prose>

<H2>{"5. One wrong link, many wrong answers"}</H2>
<LinkFigure />
<Prose>The concert programme d6 belongs to the violinist. Suppose the linking step gives it to the data manager. The graph now says that the data manager has played in a quartet since 2016. That is false. And the violinist has lost the only text that says so.</Prose>
<Prose>Compare this with a <strong>missing link</strong>: d6 is given to somebody new. Then the violinist loses the same text, and nobody gains a false fact. So a wrong link contains the damage of a missing one and adds to it. This follows from the bookkeeping; no experiment is needed.</Prose>
<Prose>How would a program know that d6 is another person? The word “violin” is a hint and no proof, since a data manager can play in the evenings. To be sure, a text would have to say something that excludes it, such as a date of birth. That is why <a href={topic('entity-linking-coreference-resolution-pipelines')}>Entity Linking</a> stores the evidence of each link and lets a doubtful one stay open.</Prose>
<Prose>The lab asks six questions: where the data manager worked on two days and works now, where the violinist works now, and with whom each of them played on 1 January 2020. A cross marks an answer that has changed. <strong>Which answers change?</strong> Choose d6 and give it to the data manager, then to somebody new. Then put all links right, and do the same with d3 and with d1.</Prose>
<LinkLab />
<Prose>Give d6 to the data manager, and two answers are wrong. Give it to somebody new, and only one is lost. With d3 the data manager’s answers stay as they are, because its copy d4 says the same. But the violinist suddenly has a job at a bank. Given to somebody new, d3 does no harm at all. For d1 no other text helps: without it nothing states a job in 2023.</Prose>
<H3>{"The same count for all 30 texts"}</H3>
<Prose>The 30 texts hold two pairs of people with one name: two Maya Chens and two Tomas Bergs. We gave each of their texts to the namesake, one at a time. Then we asked for every day from January 2016 to 14 October 2025, and for the latest state, where each person worked, what they led and with whom they played.</Prose>
<Table caption="One text given to the namesake. Own: days lost or altered for the person of the text. Namesake: days that are false for the other one. Latest wrong: whose latest state is wrong. Days are counted for each relation" headings={['Text', 'About', 'Own', 'Namesake', 'Latest wrong']} rows={[['d1', 'Chen, data', '1258', '1258', 'the namesake'], ['d2', 'Chen, data', '0', '0', 'this person'], ['d3', 'Chen, data', '0', '4', 'the namesake'], ['d4', 'Chen, data', '0', '5', 'the namesake'], ['d5', 'Chen, data', '48', '20', 'the namesake'], ['d6', 'Chen, violin', '2817', '2696', 'the namesake'], ['d7', 'Chen, data', '0', '1', 'both'], ['d9', 'Berg, engineer', '115', '1', 'the namesake'], ['d10', 'Berg, engineer', '157', '43', 'both'], ['d11', 'Berg, teacher', '2059', '1738', 'the namesake'], ['d18', 'Berg, teacher', '342', '21', 'both'], ['d25', 'Chen, violin', '123', '2', 'both'], ['d28', 'Chen, data', '44', '45', 'the namesake']]} />
<Prose>The first count would be the same with a missing link. The second is what the wrong link adds. A text matters most when it is the only one for a long time, as d1, d6 and d11 are. Where another text says the same, few days change. Still, each of the 13 wrong links spoils the latest state of at least one of the two people. A job that nobody ends stays in the answer.</Prose>
<Prose>The numbers follow from the texts we wrote. They show a pattern and are not a rate for real archives. Our first count asked only about the first day of each month. It showed no damage at all for d3, d4 and d7, although the lab did, because the false jobs last only a few days. So we changed it to every day and added the latest state. The program is <a href={files + 'one_link.py'}><Id>one_link.py</Id></a>.</Prose>
<H3>{"Undo"}</H3>
<Prose>If the graph had merged the two people into one record, the mistake could not be taken back: nobody would know which facts came from which person. We kept each claim with its own link. So we change one link and compute the facts again. In <Id>build_graph.py</Id> this is the function <Id>relink</Id>. Joining groups quickly, as in <a href={topic('disjoint-sets-union-find')}>Disjoint Sets & Union-Find</a>, has no such way back.</Prose>
<Program file="build_graph.py" />
<Output file="build_graph.py, first lines">{`30 texts, 53 claims, 4 set aside
25 facts, 4 of them with more than one reading`}</Output>
<Prose>In the graph, a wrong link looks like any other. Could an answer give it away?</Prose>

<H2>{"6. Ask, and show the evidence"}</H2>
<Prose>A question to a graph is a small pattern with a gap: “chen-data works_for ?”. The answer fills the gap. Longer questions join two patterns: who led the organisation where the data manager worked on 5 April 2024? First find the organisation, then its leader, both on that day.</Prose>
<Prose>In SQL these are two rows of the same table, joined on the organisation. The first part of the program keeps only facts that every reading makes certain on the day.</Prose>
<Program file="query_graph.py" />
<Output file="query_graph.py, output">{`Who led the organisation where Maya Chen (chen-data) worked on 2024-04-05?
  adeyemi, at northwind
    d13 | 2024-01-16 | Trade Letter | Olu Adeyemi has led Northwind Bank since 2022. Northwind Bank is based in Turku.
    d23 | 2024-01-17 | City Digest | Olu Adeyemi has led Northwind Bank since 2022. Northwind Bank is based in Turku.
    d2 | 2024-03-05 | Harbour Post | Maya Chen left Cedar Labs in Porto for a job at Northwind Bank.
    d3 | 2024-03-13 | Trade Letter | Maya Chen started at Northwind Bank last week.
    d4 | 2024-03-14 | City Digest | Maya Chen started at Northwind Bank last week, the Trade Letter reports.
    d14 | 2024-04-09 | Northwind Bank annual report | Olu Adeyemi took over as head of Northwind Bank on 1 October 2022.
    d5 | 2024-04-20 | Northwind Bank staff page | Maya Chen, our head of data, has been with Northwind Bank since 1 April 2024.
    d7 | 2025-09-02 | Harbour Post | Maya Chen, formerly of Northwind Bank, now works at Tidal Works.
Who led the organisation where Maya Chen (chen-data) worked on 2024-04-15?
  not stated`}</Output>
<Prose>The program lists every text behind the two facts. Two of them are enough: d5 for the job and d14 for the leader. Ten days later the answer is “not stated”. The job is still certain then, but the last text on the leader is of 9 April.</Prose>
<H3>{"No answer is not “no”"}</H3>
<Prose>When the graph finds nothing, there are two cases. <strong>Not stated</strong>: no text tells us. <strong>Excluded</strong>: something in the graph rules it out. Was Juniper Press based in Lyon on 10 September 2024? No, because it was in Turku on that day, and only one city is allowed. Did the violinist work at Northwind Bank in June 2024? Not stated: no text says so, and several jobs are possible. A program that prints an empty list for both hides the difference.</Prose>
<H3>{"Right answer, wrong support"}</H3>
<Prose>An answer is <strong>supported</strong> if the texts it cites state it. A program may name the right firm and cite a text about the namesake. If we check only the answer, it passes. And next time the same mistake gives a wrong one. So check both: is the answer right, and do its texts say it?</Prose>
<Prose>“Right” itself has two meanings. We wrote the texts from a list of what really happened in this invented world. There Maya Chen started at the bank on 1 April 2024, so d3 is wrong. But a graph that reads only the texts cannot know that. “Disputed” is the right answer to the texts, and “nobody employed Maya Chen on 20 March” is the truth. A graph can only be asked for the first.</Prose>
<H3>{"Six ways to build the graph, 32 questions"}</H3>
<Prose>How much do dates and readings change the answers? We built six graphs from the same claims. The simple four know the end of a job if a text states it, and choose by a rule: the newest report, the newest up to the day asked, the most reported, and the most reported near the day. The fifth uses ranges and, where texts differ, believes the text nearest the day asked. The sixth uses ranges and may answer “disputed”.</Prose>
<Prose>Two warnings before the numbers. First, the sixth way follows the same written rules as the answer key, so it had to agree with it, and only it can say “disputed”. Second, some of these rules are strict. For three questions another answer is just as fair in everyday speech:</Prose>
<ul>
<li>In which city was the firm of Ines Duarte based on 11 March 2025? The last text on it, five months earlier, says Turku. Our rules say “not stated”; many people would say Turku.</li>
<li>Was Cedar Labs based in Porto on 25 June 2024? The last text is of November 2023. Our rules say “not stated”; many would say yes.</li>
<li>Who led Juniper Press on 12 December 2024? One text lets Karin Holt start on 4 November, another in December. Our rules say “disputed”; many would say Karin Holt.</li></ul>
<Table caption="Right answers by our written rules. In brackets: right, and the cited texts state it" headings={['Questions', 'Newest', 'Newest up to the day', 'Most reported', 'Most reported near', 'Ranges, nearest text', 'Ranges, may dispute']} rows={[['8 on the latest state', '8 (8)', '8 (8)', '7 (7)', '8 (8)', '8 (8)', '8 (8)'], ['6 on one day', '6 (4)', '6 (4)', '6 (4)', '6 (5)', '6 (6)', '6 (6)'], ['6 in two steps', '5 (3)', '5 (2)', '4 (3)', '5 (4)', '6 (6)', '6 (6)'], ['8 yes or no', '7 (7)', '6 (6)', '6 (6)', '5 (5)', '8 (8)', '8 (8)'], ['4 on days in dispute', '0 (0)', '0 (0)', '0 (0)', '0 (0)', '0 (0)', '4 (4)']]} />
<Table caption="Right answers of all 32, by two readings" headings={['Reading', 'Newest', 'Newest up to the day', 'Most reported', 'Most reported near', 'Ranges, nearest text', 'Ranges, may dispute']} rows={[['our written rules', '26', '25', '23', '24', '28', '32'], ['everyday answers to the three questions', '29', '28', '26', '27', '27', '29']]} />
<Prose>By our rules the last way leads the simplest one, 32 to 26. With the everyday answers both have 29. So this test does not show that ranges give more right answers. The lead comes from the rules we wrote into the key.</Prose>
<Prose>What the table does show is where the ways differ. On the latest state and on single days the simple ways are almost always right. But look at the brackets. Asked where Tomas Berg, the engineer, worked on 25 April 2023, all four say Alder Foods, rightly, and cite d9 of 7 February. That text speaks about February. Text d10, which says “until June 2023”, is what makes April certain. And the first five ways have no words for texts that differ: they name one answer or none, and the reader does not learn that there is a dispute.</Prose>
<Prose>Strict answers also have a price. For nine of the 32 questions the key says “not stated” or “disputed”. The way “newest up to the day” gave a definite answer to six of them. By our list of what really happened, four of the six were true and two false. Whether to answer “probably” or “not stated” depends on what a wrong answer costs.</Prose>
<Prose>Who made and checked all this? Language models wrote the texts, the questions and the key. A second run answered the 32 questions from the texts and the written rules, without seeing the key. Both gave the same answer to all 32, and cited the same texts for 30; for the other two, both sets of texts were enough, and both count. Then five points of the rules were made clearer, which changed no answer. No person checked them. Before the questions existed, we had tried the six ways on about 30 questions of our own and changed four of their rules. After that the programs were frozen, and the 32 questions were scored once. The everyday answers were added after that, when a further reading by a language model gave them. The numbers are counts for 30 invented texts. Do not read them as rates.</Prose>
<Program file="ask.py" />
<H3>{"One fault, followed to the answer"}</H3>
<Prose>We made one mistake at a time in d5 and asked again who led the data manager’s organisation on 5 April 2024. The right answer is Olu Adeyemi.</Prose>
<Table caption="One mistake, everything else right" headings={['Mistake', 'Answer', 'What it looks like']} rows={[['d5 is linked to the violinist', 'not stated', 'a gap'], ['“our head of data” is read as leading the bank', 'not stated', 'a gap'], ['“1/4” is read as 4 January', 'Olu Adeyemi', 'nothing at all'], ['the same wrong date; did Maya Chen work at the bank on 1 February 2024?', 'disputed; right is no', 'a conflict between texts']]} />
<Prose>Two different mistakes give the same gap. The wrong date is invisible in one question and shows up in another as a dispute that no text contains. So a wrong answer does not tell which step failed. The stored claim does: open d5, compare its words with what was stored, and the mistake is plain.</Prose>
<Prose>We can open the texts behind one answer. But a graph may hold a million facts. How do we know what the rest is like?</Prose>

<H2>{"7. Check the graph, and answer to the people in it"}</H2>
<Prose>Nobody reads a million facts. Draw some <strong>at random</strong> and check them. The share that is right in the sample estimates the <strong>share right</strong> in the graph. Do not check only the facts that people complain about, or the easy ones: they are not typical.</Prose>
<Prose>There are two checks. A <strong>claim check</strong> opens the text: does it say this? A <strong>true check</strong> asks the world: is it so? For d3 the claim is stored correctly, and the world was different. The first check finds our mistakes, the second finds those of the sources too, and costs far more. Say which one was done.</Prose>
<Prose>Suppose 90 of 100 random facts pass. The 95% interval, by the formula p ± 1.96 √(p(1 − p)/n), runs from 84% to 96%. <a href={topic('hypothesis-testing-confidence-intervals')}>Hypothesis Testing & Confidence Intervals</a> explains it. If all 100 pass, the formula gives an interval of width zero, which is too good to be true. Then use this: with 95% confidence at most <M>{"1 - 0.05^{1/n}"}</M> of the facts are wrong, here 3.0%.</Prose>
<H3>{"What is missing is harder to see"}</H3>
<Prose>A sample of the graph can never show a fact that is not in it. For that, start from the texts. Draw some texts at random, read them completely, write down every fact that the schema allows, and see how many are in the graph. Say 40 texts contain 60 such facts, and the graph has 45. Its <strong>share found</strong> is 45/60 = 75%. (We set these numbers for the example.) <a href={topic('graphrag-agentic-rag')}>GraphRAG & Agentic RAG</a> gives the same advice for graphs made by a language model.</Prose>
<Prose>Even this misses something: facts in texts that nobody collected. No reading of our own texts can find those.</Prose>
<Branch title="read one fact, or several of one entry" next="Now to the people whose names are in the graph">
<Prose>To check a fact about Tomas Berg, a reader first has to find out which Tomas Berg this is. Gao and colleagues (2019) measured this on a graph of films: about 45 seconds to identify an entry, and 25 seconds for each fact. One fact then costs 70 seconds. Three facts of one entry cost 45 + 3 · 25 = 120 seconds, so 40 each.</Prose>
<ReadingFigure />
<Prose>So it seems better to check several facts of each entry. But if the errors sit together, three facts of one entry tell little more than one. Call the likeness of two facts of one entry <M>{"\\rho"}</M> (rho): 0 if they are right or wrong independently, 1 if all facts of an entry are alike. With <M>{"m"}</M> facts per entry, <M>{"n"}</M> facts are worth only</Prose>
<Equation>{"n_{\\text{eff}} = \\frac{n}{1 + (m-1)\\rho}"}</Equation>
<Prose>independent ones. This is the design effect of <a href={topic('sampling-measurement-experimental-design')}>Sampling, Measurement & Experimental Design</a>. Three facts per entry give 70/40 = 1.75 times as many facts in an hour. That pays only while 1 + 2<M>{"\\rho"}</M> is below 1.75, so below a likeness of 0.375.</Prose>
<Prose><strong>When does reading by entry help?</strong> Every graph in the lab has 200 entries and 90% right facts. Compare one fact per entry with three, for scattered errors and then for whole entries that are wrong. The number in brackets is the 95% interval, computed from the entries, or by the rule for “all pass” if nothing wrong was found; “spread” is that of 400 such hours. The button goes through 60 fixed hours and then starts again.</Prose>
<AuditLab />
<Prose>The lab draws one graph of each kind, so its spreads differ a little from the table. For the table we drew ten graphs of each kind and read each for 5,000 separate hours:</Prose>
<Table caption="One hour of reading. Spread: standard deviation of the estimate, in points" headings={['Errors', 'Likeness', 'Facts per entry', 'Entries', 'Facts', 'Spread', 'Interval of single facts holds the truth', 'Hours with nothing wrong found']} rows={[['scattered', '0.0', '1', '51', '51', '4.2', '89%', '0.4%'], ['scattered', '0.0', 'up to 3', '31', '87', '3.2', '94%', '0.0%'], ['together', '0.5', '1', '51', '51', '4.2', '88%', '0.5%'], ['together', '0.5', 'up to 3', '31', '87', '4.6', '81%', '0.6%'], ['whole entries', '1.0', '1', '51', '51', '4.2', '88%', '0.5%'], ['whole entries', '1.0', 'up to 3', '31', '87', '5.4', '75%', '3.7%']]} />
<Prose>With scattered errors, three facts per entry are better. With errors that sit together, the order turns round, as the formula says. The worse trap is the interval. If the 87 facts are treated as independent, a “95%” interval holds the truth in only 75% of the hours. Computing it from the shares of the 31 entries gives 83%; better, and still short of 95%, because so few entries were read. And in the last row, about one hour in 27 finds no mistake at all in a graph where every tenth fact is wrong.</Prose>
<Prose>In the study by Gao and colleagues, reading by entry saved time in most settings, best with three to five facts. On a graph that was 99% right it saved almost nothing, and once it cost a little. So first read a few entries completely, see how alike their facts are, and then choose.</Prose>
<Program file="audit.py" />
</Branch>
<Prose>Now to the people whose names are in the graph. Section 5 gave one person another’s life. In an invented world that is a wrong number in a table. In a real one it can cost a loan or a job.</Prose>
<H3>{"What the graph owes them"}</H3>
<Prose>A page here and a notice there may each be harmless. Joined under one name, they are a profile that nobody published. And a graph can conclude things that no text says. If a relation stores that somebody sings in a kidney clinic’s patients’ choir, one more step gives an illness. So leave such relations out of the schema, mark every concluded fact as concluded, with its claims, and never show it as stated. The same holds for a link that a model has <a href={topic('link-prediction-knowledge-graph-embeddings-heterogeneous-gnns-transe-rotate-r-gcn')}>predicted</a>: it is a guess.</Prose>
<Prose>In the European Union the General Data Protection Regulation (GDPR) applies to graphs about people. In short words, as the text stood on 24 December 2026:</Prose>
<ul>
<li>Personal data are collected for a stated purpose, limited to what it needs, and kept correct and up to date (Article 5). There must be a lawful ground, and consent is one of six (Article 6). Information about health and some other matters is protected further (Article 9).</li>
<li>Whoever collects data about people from other sources must, with exceptions, tell them (Article 14).</li>
<li>People can ask for a correction (Article 16), for erasure on certain grounds and with exceptions (Article 17), and for a pause while the correctness is examined (Article 18). They can object to certain uses (Article 21).</li>
<li>Those who received the data are told about a correction or erasure, unless that is impossible or takes disproportionate effort (Article 19).</li>
</ul>
<Prose>This is a summary by the authors of a lesson and no legal advice. Other countries have other rules.</Prose>
<Prose>For the program, a correction means four things. Change or withdraw the claim. Compute again every fact that rests on it. Tell those who have a copy. And make sure that the next import does not bring the mistake back. For the last one, Wikidata keeps wrong values marked as “deprecated”, while a value that was once right keeps its place and gets an end date. But a list of wrong things about a person is itself data about that person. If somebody asks for erasure, the two aims pull in different directions, and a person has to decide.</Prose>
<H3>{"Systems in use"}</H3>
<Prose>Large graphs have been built in this way. Google’s Knowledge Vault work (Dong and colleagues, 2014) collected 1.6 billion facts from over a billion pages with 12 extractors. Compared with an existing graph, about 30% were right. The authors looked at 25 false ones: 44% had a wrong fact, 44% a wrong entry, 20% a wrong relation, and only 4% were wrong in the source; some had several faults. They also examined 20 confident “mistakes” of their best method, and 10 of them were none. Five were further right values that the existing graph lacked, three were more exact than its value, as New York City is than USA, and two were more general.</Prose>
<Prose>Language models now do much of the reading. In a study from 2025, six of them built graphs from 17 articles on children’s mental health. A seventh model as judge gave them 3.8 to 4.7 of 5 points for accuracy. There were no checked facts to compare with, and the authors found the judge too generous at times. A preprint of January 2026 tested facts with dates. One system reached an F1 of 72.9 on known facts and 70.1 on invented ones about the future. A model may already know what it seems to read, so test it on facts that it cannot know. We ran no such model here.</Prose>
<Prose>For storage, the tables in this lesson are enough. PostgreSQL 19 can refuse two rows whose dates overlap, with the key <code>PRIMARY KEY (id, valid_at WITHOUT OVERLAPS)</code>. We have not run this. For graphs that are exchanged on the web there are the standards RDF, the query language SPARQL and, for sources, PROV-O. At the end of 2026 RDF 1.2, which can speak about a claim without asserting it, and SPARQL 1.2 are still drafts.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"8. Practice"}</H2>
<Prose>All names are new and invented. Use the rules of sections 2 to 4: weeks run from Monday to Sunday, and silence ends nothing.</Prose>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Two notices — core"}</H3>
<Prose>Text n1, 12 February 2024: “Rosa Lind left Birch Works for a job at Elm House.” Text n2, 6 March 2024: “Rosa Lind joined Elm House last month.” Write down the claims with their ranges and sources. Where did Rosa Lind certainly work on 20 February, on 29 February and on 20 March?</Prose>
<details><summary>Hint</summary><Prose>“Last month” is a range too. From which day on has the job begun, whichever day it was?</Prose></details>
<details><summary>Solution</summary><ul>
<li>n1: works for Birch Works, start not stated, over by 12 February 2024.</li>
<li>n1: a job at Elm House, start not stated. Nothing follows for any day.</li>
<li>n2: works for Elm House, start from 1 February, before 1 March 2024; holds on 6 March.</li></ul>
<Prose>20 February: not stated, because the start may be later. 29 February: Elm House, the last day on which the start can lie. 20 March: not stated, because the last text is of 6 March.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Five pairs — core"}</H3>
<Prose>A person can have several jobs; an organisation has one leader and one head office at a time. What is each pair: the same, more exact, copied, one after the other, or in conflict? One pair is none of these.</Prose>
<ol>
<li>“Adler Mill has been based in Lyon since 2020.” / “Adler Mill has been based in Lyon since 14 June 2020.”</li>
<li>5 February 2024: “Pia Wolf leads Fern House.” / 1 March 2024: “Jon Reed has led Fern House since 12 February 2024.”</li>
<li>5 February 2024: “Pia Wolf works at Fern House.” / the same day: “Pia Wolf works at Moss Lane.”</li>
<li>“Jon Reed joined Moss Lane in March 2023.” / “Jon Reed joined Moss Lane on 2 May 2023.”</li>
<li>“Adler Mill moved last week.” / “Adler Mill moved last week, as the Fern Weekly writes.” The first is from the Fern Weekly.</li></ol>
<details><summary>Hint</summary><Prose>Ask first whether some day fits both texts. Then ask whether the schema lets both hold.</Prose></details>
<details><summary>Solution</summary><ol>
<li>More exact. 14 June lies in 2020.</li>
<li>One after the other. Pia Wolf’s time ended between 5 and 12 February, because only one person leads at a time. No text states this end; it is concluded.</li>
<li>None of the five: two facts that hold together, since several jobs are allowed.</li>
<li>In conflict about the start. Both agree that there is a job.</li>
<li>Copied. One voice.</li></ol></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Two dates in one question — core"}</H3>
<Table caption="Four texts about Pine Hall, which has one leader at a time" headings={['Text', 'Date', 'Words']} rows={[['t1', '10 January 2022', 'Mara Field has led Pine Hall since 2019.'], ['t2', '4 April 2023', 'Mara Field led Pine Hall until February 2023.'], ['t3', '5 April 2023', 'Leo Abel has led Pine Hall since 20 March 2023.'], ['t4', '16 June 2023', 'Leo Abel took over as head of Pine Hall on 3 April 2023.']]} />
<Prose>Who led Pine Hall: (a) on 1 May 2022, as known by the end of 2022; (b) on 1 May 2022, as known by the end of 2023; (c) on 25 March 2023, as known by the end of April 2023; (d) on 25 March 2023, as known by the end of 2023?</Prose>
<details><summary>Hint</summary><Prose>For each question, first cross out the texts that did not exist yet.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Not stated: t1 speaks up to 10 January 2022. (b) Mara Field: t2 gives the end, some day in February 2023 at the earliest, so every day from the start up to 1 February 2023 is certain. (c) Leo Abel, by t3. (d) Disputed: by t3 Leo Abel, by t4 not yet, and then nobody is stated. Compare (a) with (b) and (c) with (d): the day asked about is the same, and only our knowledge has changed. It can settle an answer or unsettle it.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Repair a schema — core"}</H3>
<Prose>A schema says: works_for, one organisation for each person; leads, several people for each organisation, no dates. The graph now drops Kim’s evening job at the library, and shows two heads of one bakery without a warning. One of the two left last year. Repair the schema, and say what else must be stored. Then name a case that your new schema gets wrong.</Prose>
<details><summary>Hint</summary><Prose>There are two mistakes in “how many”, and one thing is missing altogether.</Prose></details>
<details><summary>Solution</summary><Prose>works_for: several at a time. leads: one leader at a time for each organisation. Both can change, so both need a start and an end as ranges, with the text that states them. The two heads then become one after the other, or, if their times overlap, a conflict that somebody sees. A case it gets wrong: a firm led by two people together. If such firms matter, allow several leaders and give up this warning, or add a relation for shared leadership.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. A right answer to look at twice — core"}</H3>
<Prose>There are two people called Lena Fox, a pilot and a dentist. Asked “In which city is the pilot’s employer based?”, the graph says Bergen, which is right. It cites e4, “Dr Lena Fox treats patients at Harbour Clinic”, and e5, “Harbour Clinic is based in Bergen”. The pilot works for Fjord Air, also in Bergen. What went wrong? Which question would show it? What must be corrected and computed again?</Prose>
<details><summary>Hint</summary><Prose>Read the evidence as if you did not know the answer.</Prose></details>
<details><summary>Solution</summary><Prose>Text e4 is about the dentist and was linked to the pilot. The city is right by chance, because both employers are in Bergen. “Where does the pilot work?” would show it, and so would “Where does the dentist work?”, which has now lost its text. Give e4 to the dentist. Then compute again the jobs of both people, every answer that used them, and copies that were handed on. Look also at other texts linked in the same way. A score of answers alone would have counted this one as right.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Colleagues on a day — deeper"}</H3>
<Prose>Change the query of section 6: which two people worked at the same organisation on 1 September 2023, and which one? Use only facts that every reading makes certain. What does an empty result mean?</Prose>
<details><summary>Hint</summary><Prose>Keep the first part, “sure”, as it is. Join it with itself on the organisation, and make sure that no pair appears twice.</Prose></details>
<details><summary>Solution</summary><CodeBlock language="sql" filename="colleagues.sql">{`SELECT a.first, b.first, a.second, a.fact, b.fact
FROM sure AS a
JOIN sure AS b ON a.second = b.second AND a.relation = b.relation
              AND a.first < b.first
WHERE a.relation = 'works_for'`}</CodeBlock>
<Prose>It gives one pair: Tomas Berg, the engineer, and Ravi Menon, at Cedar Labs. The condition <code>a.first &lt; b.first</code> prevents a person from being their own colleague and each pair from coming twice. The two fact numbers lead to the texts. An empty result would mean that the texts make no such pair certain on that day. It would not mean that everybody worked alone.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Plan ninety minutes of reading — deeper"}</H3>
<Prose>In another graph, finding an entry takes 60 seconds and checking a fact 20. You have 90 minutes, and every entry has at least three facts. Compare one fact per entry with three, once for a likeness of 0.1 and once for 0.7. Below which likeness do three pay? What will the audit not tell you?</Prose>
<details><summary>Hint</summary><Prose>First count facts, then divide by 1 + (<M>{"m"}</M> − 1)<M>{"\\rho"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>Single facts: 5,400/80 = 67 facts. Three per entry: 5,400/120 = 45 entries, 135 facts. At a likeness of 0.1 they are worth 135/1.2 = 112 independent facts, more than 67. At 0.7 they are worth 135/2.4 = 56, fewer than 67. The two are equal where 1 + 2<M>{"\\rho"}</M> = 80/40 = 2, at 0.5. The audit does not tell what is missing from the graph, nor, if you only compared with the texts, whether the texts are right.</Prose></details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. A graph of helpers — stretch"}</H3>
<Prose>A school wants a graph of its volunteers, made from ten years of newsletters: “Mr Okafor ran the cake stall”, “the Lindt family could not come because of the operation”, “thanks to Ana, who drives the children of the night-shift workers”. It should help to find people for the next fair. Design it: which relations to store and which not, what counts as concluded, how a person asks for a correction, and what must then change.</Prose>
<details><summary>Hint</summary><Prose>Start from the purpose. Which question must the graph answer, and which would nobody have expected it to answer?</Prose></details>
<details><summary>Solution</summary><Prose>There is more than one good design. A small one stores <Id>helped_with</Id>, from a person to a kind of task, with the date and the newsletter, and nothing else. The operation and the night shifts stay out: the purpose does not need them, and they tell about health and about other families. “Reliable” or “has time in May” would be concluded and should not be stored as if stated. Children are left out.</Prose>
<Prose>A second design asks people first and stores only those who agree. It has fewer names, and each can be used without surprise. A third stores nothing about people and lists tasks with a contact address.</Prose>
<Prose>In each, a person needs an address to write to, and an answer that shows what is stored and from which text. After a correction the claim is changed or removed, everything built on it is computed again, lists already sent out are corrected, and the next reading of the old newsletters must not bring it back.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li><a href="https://web.stanford.edu/~jurafsky/slp3/">Jurafsky and Martin, Speech and Language Processing</a>, free online, draft of August 2026. Chapter 21 explains how events and dates are found in text. Read it after section 3.</li>
<li><a href="https://arxiv.org/abs/2003.02320">Hogan and colleagues, Knowledge Graphs</a>. A long survey; its parts on schema, context and quality go with sections 2, 3 and 7.</li>
<li><a href="https://www.vldb.org/pvldb/vol7/p881-dong.pdf">Dong and colleagues (2014), From Data Fusion to Knowledge Fusion</a>. What happens when billions of claims disagree. Read it after section 4.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<ul><li><a href="https://suchanek.name/work/publications/cikm2014.pdf">Galárraga and colleagues (2014)</a> and <a href="https://arxiv.org/abs/2404.03868">Zhang and Soh (2024)</a>: grouping phrases.</li>
<li><a href="https://arxiv.org/abs/1907.09657">Gao and colleagues (2019)</a>: checking a graph by entry, with the times used here.</li>
<li><a href="https://arxiv.org/abs/2510.11297">Chen and colleagues (2025)</a>: language models that build graphs. <a href="https://arxiv.org/abs/2601.13658">Amalvy and Huang (2026)</a>: facts with dates, known and invented.</li>
<li><a href="https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32016R0679">Regulation (EU) 2016/679</a> (GDPR), Articles 5, 6, 9, 14 and 16 to 21.</li>
<li><a href="https://www.wikidata.org/wiki/Help:Ranking">Wikidata, Help:Ranking</a>, edited on 26 October 2026.</li>
<li><a href="https://www.postgresql.org/docs/current/sql-createtable.html">PostgreSQL, CREATE TABLE</a>. <a href="https://www.w3.org/TR/rdf12-concepts/">RDF 1.2 Concepts</a>. <a href="https://www.w3.org/TR/sparql12-query/">SPARQL 1.2</a>. <a href="https://www.w3.org/TR/prov-o/">PROV-O</a>.</li>
<li><a href={files + 'README.md'}>How to run the programs</a> and <a href={files + 'data-provenance.md'}>about the texts and the questions</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now store what each text says as a claim; write a schema that decides what counts as a conflict; turn “last week” into a range; answer for one day and as known by another; tell a copy, a change and a conflict apart; follow a wrong link to its answers and take it back; ask for an answer with its evidence; and estimate how much of a graph is right, knowing what the sample cannot show.</Prose>
<Prose>Related lessons: <a href={topic('graphrag-agentic-rag')}>GraphRAG & Agentic RAG</a> lets a language model build a graph and answer from it. <a href={topic('structured-output-constrained-decoding-outlines-xgrammar')}>Structured Output & Constrained Decoding</a> makes a model fill a schema; a record can fit it and still be false. <a href={topic('data-annotation-labeling-extended')}>Data Annotation & Labeling (Extended)</a> weighs voices that are not equally reliable.</Prose>
<Prose>Next: <a href={topic('link-prediction-knowledge-graph-embeddings-heterogeneous-gnns-transe-rotate-r-gcn')}>Link Prediction & Knowledge-Graph Embeddings</a> guesses facts that no text states. <a href={topic('temporal-dynamic-graph-networks-tgn-tgat')}>Temporal & Dynamic Graph Networks</a> learns from the order of events.</Prose>
</section>
</div> };
