// Hand-maintained lesson. Programmes and saved output: public/learn-code/graphrag/.
// Browser models: src/learn/data/graphrag-models.js (a line-for-line port of the programmes).
import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as InlineMath, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { GrChunkRanking, GrExtractionTrace, GrEntityGraph, GrModularityExample, GrMapReduce, GrAgentLoop, GrSelfRag } from '../../components/lesson-labs/GraphRagFigures.jsx';
import { GrCommunityLab, GrLocalLab, GrAgentLab, GrEvaluation } from '../../components/lesson-labs/GraphRagLabs.jsx';
import '../../components/lesson-labs/lesson-flow.css';

const BASE = '/learn-code/graphrag/';
const Program = ({ file, title }) => <RemoteCodeBlock source={BASE + file} language="python" title={title || file} filename={file} />;
const Output = ({ file, title }) => <RemoteCodeBlock source={BASE + 'outputs/' + file} language="text" title={title} filename={file} />;
const lesson = id => `/learn/path/full-curriculum/${id}?module=large-language-models`;

function GraphRagLesson() {
  return <div className="lesson-flow gr-flow">
    <section>
      <Prose>
        An analyst has a folder of short company news items and three questions. Who is the CEO of Tarn Grid? Who founded the company that Acme Corp acquired? Which banks lend to which companies? The first is answered by one sentence. The second joins two facts that sit in different items, and the item naming the founder never mentions Acme Corp. The third asks for every loan in the folder, wherever it appears. A retriever that returns the few passages most similar to the question handles the first well and the other two poorly.
      </Prose>
      <Prose opening="summary">
        <strong>You will learn to</strong> build an entity graph from text and say exactly what extraction keeps and loses; compute modularity and find communities with a Louvain-style search; assemble a GraphRAG local-search context and a global map-reduce answer context; run a retrieval loop that decomposes a question, grades what it retrieves and stops; and judge, with evidence and cost, when either method beats plain chunk retrieval.
      </Prose>
      <Prose opening="prerequisites">
        <strong>Prerequisites:</strong>{' '}
        <a href={lesson('retrieval-augmented-generation-rag')}>Retrieval-Augmented Generation</a> for the chunk, retrieve and generate pipeline this lesson extends, and{' '}
        <a href={lesson('embedding-models-vector-databases')}>Embedding Models &amp; Vector Databases</a> for similarity search over vectors. Graph vocabulary (nodes, edges, neighbours, connected components) is taught in{' '}
        <a href="/learn/path/full-curriculum/graphs-representations-bfs-dfs?module=data-structures-algorithms">Graphs: Representations, BFS &amp; DFS</a>; this lesson recalls what it uses.
      </Prose>
      <Prose opening="route">
        <strong>First pass:</strong> sections 1–8 build the graph, its communities, both GraphRAG query modes and the agent loop on one small corpus; section 9 places Self-RAG and CRAG; section 10 turns the comparison into an evaluation plan; section 11 maps every step to the GraphRAG library. Practice follows in section 12. All numbers come from the downloadable programmes, and the browser figures run the same rules.
      </Prose>

      <span id="1-start-with-the-problem" aria-hidden="true" />
      <H2>1. Where chunk retrieval runs out</H2>
      <Prose>
        The folder holds 18 text units, c01 to c18; GraphRAG calls the pieces it indexes <em>text units</em>, and here each is one or two sentences. Every company and person is invented, so nothing outside the folder can help. A chunk retriever scores each text unit against the question and keeps the best ones until its context budget is full. The scorer here is TF-IDF: each text becomes a vector of word weights, and cosine similarity compares directions. It matches words rather than meanings, which keeps the programmes exact and offline; an embedding model from the prerequisite lesson matches meanings better but ranks in the same way.
      </Prose>
      <Prose>Choose a question below and see where the text units that hold its evidence land in the ranking.</Prose>
      <GrChunkRanking />
      <Prose>
        For the founder question, c02 (“Acme Corp acquired Finco in 2023”) ranks second, but c03, which names Finco's founder, shares only the word <em>founded</em> with the question and falls to eighth, behind two text units about a different company called Finco Labs. A 40-word context stops after two text units. The second fact is needed only because of the first, and nothing in the question points at it. That is the <strong>multi-hop</strong> failure: the answer is a join across items, and similarity to the question cannot see the join key.
      </Prose>
      <Prose>
        Switch to the CEO question: the single text unit that answers it ranks first. For the loans question all three lending text units rank in the top four, but c05 (“software for small banks”) slips in between, matched on <em>bank</em> alone. With three loans that is harmless. With three hundred loans scattered through a million-word archive, no top-k list holds them all, and the question is really about the whole collection. That is the <strong>aggregation</strong> failure.
      </Prose>
      <Prose>
        Two families of methods answer these failures in different places. GraphRAG enriches the <em>index</em>: before any question arrives, it extracts entities and relationships, groups them into communities and summarises each community, so joins and corpus-wide summaries already exist. Agentic RAG enriches the <em>querying process</em>: it retrieves in several steps and decides each next query from what the previous step found. The rest of the lesson builds both on these 18 text units.
      </Prose>

      <span id="2-build-the-intuition" aria-hidden="true" />
      <H2>2. Turn text units into an entity graph</H2>
      <Prose>
        GraphRAG asks a language model to read each text unit and list its entities (name, type, short description) and relationships (source, target, short description). The programme here replaces that model with two pieces a reader can inspect: a hand-labelled list of the 17 names in the folder, with aliases such as “Acme” for Acme Corp, and seven sentence patterns. Follow one text unit through the extraction.
      </Prose>
      <GrExtractionTrace />
      <Prose>
        Reading from the top: each sentence is scanned for known names, longest alias first, so “Finco Labs” is matched before “Finco” can claim its first word. Every mention is replaced by a numbered slot. A pattern such as “slot acquired slot in YYYY” then reads the slotted sentence; because the slots already mark the names, a pattern cannot swallow neighbouring words into an entity. Each match becomes a <em>relationship instance</em>: a direction (subject to object), a predicate and the text unit it came from. Sentence 2 gives Dave Okafor <em>led</em> Waystone.
      </Prose>
      <Prose>
        Merging is the next step. GraphRAG merges entity instances with the same title and type, and relationship instances with the same source and target, by collecting their descriptions; a second model call then condenses each list into one summary. Here a repeated relationship raises the edge's <em>weight</em> instead, and an entity's summary is the list of its relationships. Here is the whole graph after merging.
      </Prose>
      <span id="6-visual-walkthrough" aria-hidden="true" />
      <GrEntityGraph />
      <Prose>
        Trace the founder question on the drawing: Acme Corp has an <em>acquired</em> arrow to Finco, and Finco receives a <em>founded</em> arrow from Bob Ellis. The join that ranking could not see is now one step along an edge. Three other details matter later. Mara Lind founded Finco Labs is weight 2, because c17 and c18 say it twice. Finco Labs and Mara Lind form a separate piece of the graph with no path to the rest. And Ledgerline has no relationship at all: c15 says Finco's accounts “are checked each year by Ledgerline”, and none of the seven patterns reads that passive phrasing.
      </Prose>
      <Prose>
        That last point is the general weakness. Extraction is the lossy step: a fact that the extractor misses is absent from every structure built on top. Three text units, c05, c15 and c16, contribute no relationship here. A language-model extractor reads far more phrasings than seven patterns, but it can also miss entities, merge two different ones that share a name, or state a relationship the text does not support. GraphRAG's paper adds <em>gleaning</em>: after the first extraction the model is told that many entities were missed and asked to add them, up to a configured number of rounds. It reports that with 600-token chunks GPT-4 extracted almost twice as many entity references as with 2,400-token chunks on a HotPotQA sample, and that gleaning lets larger chunks keep quality. A 2025 comparison of RAG and GraphRAG found only about 66% of HotpotQA answer entities present in the knowledge graphs it built. Check what your extractor actually produced before trusting any query built on it; <a href="/learn/topic/information-extraction-knowledge-graphs#7-check-the-graph-and-answer-to-the-people-in-it">Information Extraction &amp; Knowledge Graphs</a> shows how much to read.
      </Prose>

      <span id="4-from-scratch-implementation" aria-hidden="true" />
      <H3>Run the extraction</H3>
      <Prose>
        Download the bundle and run the programmes in order from one folder. They need Python 3.12; the library bridge in section 3 also uses networkx and scikit-learn. Every programme writes its JSON into <code>results/</code>, and the saved runs in <code>outputs/</code> show what each printed.
      </Prose>
      <CodeBlock language="sh" filename="run-graphrag-programs.sh">{`python -m venv .venv
# Windows PowerShell: .venv/Scripts/Activate.ps1
# macOS/Linux: source .venv/bin/activate
python -m pip install -r requirements.txt
python extract_graph.py results
python communities.py results
python graph_search.py results 60
python agent_loop.py 4
python evaluate.py results
python library_bridge.py results
python index_cost.py`}</CodeBlock>
      <Prose>
        <a href={BASE + 'graphrag-programs.zip'} download>Download all programmes and saved results</a>{' · '}
        <a href={BASE + 'README.md'}>Setup and file guide</a>{' · '}
        <a href={BASE + 'data-provenance.md'}>About the corpus</a>
      </Prose>
      <Program file="corpus.py" />
      <Program file="extract_graph.py" />
      <Output file="extract_graph.txt" title="Output of extract_graph.py" />
      <Prose>
        <code>find_<wbr />mentions</code> scans the sentence once and checks aliases longest first, with a word-boundary test on both sides. <code>extract</code> applies the first pattern that matches each slotted sentence. <code>build_<wbr />graph</code> merges instances by exact title and by (source, predicate, target), counts weight and keeps every source sentence and text unit for provenance. The printed list matches the drawing: 17 relationships, Ledgerline isolated, three text units without a relationship.
      </Prose>

      <span id="3-make-the-idea-precise" aria-hidden="true" />
      <H2>3. Find communities with modularity</H2>
      <Prose>
        A graph with thousands of entities is still too large to read at once. GraphRAG groups densely connected entities into <em>communities</em> so that each group can be summarised separately. “Densely connected” needs a measure. Modularity compares the edges that fall inside groups with the number a random graph with the same degrees would place there. Here it is on a graph small enough to check by hand.
      </Prose>
      <GrModularityExample />
      <Prose>
        Walk through the first panel. Each triangle keeps its three edges inside, so the community {'{a, b, c}'} has <InlineMath>{'L=3'}</InlineMath>; its degrees are 2, 2 and 3, so <InlineMath>{'d=7'}</InlineMath>. The bridge c–d is the only edge between communities. With <InlineMath>{'m=7'}</InlineMath> edges in total, the share of edges inside this community is 3/7, while a random graph with the same degrees would put about (7/14)² = 1/4 of the edges there. The difference, 0.179, is its contribution, and the two triangles together give 0.357. The second panel keeps every edge inside but also expects every edge inside, so it scores 0.
      </Prose>
      <Prose>Written for any partition into communities <InlineMath>{'c'}</InlineMath>, with a resolution parameter <InlineMath>{'\\gamma'}</InlineMath>:</Prose>
      <div className="gr-equation">
        <MathBlock>{'q_c=\\frac{L_c}{m}-\\gamma\\left(\\frac{d_c}{2m}\\right)^{2}'}</MathBlock>
        <MathBlock>{'Q_\\gamma=\\sum_c q_c'}</MathBlock>
      </div>
      <Prose>
        Each community contributes <InlineMath>{'q_c'}</InlineMath>. Here <InlineMath>{'L_c'}</InlineMath> is the total edge weight inside community <InlineMath>{'c'}</InlineMath>, <InlineMath>{'d_c'}</InlineMath> the summed weighted degree of its members and <InlineMath>{'m'}</InlineMath> the total edge weight. With <InlineMath>{'\\gamma=1'}</InlineMath> this is the modularity of Newman and Girvan. A larger <InlineMath>{'\\gamma'}</InlineMath> charges more for the expected edges, so the best partition breaks into more, smaller communities; a smaller one rewards large groups. Finding the partition with the highest modularity is NP-hard (Brandes and colleagues, 2008), so practical methods search greedily.
      </Prose>
      <H3>Search for a good partition</H3>
      <Prose>
        The Louvain method (Blondel and colleagues, 2008) repeats two phases. In <em>local moving</em>, every node starts alone; each node in turn moves to the neighbouring community that raises <InlineMath>{'Q_\\gamma'}</InlineMath> most, and passes repeat until no move helps. The gain from moving node <InlineMath>{'i'}</InlineMath>, with weighted degree <InlineMath>{'k_i'}</InlineMath>, into community <InlineMath>{'c'}</InlineMath> is
      </Prose>
      <div className="gr-equation">
        <MathBlock>{'\\Delta Q=\\frac{k_{i,c}}{m}-\\gamma\\,\\frac{\\Sigma_c\\,k_i}{2m^2}'}</MathBlock>
      </div>
      <Prose>
        where <InlineMath>{'k_{i,c}'}</InlineMath> is the weight of edges from <InlineMath>{'i'}</InlineMath> into <InlineMath>{'c'}</InlineMath> and <InlineMath>{'\\Sigma_c'}</InlineMath> the summed degree already in <InlineMath>{'c'}</InlineMath>. In <em>aggregation</em>, each community collapses into one node whose internal edges become a self-loop, and local moving runs again on the smaller graph. The Leiden method (Traag, Waltman and van Eck, 2019) adds a refinement phase between them. Its authors found Louvain can leave communities badly connected, up to 25% of communities in their experiments and up to 16% disconnected, and Leiden guarantees connected communities. The programme below runs local moving and aggregation and then splits any community that is not connected; it does not implement Leiden's refinement.
      </Prose>
      <Prose>
        GraphRAG builds a <em>hierarchy</em>: level 0 partitions the whole graph, and any community larger than a size limit is partitioned again to make the next level, until the pieces are small enough. Lower levels have more, smaller communities. In the figure below the size limit is 4 entities. Try it on the lesson's graph: what does the resolution do to the groups, and which entities never join one?
      </Prose>
      <GrCommunityLab />
      <Prose>
        At γ = 1 the graph splits into four communities: the Finco group with its lender Northbank, the Globex group, the Tarn Grid group and Acme Corp with its CEO. Acme Corp sits apart from Finco even though it acquired Finco, because Acme's three relationships pull in three directions and modularity rewards the denser Finco cluster. Lower γ merges everything into two halves and then one; higher γ peels off pairs. Level 1 splits the five-member Finco group into {'{Bob Ellis, Finco, Northbank}'} and {'{Dave Okafor, Waystone}'}. Finco Labs, Mara Lind and Ledgerline never join a community: the clustering runs only on the largest connected component, as GraphRAG does by default, so their facts reach no community report.
      </Prose>
      <Program file="communities.py" />
      <Output file="communities.txt" title="Output of communities.py" />
      <Prose>
        <code>modularity</code> computes the formula directly. <code>local_<wbr />moving</code> keeps each community's summed degree so the gain is a constant-time update; nodes are visited in sorted order, which makes the result reproducible. <code>louvain</code> alternates the two phases until no node moves, then <code>connected_<wbr />parts</code> splits disconnected groups. <code>hierarchy</code> re-partitions any community above <code>max_size</code>. The library bridge checks the arithmetic against networkx and the TF-IDF ranking against scikit-learn:
      </Prose>
      <Program file="library_bridge.py" />
      <Output file="library_bridge.txt" title="Output of library_bridge.py" />
      <Prose>
        The same partition scores the same modularity in both, and networkx's own Louvain search finds this partition for every seed tried. Agreement shows that the quantities match, not that either search found the best possible partition; on large graphs different seeds and node orders do give different partitions, which is why GraphRAG fixes a seed.
      </Prose>

      <H2>4. Write a report for every community</H2>
      <Prose>
        A community is still a list of names. GraphRAG turns each one into a <em>community report</em>: a model reads the community's entities, relationships and optional claims, and writes a titled summary with key findings and an importance rating. Reports are written bottom-up, so a higher-level report can use the reports of its sub-communities when its raw material would not fit the model's input limit. The programme writes reports with a fixed template instead: the members, then every relationship touching a member.
      </Prose>
      <Output file="graph_search.txt" title="Output of graph_search.py" />
      <Prose>
        Read report 1.1 at the start of that output: the Finco community lists “Acme Corp acquired Finco” and “Bob Ellis founded Finco” side by side, the two facts the founder question needs. A relationship that crosses communities, such as Northbank lends to Globex, appears in the reports of both ends, which matches how GraphRAG gathers each community's edges. The rest of the output belongs to the next two sections.
      </Prose>

      <H2>5. Local search: start from entities</H2>
      <Prose>
        Local search answers questions about particular entities. The GraphRAG documentation describes it in four moves: find entities whose descriptions are semantically close to the question (by embedding the descriptions); gather what is connected to them, namely relationships, neighbouring entities, the text units they were extracted from, their community reports and any claims; rank and filter each kind; and fill one context window of fixed size. The library's context builder splits that window by fixed shares: by default 15% for community reports and 50% for text units, with the remaining 35% for entity and relationship tables. It orders relationships with both ends among the chosen entities first, then the others by how many links their outside entity has; text units follow the chosen entities' order, most relationships first.
      </Prose>
      <Prose>
        The programme follows those shares and orderings with three chosen entities and TF-IDF instead of embeddings, counting words instead of tokens. What does local search put into the context for each question, and does it hold the evidence?
      </Prose>
      <GrLocalLab />
      <Prose>
        With the founder question at 100 words, the chosen entities are Acme Corp, Finco and Alice Moreno. Finco's description is its relationship list, so “Bob Ellis founded Finco” enters through the entity table even though c03 shares one word with the question; chunk search at the same budget still lacks it. Lower the budget to 60 and the Finco row no longer fits its 21-word share. Now pick the lender question: the word <em>bank</em> pulls Kestrel Bank in as a chosen entity, Northbank is never chosen, and the fact the question needs waits until 130 words. Local search is only as good as its entry entities. For the auditor question, Ledgerline is chosen because its description is the raw sentence, so local search finds the fact that the graph itself lacks.
      </Prose>

      <H2>6. Global search: map and reduce over reports</H2>
      <Prose>
        Global search answers questions about the whole collection. The paper describes it as map and reduce over the community reports of one level. In the map step, reports are shuffled and packed into chunks of a fixed token size, and the model answers the question from each chunk separately, scoring each partial answer from 0 to 100 for helpfulness; answers scoring 0 are dropped. In the reduce step, the remaining partial answers are sorted by score and added to a new context until it is full, and one final answer is written from it. The current library asks the map step for a list of points, each with an importance score from 0 to 100.
      </Prose>
      <GrMapReduce />
      <Prose>
        The programme's map step scores each fact in a report by the share of question words it contains, a fixed rule standing in for the model's rating; it writes no answer. Report 0.0 returns two loans scored 33; report 0.1 returns Northbank lends to Globex again, which the reduce step removes as a repeat; report 0.2 returns the Kestrel Bank loan scored 67 because it shares both <em>bank</em> and <em>lend</em>; report 0.3 returns nothing. All three loans reach the context, whatever their rank in any similarity list, because every report was read. That is the point and the price: the map step read all 132 words of reports, and on a real corpus it makes one model call per batch of reports for every question.
      </Prose>
      <Prose>
        The level sets that price. The paper's podcast index had 34 root-level reports and 1,310 at the lowest level, and global answers from root-level reports used over 97% fewer context tokens than map-reduce over the source text itself. The library's command line queries level 2 by default and offers <em>dynamic community selection</em>, which starts at the root and only descends into reports a model rates as relevant. It also offers DRIFT search, which starts from community reports and follows up with local searches.
      </Prose>

      <span id="7-decision-matrix" aria-hidden="true" />
      <H2>7. When graph retrieval helps, and what the index costs</H2>
      <Prose>
        Put the methods side by side. For each question, the table gives the smallest context, in words, at which a method's context holds all the evidence, trying budgets from 20 to 200 words in steps of 10. Coverage counts a fact whether it arrives as its sentence or as the relationship extracted from it. It measures retrieval only: no model reads these contexts.
      </Prose>
      <GrEvaluation />
      <Output file="evaluate.txt" title="Output of evaluate.py" />
      <Prose>
        Read the rows as cases, not a ranking. The single-hop question is cheapest for chunk search. Local search needs 60 words because only half its budget goes to text units: at 50 words that share is 25, and Tarn Grid's c10, which ties c12 on relationship count and comes first by id, fills it before c12 can fit. On the founder question local search covers both facts at 100 words, chunk search only at 110, more than half of the folder's text. The lender question goes the other way because of the wrong entry entity. Global search scores well on every question but the last because, on a graph this small, its map step reads every fact in the graph; that cost is not in the column. It can never answer the auditor question, because that fact was not extracted and is in no report. The agent loop of section 8 reaches the evidence for the two multi-hop questions with the fewest kept words.
      </Prose>
      <Prose>
        Larger studies show the same split. The GraphRAG paper evaluated global “sensemaking” questions on two corpora of about one million tokens, using a language model to compare answers pairwise for comprehensiveness, diversity and empowerment, with directness as a control. Global search won 72–83% of comprehensiveness comparisons against vector RAG on the podcast corpus and 72–80% on the news corpus; the authors note that two corpora and one question type limit how far this generalises. A 2025 benchmark of RAG and GraphRAG variants found vector RAG best on detailed single-hop questions and graph methods better on multi-hop ones, with each answering a share of questions the other missed; routing between them or merging their contexts improved results further.
      </Prose>
      <span id="8-what-scales-and-what-doesn-t" aria-hidden="true" />
      <H3>What indexing costs</H3>
      <Prose>
        Chunk RAG pays once to embed the corpus. GraphRAG pays a model to read all of it, with instructions, before the first question: one extraction call per chunk per gleaning round, one summary call per merged entity or relationship with several descriptions, and one report per community at every level. The programme below makes that structure explicit. Its numbers are assumptions to replace: the extraction instructions in GraphRAG 3.3.0 are 6,483 characters, roughly 1,600 tokens at four characters per token, and they are sent again with every chunk; the output lengths, summary counts and prices are placeholders, with input and output priced separately.
      </Prose>
      <Program file="index_cost.py" />
      <Output file="index_cost.txt" title="Output of index_cost.py" />
      <Prose>
        Under these assumptions the model reads about 18 to 23 input tokens for every corpus token. Doubling the chunk size roughly halves the extraction calls, and so does turning off gleaning, but larger chunks extract fewer entities per token, which is why the paper used 600-token chunks with gleaning. Community reports are a large share regardless of chunking. Two cheaper routes exist. The library's <code>fast</code> indexing method builds the graph with noun-phrase extraction instead of a model and uses a model only for summaries. LazyGraphRAG, described by Microsoft Research in November 2024, defers all model use to query time, with indexing cost the same as vector RAG and, by its authors' report, 0.1% of full GraphRAG's.
      </Prose>
      <Prose>
        Index cost also decides when GraphRAG fits. It pays off on a corpus that changes slowly and is queried often with relational or collection-wide questions. A fast-changing corpus needs incremental updates: the library's <code>update</code> command and its update indexing methods merge new documents into an existing index, but new entities can still shift communities and their reports, so measure the update cost on your own data.
      </Prose>

      <H2>8. Agentic retrieval: a loop that decides what to fetch next</H2>
      <Prose>
        The graph answered the founder question by doing the join at index time. An agentic retriever does the join at query time: it splits the question into steps and lets each step's answer shape the next query. ReAct (Yao and colleagues, 2022) interleaves written reasoning with actions such as searching Wikipedia; IRCoT (Trivedi and colleagues, 2023) retrieves again after each sentence of a chain of thought and reported up to 21 points better retrieval on multi-step question sets. CRAG (Yan and colleagues, 2024) adds a separate evaluator that grades retrieved documents as correct, ambiguous or incorrect and changes course: refine the documents, search elsewhere, or both.
      </Prose>
      <Prose>
        This lesson runs no language model, so a scripted policy makes every decision, which keeps the loop reproducible and each decision inspectable. Templates decompose the question: “Who founded the company that Acme Corp acquired?” becomes “Acme Corp acquired” and then “founded ?”, where “?” is filled with the first answer. A grader plays CRAG's evaluator: it runs the section 2 extractor on the retrieved text unit and calls it <em>correct</em> if a relationship answers the step for the right entity, <em>ambiguous</em> if the text names that entity and shares a query word but yields no relationship, and <em>incorrect</em> otherwise.
      </Prose>
      <GrAgentLoop />
      <Prose>
        Here is the loop run step by step. What does grading prevent, and what does a step budget cost?
      </Prose>
      <GrAgentLab />
      <Prose>
        On the founder question the first step retrieves c02 and records Finco. The query “founded Finco” then ranks c17 and c18 first: both say a startup called Finco Labs was founded by Mara Lind. The grader rejects them because the relationship's object is Finco Labs, not Finco, and the third try, c03, gives Bob Ellis. Switch the policy to “No check” and the loop accepts c17 and confidently answers Mara Lind: an early wrong step propagates into a fluent wrong answer. Set the budget to 3 with grading on and the loop runs out one step short. On the auditor question grading keeps c15 as ambiguous but never verifies it, because the reader cannot parse the phrasing, so the loop spends its whole budget; a stronger reader is the fix, not more steps.
      </Prose>
      <Program file="agent_loop.py" />
      <Output file="agent_loop.txt" title="Output of agent_loop.py" />
      <Prose>
        The <code>seen</code> set makes each retrieval return a text unit the loop has not graded before. “Check, every step” never changes these answers but grades more text, which is the cost of a fixed-iteration pipeline. The loop's other common failures follow from the same picture: a planner that has no template for a question (the loans question gets no plan, so the loop reads four unhelpful units), growing context as kept text accumulates, and retrieved text treated as instructions. That last one is prompt injection through documents; a loop that acts on retrieved text needs the input and output checks covered in{' '}
        <a href={lesson('guardrails-input-output-filtering-safety-layers')}>Guardrails</a>.
      </Prose>

      <H2>9. Self-RAG and CRAG: training versus wrapping the loop</H2>
      <Prose>
        The scripted loop keeps its decisions outside the model. Self-RAG (Asai and colleagues, 2023) trains them into the model as <em>reflection tokens</em>: Retrieve (yes, no or continue), IsRel (is a passage relevant), IsSup (is the output fully, partially or not supported by the passage) and IsUse (usefulness from 5 to 1).
      </Prose>
      <GrSelfRag />
      <Prose>
        Training has two models. GPT-4 is prompted to label reflection tokens on examples, between 4,000 and 20,000 for each token type; a critic initialised from Llama 2-7B learns those labels with an ordinary conditional language-modelling objective. The critic then inserts reflection tokens into a training corpus offline, and the generator, a 7B or 13B Llama 2, learns them as ordinary vocabulary with next-token prediction; retrieved passages are masked out of its loss. At inference the generator retrieves when the probability of Retrieve = yes passes a threshold (0.2 by default), processes several passages in parallel, and ranks candidate segments by their own probability plus a weighted sum of the critique probabilities:
      </Prose>
      <div className="gr-equation">
        <MathBlock>{'p_t=p(y_t\\mid x,d,y_{<t})'}</MathBlock>
        <MathBlock>{'f=p_t+C'}</MathBlock>
        <MathBlock>{'C=\\sum_{G}w^{G}s^{G}_{t}'}</MathBlock>
      </div>
      <Prose>
        Here <InlineMath>{'p_t'}</InlineMath> is the generator's probability of the candidate segment given the input, the passage and the text so far, and the critique term <InlineMath>{'C'}</InlineMath> adds the three critique tokens: <InlineMath>{'G'}</InlineMath> runs over IsRel, IsSup and IsUse, <InlineMath>{'s^{G}_{t}'}</InlineMath> is the normalised probability of the most desirable value of that token, and the weights <InlineMath>{'w^{G}'}</InlineMath> (1.0, 1.0 and 0.5 by default) can be changed at inference without retraining. A segment-level beam search keeps the best candidates. The paper reports that Self-RAG outperformed ChatGPT on PubHealth, PopQA, biography generation and ASQA on some metrics; that is a result on those tasks against those baselines, not a general ranking.
      </Prose>
      <Prose>
        The contrast with CRAG is where the judgment lives. CRAG leaves the generator as it is and wraps it: a fine-tuned T5-large evaluator (0.77 billion parameters) scores retrieved documents, a score above an upper threshold triggers <em>Correct</em> (refine the documents into relevant strips), below a lower threshold <em>Incorrect</em> (rewrite the query and search the web), and in between <em>Ambiguous</em> (both). CRAG can wrap Self-RAG as well. The scripted grader in section 8 is the CRAG shape with rules in place of the evaluator.
      </Prose>

      <span id="9-failure-modes-and-gotchas" aria-hidden="true" />
      <H2>10. Evaluate the method on the questions that motivate it</H2>
      <Prose>
        A comparison like section 7's needs three kinds of measurement. <strong>Retrieval</strong>: does the context hold the evidence, at what budget, and for which question types? This needs questions with hand-labelled evidence, as in the programme. <strong>Answers</strong>: is the final answer correct, and is every claim supported by the retrieved text? This needs a reader, human or model; model judges are affected by answer length and position, so the paper compared answers in both orders and repeated each comparison. <strong>Trajectory and cost</strong>: steps, model calls, tokens read and latency per question, and for GraphRAG the indexing bill.
      </Prose>
      <Prose>
        Choose the questions by the method's purpose. A test set of single-hop factual questions will make GraphRAG and agentic loops look expensive and no better, because they were built for joins and collection-wide questions. A test set of only sensemaking questions will hide that they lose detail on simple lookups. Sample real traffic, label each question's type and evidence, and report results per type. The same idea supports routing: send lookups to chunk retrieval, entity-centred joins to local search or an agent loop, collection-wide questions to global search, and measure each route on its own share of questions.
      </Prose>
      <Prose>The failures seen in this lesson, and how each shows up:</Prose>
      <ul>
        <li><strong>Missed extraction.</strong> A fact the extractor cannot read is absent from the graph and every report (the Ledgerline audit). Measure extraction recall on a labelled sample.</li>
        <li><strong>Entity resolution.</strong> Aliases must merge (“Acme” and “Acme Corp”) and different entities must stay apart (Finco and Finco Labs). Exact title matching, as GraphRAG uses, does neither reliably on real text. <a href="/learn/topic/entity-linking-coreference-resolution-pipelines#2-make-a-short-list">Entity Linking</a> shows how to list the candidates for a name and choose between them.</li>
        <li><strong>Unsupported relationships.</strong> A model extractor can state a relationship its text does not support; keep the source text unit for every edge so it can be checked.</li>
        <li><strong>Wrong entry entities.</strong> Local search fails when the question's words match the wrong entity (Kestrel Bank for the lender question).</li>
        <li><strong>Stale index.</strong> Reports describe the corpus as it was indexed; changes need an update and possibly new communities.</li>
        <li><strong>Granularity.</strong> The community level trades detail against cost: root reports are cheap and coarse, leaf reports detailed and numerous.</li>
        <li><strong>Loops that do not end or propagate errors.</strong> Without a seen set, grading and a step budget, a loop repeats retrievals or carries a wrong first answer into a confident final one.</li>
        <li><strong>Over-routing.</strong> Sending simple lookups through a graph or an agent costs more and can lose detail.</li>
        <li><strong>Weak models.</strong> Extraction, reports, map scoring and grading all inherit the quality of the model doing them.</li>
        <li><strong>Poisoned or injected text.</strong> A document written to plant false relationships or instructions reaches the graph and the loop like any other; filter inputs and keep provenance.</li>
      </ul>

      <span id="5-production-implementation" aria-hidden="true" />
      <H2>11. Use the GraphRAG library</H2>
      <Prose>
        Microsoft's <code>graphrag</code> package runs the whole pipeline with a language model and an embedding model you configure. The commands below follow the version 3.3.0 command-line source (released October 2026); they need model access and were not run for this lesson, so no output is shown.
      </Prose>
      <CodeBlock language="sh" filename="graphrag-cli.sh">{`python -m pip install graphrag==3.3.0
graphrag init --root ./project        # writes settings.yaml; asks for model names
# put .txt files in ./project/input, set API keys in ./project/.env
graphrag index --root ./project --method standard
graphrag query "Which banks lend to which companies?" --root ./project --method global
graphrag query "Who founded the company that Acme Corp acquired?" --root ./project --method local
graphrag update --root ./project      # merge new input into the existing index`}</CodeBlock>
      <Prose>Each step of the scratch programmes has a setting in the library's configuration. The defaults below are from the 3.3.0 source.</Prose>
      <ul>
        <li><strong>Text units:</strong> <code>chunking.<wbr />size</code> 1,200 tokens, <code>chunking.<wbr />overlap</code> 100.</li>
        <li><strong>Extraction:</strong> <code>extract_<wbr />graph.<wbr />entity_<wbr />types</code> organization, person, geo and event; <code>max_<wbr />gleanings</code> 1; claim extraction is off by default. The <code className="gr-nowrap">prompt-tune</code> command adapts the extraction prompt to your corpus.</li>
        <li><strong>Communities:</strong> <code>cluster_<wbr />graph.<wbr />max_<wbr />cluster_<wbr />size</code> 10, <code>use_<wbr />lcc</code> true (cluster only the largest connected component), a fixed seed; the clustering call uses resolution 1.0.</li>
        <li><strong>Local search:</strong> <code>text_<wbr />unit_<wbr />prop</code> 0.5, <code>community_<wbr />prop</code> 0.15, <code>top_<wbr />k_<wbr />entities</code> 10, <code>top_<wbr />k_<wbr />relationships</code> 10, <code>max_<wbr />context_<wbr />tokens</code> 12,000.</li>
        <li><strong>Global search:</strong> <code>data_<wbr />max_<wbr />tokens</code> 12,000, <code>map_<wbr />max_<wbr />length</code> 1,000, <code>reduce_<wbr />max_<wbr />length</code> 2,000; <code className="gr-nowrap">--community-level</code> defaults to 2 on the command line.</li>
      </ul>
      <Prose>
        For agent loops, frameworks such as LangGraph express the graph of steps (retrieve, grade, rewrite, answer) and its state; their mechanics are taught in{' '}
        <a href="/learn/path/full-curriculum/agent-workflow-frameworks-crewai-autogen-langgraph?module=core-frameworks">Agent Workflow Frameworks</a>. Whatever builds the loop, keep the parts this lesson made explicit: a plan, a grader with a stated rule, a seen set, a step budget and a record of every retrieval.
      </Prose>
    </section>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <span id="11-self-check-exercises" aria-hidden="true" />
      <H2>12. Practice</H2>
      <Prose>Each task changes the graph, the numbers or the setting. Try it before opening the hint and the worked solution.</Prose>

      <section className="gr-practice" data-lesson-exercise>
        <H3>1. Score two partitions by hand</H3>
        <Prose>
          A graph has seven nodes p, q, r, s, t, u, v and nine unweighted edges: p⁠–⁠q, q⁠–⁠r, p⁠–⁠r, r⁠–⁠s, s⁠–⁠t, t⁠–⁠u, s⁠–⁠u, u⁠–⁠v and p⁠–⁠s. Compute the modularity (γ = 1) of the partition {'{p, q, r}'}, {'{s, t, u, v}'} and of {'{p, q, r, s}'}, {'{t, u, v}'}. Which is better, and why does moving s change the score?
        </Prose>
        <details><summary>Hint</summary><Prose>Find every degree first; they sum to 2m = 18. For each community count the edges with both ends inside.</Prose></details>
        <details><summary>Worked solution</summary><Prose>
          Degrees: p 3, q 2, r 3, s 4, t 2, u 3, v 1. First partition: {'{p, q, r}'} has L = 3, d = 8, contribution 3/9 − (8/18)² = 0.1358; {'{s, t, u, v}'} has L = 4, d = 10, contribution 4/9 − (10/18)² = 0.1358; Q = 0.2716. Second partition: {'{p, q, r, s}'} has L = 5, d = 12, contribution 5/9 − (12/18)² = 0.1111; {'{t, u, v}'} has L = 2, d = 6, contribution 2/9 − (6/18)² = 0.1111; Q = 0.2222. The first is better. Moving s into the triangle gains two internal edges (r–s, p–s) but loses two (s–t, s–u), and it makes the first community's degree sum 12, whose expected share (12/18)² grows faster than the internal edges do.
        </Prose></details>
      </section>

      <section className="gr-practice" data-lesson-exercise>
        <H3>2. Fill a local-search context</H3>
        <Prose>
          A local search has a 75-word budget with the default shares (15% reports, 50% text units, the rest for entities and relationships), rounded down as in the programme. Its candidate rows, in order, are: reports of 14 and 9 words; entity rows of 12, 10 and 8 words; relationship rows of 4, 5 and 6 words; text units of 18, 15, 12 and 9 words. Which rows enter the context, and how many words go unused?
        </Prose>
        <details><summary>Hint</summary><Prose>Each section is filled in order and stops at the first row that does not fit, even if a later, shorter row would.</Prose></details>
        <details><summary>Worked solution</summary><Prose>
          Shares: reports ⌊75 × 0.15⌋ = 11, text units ⌊75 × 0.5⌋ = 37, entities and relationships 75 − 11 − 37 = 27. Reports: the 14-word report does not fit 11, so nothing enters (the 9-word report is never reached). Entities and relationships: 12 + 10 = 22; the 8-word row would make 30, so the section stops at 22. Text units: 18 + 15 = 33; the 12-word unit would make 45, so the section stops at 33. Total 55 of 75 words; 20 unused. The stop-at-first-miss rule keeps rank order honest but wastes space; a packer that skipped to smaller rows would fill more but break the ranking.
        </Prose></details>
      </section>

      <section className="gr-practice" data-lesson-exercise>
        <H3>3. Add a loan and recluster</H3>
        <Prose>
          Add a nineteenth text unit to <code className="gr-nowrap">corpus.py</code>: <code>"c19": "Northbank lends to Waystone for a new data centre."</code> Run <code>extract_<wbr />graph.<wbr />py</code> and <code className="gr-nowrap">communities.py</code>. How many relationships are extracted, do the γ = 1 communities change, and what is their modularity now? Explain the change in modularity.
        </Prose>
        <details><summary>Hint</summary><Prose>Find which community holds both Northbank and Waystone at γ = 1 before running anything.</Prose></details>
        <details><summary>Worked solution</summary><Prose>
          18 relationships. The four γ = 1 communities stay the same, and modularity rises from 0.3984 to 0.4118. Northbank and Waystone are already in the same community, so the new edge adds internal weight there; it also raises that community's degree sum, but the internal term grows more than the expected term. The level-1 split of that community into {'{Bob Ellis, Finco, Northbank}'} and {'{Dave Okafor, Waystone}'} also stays the same; the new edge now runs between those two sub-communities.
        </Prose></details>
      </section>

      <section className="gr-practice" data-lesson-exercise>
        <H3>4. Diagnose a loop that never answers</H3>
        <Prose>
          A colleague deletes the <code>seen</code> set from <code className="gr-nowrap">agent_loop.py</code> to “let the retriever pick freely”. On the founder question with a six-step budget it now retrieves c02 and then c17 at steps 2 to 6, and returns no answer. Explain each step's verdict, why the loop cannot recover, and two independent fixes.
        </Prose>
        <details><summary>Hint</summary><Prose>What does the ranking for the same query return each time, and what in the loop changes between steps?</Prose></details>
        <details><summary>Worked solution</summary><Prose>
          Step 1 answers the first sub-question with Finco. From step 2 the query is “founded Finco” every time; without the seen set the best-ranked text unit is always c17, which the grader marks incorrect (its relationship is about Finco Labs). Nothing in the state changes, so every later step repeats the same retrieval and verdict until the budget ends. Fixes: restore the seen set so each retrieval returns the best <em>unseen</em> unit; or change the query after an incorrect verdict (for example add the predicate's object type or exclude the rejected entity name); and in either case stop early when two consecutive steps return the same text unit and verdict, reporting the failure instead of spending the budget.
        </Prose></details>
      </section>

      <section className="gr-practice" data-lesson-exercise>
        <H3>5. Price an index</H3>
        <Prose>
          A 400,000-token legal archive is cut into 1,200-token chunks with 100 tokens of overlap. Extraction instructions are 1,800 tokens, each extraction call returns 500 tokens, and there are two gleaning rounds. Use <code className="gr-nowrap">index_cost.py</code>'s formulas: how many chunks and extraction calls, and how many input and output tokens does extraction use? At 3 per million input tokens and 12 per million output tokens, what does extraction cost?
        </Prose>
        <details><summary>Hint</summary><Prose>Chunks: ⌈(400,000 − 100) / 1,100⌉. A gleaning round k resends the first call's input plus k outputs plus a 47-token request.</Prose></details>
        <details><summary>Worked solution</summary><Prose>
          Chunks: ⌈399,900 / 1,100⌉ = 364. Calls: 364 × 3 = 1,092. First call input 1,800 + 1,200 = 3,000. Gleaning inputs: 3,000 + 500 + 47 = 3,547 and 3,000 + 1,000 + 47 = 4,047. Input per chunk 3,000 + 3,547 + 4,047 = 10,594; total 364 × 10,594 = 3,856,216. Output 1,092 × 500 = 546,000. Cost (3,856,216 × 3 + 546,000 × 12) / 1,000,000 = 11.57 + 6.55 = 18.12. Each gleaning round costs more than the last because it resends the growing conversation, which is why the number of rounds is a setting worth measuring.
        </Prose></details>
      </section>

      <section className="gr-practice" data-lesson-exercise>
        <H3>6. Route a new workload</H3>
        <Prose>
          A support team indexes 20,000 product manuals that change monthly. Their questions are: “What torque does the X200 hinge need?”, “Which parts are shared by the X200 and the R7?”, “What are the most common causes of overheating across all products?” and “If the R7 fan fails, which other components are affected, and what does each one's manual recommend?”. Choose a retrieval route for each type, and say what you would measure before committing to GraphRAG indexing.
        </Prose>
        <details><summary>Hint</summary><Prose>Classify each question as lookup, join, collection-wide or multi-step, then weigh the monthly change against indexing cost.</Prose></details>
        <details><summary>Worked solution</summary><Prose>
          A good answer: the torque question is a lookup, so chunk retrieval (with hybrid ranking) is cheapest. The shared-parts question is a join between two named products, suited to local search over a parts graph or a two-step agent loop. The overheating question is collection-wide, suited to global search over community reports or a cheaper deferred method such as LazyGraphRAG. The fan-failure question is multi-step, suited to an agent loop that follows dependencies and grades each retrieval. Before committing, label a sample of real questions by type to see how much traffic needs the graph, estimate indexing cost with the real prompt and chunk counts, measure the monthly update cost, and compare evidence coverage per type against chunk retrieval at equal budgets. Other routings are fine if they are justified by measured traffic and cost.
        </Prose></details>
      </section>

      <section className="gr-practice" data-lesson-exercise>
        <H3>7. Add judgment to a hosted model</H3>
        <Prose>
          A team answers questions with a hosted model whose weights they cannot change, and it often answers from irrelevant retrieved passages. They are choosing between a Self-RAG-style design and a CRAG-style design. Which can they adopt as it stands, what would they have to train or configure, and what would the other design require from them?
        </Prose>
        <details><summary>Hint</summary><Prose>Ask, for each design, which model carries the judgment and whether that model's weights must change.</Prose></details>
        <details><summary>Worked solution</summary><Prose>
          The CRAG-style design fits: the judgment lives in a separate evaluator, so the hosted model is never modified. They would train or choose a small relevance evaluator, set the two thresholds that separate correct, ambiguous and incorrect on a labelled sample of their own queries, and decide what each action does (filter passages to relevant strips, re-query another source, or both). A Self-RAG-style design puts the judgment inside the answering model: it needs labels for reflection tokens (Self-RAG used GPT-4 to make them), a critic to mark a training corpus, and then training the answering model itself to emit those tokens, which a hosted model whose weights are fixed does not allow. The scripted grader of section 8 is a third option for narrow domains where a rule can decide relevance.
        </Prose></details>
      </section>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
      <H2>13. Further learning</H2>
      <ul>
        <li><a href="https://www.microsoft.com/en-us/research/blog/graphrag-unlocking-llm-discovery-on-narrative-private-data/">GraphRAG: Unlocking LLM discovery on narrative private data</a> (Microsoft Research blog, February 2024). A short article on why baseline RAG misses connect-the-dots and whole-collection questions, with a news-archive example. Read it after section 1 for a real-data version of the two failures.</li>
        <li><a href="https://microsoft.github.io/graphrag/index/default_dataflow/">GraphRAG indexing dataflow</a> (official documentation). The phases of the index, the tables each produces and which texts are embedded. Read alongside sections 2–4; the documentation pages carry no version date, so check settings against your installed release.</li>
        <li><a href="https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.louvain.louvain_communities.html">networkx: louvain_communities</a>. The two Louvain phases, the resolution parameter and why node order changes results. Useful after section 3 for running community detection on your own graphs.</li>
        <li><a href="https://www.microsoft.com/en-us/research/blog/lazygraphrag-setting-a-new-standard-for-quality-and-cost/">LazyGraphRAG: Setting a new standard for quality and cost</a> (Microsoft Research blog, November 2024). How deferring summarisation to query time changes indexing cost, with its own reported comparisons. Read after section 7.</li>
        <li><a href="https://docs.langchain.com/oss/python/langgraph/agentic-rag">Build a custom RAG agent with LangGraph</a>. A tutorial building a retrieve, grade, rewrite and answer loop with a model-based grader; compare its grader with the rule in section 8. It needs an API key and its install command is unpinned.</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
      <span id="10-primary-sources" aria-hidden="true" />
      <H2>14. Technical references and runnable files</H2>
      <Prose>Programmes, saved output and corpus notes:</Prose>
      <ul>
        {['corpus.py', 'extract_graph.py', 'communities.py', 'retrieval.py', 'graph_search.py', 'agent_loop.py', 'evaluate.py', 'library_bridge.py', 'index_cost.py', 'requirements.txt', 'README.md', 'data-provenance.md'].map(f => <li key={f}><a href={BASE + f} download>{f}</a></li>)}
      </ul>
      <Program file="retrieval.py" title="retrieval.py (TF-IDF vectors used by every retriever)" />
      <Program file="graph_search.py" title="graph_search.py (reports, chunk, local and global search)" />
      <Program file="evaluate.py" />
      <ul>
        <li>Edge, Trinh, Cheng, Bradley, Chao, Mody, Truitt, Metropolitansky, Osazuwa Ness and Larson, <a href="https://arxiv.org/abs/2404.16130">From Local to Global: A Graph RAG Approach to Query-Focused Summarization</a>, arXiv 2404.16130 (v2). Sections 3.1 (pipeline, gleaning, hierarchical Leiden, map-reduce), 4–5 (evaluation, Table 2 token counts) and 6.1 (limitations).</li>
        <li>GraphRAG documentation: <a href="https://microsoft.github.io/graphrag/query/local_search/">local search</a> and <a href="https://microsoft.github.io/graphrag/query/global_search/">global search</a>; source of <a href="https://github.com/microsoft/graphrag/tree/v3.3.0">release 3.3.0</a> for defaults, the command line and the context builders.</li>
        <li>Traag, Waltman and van Eck, <a href="https://arxiv.org/abs/1810.08473">From Louvain to Leiden: guaranteeing well-connected communities</a>, Scientific Reports 9, 5233 (2019).</li>
        <li>Blondel, Guillaume, Lambiotte and Lefebvre, <a href="https://arxiv.org/abs/0803.0476">Fast unfolding of communities in large networks</a>, J. Stat. Mech. P10008 (2008). Brandes and colleagues, On Modularity Clustering, IEEE TKDE 20(2), 2008 (NP-hardness of modularity maximisation).</li>
        <li>Asai, Wu, Wang, Sil and Hajishirzi, <a href="https://arxiv.org/abs/2310.11511">Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection</a>, arXiv 2310.11511, sections 3.1–3.3 and 5.</li>
        <li>Yan, Gu, Zhu and Ling, <a href="https://arxiv.org/abs/2401.15884">Corrective Retrieval Augmented Generation</a>, arXiv 2401.15884 (v3), sections 4.1–4.5.</li>
        <li>Yao and colleagues, <a href="https://arxiv.org/abs/2210.03629">ReAct: Synergizing Reasoning and Acting in Language Models</a>, ICLR 2023. Trivedi, Balasubramanian, Khot and Sabharwal, <a href="https://arxiv.org/abs/2212.10509">Interleaving Retrieval with Chain-of-Thought Reasoning</a>, ACL 2023.</li>
        <li>Han and colleagues, <a href="https://arxiv.org/abs/2502.11371">RAG vs. GraphRAG: A Systematic Evaluation and Key Insights</a>, arXiv 2502.11371 (v4), section 4.</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="readiness">
      <H2>15. Ready to continue</H2>
      <Prose>
        You can now trace a text unit through extraction into a merged entity graph and name what it lost; compute modularity by hand and explain what the resolution does; say what local search places in its context and why its entry entities matter; describe global search as map and reduce over community reports with its cost; and run, break and repair a graded retrieval loop. Recap: GraphRAG moves joins and collection-wide summaries into the index and pays for it up front; agentic retrieval makes joins at query time and pays per question; both are worth their cost only on the questions that need them, measured per question type.
      </Prose>
      <Prose>
        Does a question really need two passages? <a href="/learn/topic/question-answering-reading-comprehension#10-questions-that-need-two-passages">Question Answering &amp; Reading Comprehension</a> shows how such a question can often be guessed from one.
      </Prose>
      <Prose>
        Next, <a href={lesson('hybrid-search-dense-sparse-reranking')}>Hybrid Search: Dense, Sparse &amp; Reranking</a> improves the first-stage ranking every method here depends on: this lesson's lexical scorer and an embedding scorer fail on different questions, and combining them with a reranker narrows both kinds of miss.
      </Prose>
    </section>
  </div>;
}

export default {
  title: 'GraphRAG & Agentic RAG',
  slug: 'graphrag-agentic-rag',
  readTime: '~70 min read + 60 min practice',
  content: GraphRagLesson,
};
