import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { HsTwoBets, HsSpace, HsSplade, HsMetricsExample, HsWirings, HsMaxSim, HsPipeline } from '../../components/lesson-labs/HybridSearchDrawings.jsx';
import { HsBm25Lab, HsFusionLab, HsDepthLab } from '../../components/lesson-labs/HybridSearchLabs.jsx';
import { HsResultTable, HsDepthTable } from '../../components/lesson-labs/HybridSearchTables.jsx';
import '../../components/lesson-labs/lesson-flow.css';

const BASE = '/learn-code/hybrid-search/';
const Program = ({ file }) => <RemoteCodeBlock source={BASE + file} language="python" title={file} filename={file} />;
const Output = ({ file }) => <RemoteCodeBlock source={`${BASE}saved-results/${file}`} language="output" title={file} filename={file} />;
const lesson = id => `/learn/path/full-curriculum/${id}?module=large-language-models`;
const Anchor = ({ id }) => <span id={id} aria-hidden="true" />;

/** Inline code that never breaks inside an identifier; long names may break after . _ / only. */
const C = ({ children }) => {
  const parts = String(children).split(/(?<=[._/ ])/);
  return <code className="hs-code">{parts.map((p, i) => <span key={i}>{i > 0 && <wbr />}<span className="hs-nobreak">{p}</span></span>)}</code>;
};

// Copied from saved-results/splade_activation.txt (top 12 of each list); true = not in the text.
const SPLADE_D22 = [['.', 3.13], ['on', 3.01], ['that', 2.97], ['afternoons', 2.80], ['hot', 2.74], ['filters', 2.70],
  ['nights', 2.70, true], ['have', 2.67], ['cabinet', 2.66], ['warm', 2.60, true], ['which', 2.58, true], ['blocked', 2.57]];
const BM25_D22 = [['drives', 5.15], ['summer', 5.15], ['down', 4.47], ['afternoons', 3.68], ['blocked', 3.68], ['cabinet', 3.68],
  ['filters', 3.68], ['hot', 3.68], ['shut', 3.68], ['shutting', 3.68], ['clean', 3.20], ['during', 3.20]];

function HybridSearchLesson() {
  return <div className="lesson-flow hs-flow">
    <section>
      <Prose>
        A technician types <C>TX-4891-B rollback</C> into the help search of a controls company. A colleague types <em>parcel came in broken</em>. Both answers are in the same 72-document knowledge base. One kind of retriever finds the first answer and stumbles on the second; another does the opposite. This lesson builds both, combines them, reorders the result with a slower and sharper model, and measures every step on questions whose correct answers were written down before any retriever ran.
      </Prose>

      <Prose opening="summary">
        <strong>You will learn to</strong> build an inverted index and score it with BM25; explain what SPLADE adds to a sparse index; fuse a lexical and a dense ranking with reciprocal rank fusion or a normalised convex combination; rerank a shortlist with a cross-encoder or late interaction; and judge each choice by recall@k, MRR and nDCG on a labelled question set, together with its latency.
      </Prose>

      <Prose opening="prerequisites">
        <strong>Prerequisites:</strong> <a href={lesson('retrieval-augmented-generation-rag')}>Retrieval-Augmented Generation</a> explains why a language model needs retrieved passages and where retrieval sits in that pipeline. <a href={lesson('embedding-models-vector-databases')}>Embedding Models &amp; Vector Databases</a> teaches bi-encoders, cosine similarity and approximate nearest-neighbour indexes; this lesson uses one such model without re-deriving it. The cross-encoder section relies on <a href="/learn/topic/self-attention-multi-head-attention">Self-Attention &amp; Multi-Head Attention</a>, and SPLADE on the masked-language-model head from <a href={lesson('masked-language-modeling-bert-style')}>Masked Language Modeling</a>.
      </Prose>

      <Prose opening="route">
        <strong>First pass:</strong> read sections 1⁠–⁠6 in order; they build the two channels, the yardstick and the fusion step. Sections 7 and 8 add reranking and its cost, and section 9 collects failure modes and decisions. Each mechanism has a runnable programme with its saved output; the practice tasks use different numbers from every example and lab on the page.
      </Prose>

      <Anchor id="1-why-neither-pure-retrieval-mode-is-enough" />
      <H2>1. Two questions, two kinds of miss</H2>

      <Prose>
        Retrieval has to decide what “relevant” means before it can rank anything. A <strong>sparse</strong> retriever such as BM25 bets on words: a document is relevant when it contains the question's words, especially rare ones. A <strong>dense</strong> retriever bets on meaning: a neural encoder maps the question and each document to vectors, and nearby vectors are treated as related. Here are both bets on the two questions from the opening, run on the lesson's knowledge base.
      </Prose>

      <HsTwoBets pairs={[{ qid: 'q02' }, { qid: 'q26' }]} />

      <Prose>
        Each panel lists a retriever's top three documents with its score; a white outline and a tick mark a document labelled relevant. For <C>TX-4891-B rollback</C>, BM25 puts the B controller's rollback page first because it matches both the rare token <C>tx-4891-b</C> and <em>rollback</em>; the B controller's current-draw page, which shares only the code, comes second. The dense model puts the <em>C</em> controller's page first and the B page third: three rollback pages that differ in one letter look almost identical to an encoder that has never been taught that the letter matters. For <em>parcel came in broken</em>, the relevant page talks about a shipment that “arrives damaged”. It shares no word with the question, so BM25 never retrieves it; its first hit, D47, matched only the word <em>in</em>. The dense model ranks the damaged-deliveries page first.
      </Prose>

      <Prose>
        The same split appears wherever questions mix identifiers, such as product codes, error signals like <C>SIGSEGV</C> or regulation numbers like <span className="hs-nobreak">29 CFR § 1910.147</span>, with questions in everyday words. The two failures are different in kind, which is why the usual answer is to run both retrievers and merge their lists, then let a more expensive model reorder the few best candidates. That pipeline is the subject of this lesson:
      </Prose>

      <HsPipeline />

      <Prose>
        A question goes to BM25 and to the dense encoder independently. Each returns its top 50 documents; a fusion step merges the two lists into one; a cross-encoder rescores the first 20 of the merged list; the first five go into the language model's prompt. The times under each stage are medians measured by the lesson's programmes on one laptop CPU over the 72-document knowledge base. They vary from run to run, and real corpora are far larger, but the proportions already show where the time goes. Whether the slowest stage earns its time on this knowledge base is measured in section 8. First we need each piece.
      </Prose>

      <Anchor id="2-core-intuition-five-mechanisms-and-how-they-interact" />
      <Anchor id="3-mathematical-foundations" />
      <H2>2. Sparse retrieval: an inverted index scored by BM25</H2>

      <Prose>
        A sparse retriever never compares a question with every document. It builds an <strong>inverted index</strong> once: for every term, the list of documents that contain it, with the term's frequency in each. This list is the term's <strong>posting list</strong>. At query time it reads only the posting lists of the question's terms. To see every number, take a four-document corpus, m1 to m4, and the question <em>fuse trips the controller</em>:
      </Prose>

      <CodeBlock language="text" filename="mini-corpus.txt">{`m1  E-1047 overcurrent: the fuse trips.
m2  Replace the fuse. Use the correct fuse rating; a wrong fuse trips again.
m3  The encoder cable carries the encoder signal to the controller.
m4  Check the fuse, the cable and the supply before you restart the controller
    after a fault, and write the fault in the log.`}</CodeBlock>

      <Prose>
        Which documents does BM25 score highest, and how do its parameters change that? The index rows in the next drawing are the four query terms. Each row shows the term, the number of documents n that contain it and its inverse document frequency, then its posting list: “m2 ×3” means the term occurs three times in m2. Under the index, each document's score is drawn as a bar built from one coloured piece per query term, in the same colour as that term's row. The controls under the bars change BM25's two parameters and its IDF formula; they are explained after the lab, so first just read the default state.
      </Prose>

      <HsBm25Lab />

      <Prose>
        Follow m1. It contains <em>fuse</em>, <em>trips</em> and <em>the</em> once each and is the shortest document (5 tokens; the average length is 12.75). Each matching term adds a piece whose length is the term's IDF times a frequency weight. Rare terms count for more: <em>trips</em> and <em>controller</em> appear in two of four documents, <em>the</em> in all four, so <em>the</em> adds little. m2 contains <em>fuse</em> three times, yet its fuse piece is not three times m1's: repetition saturates. m4 is long, so each of its matches counts for a little less. These three effects are BM25's whole design.
      </Prose>

      <H3>The formula behind the bars</H3>

      <Prose>
        Robertson and Zaragoza's survey of the probabilistic relevance framework writes BM25 as a sum over the question's terms t of an IDF weight times a saturated, length-normalised term frequency (their equations 3.12⁠–⁠3.15). With tf the term's count in document d, |d| the document's length and avgdl the average length:
      </Prose>

      <MathBlock>{'\\operatorname{score}(q,d)=\\sum_{t\\in q}\\operatorname{idf}(t)\\cdot w(t,d)'}</MathBlock>
      <MathBlock>{'w(t,d)=\\frac{\\mathrm{tf}\\,(k_1+1)}{\\mathrm{tf}+k_1 B_d}'}</MathBlock>
      <MathBlock>{'B_d=1-b+b\\,\\frac{|d|}{\\mathrm{avgdl}}'}</MathBlock>

      <Prose>
        <strong>k₁ sets saturation.</strong> As tf grows, w approaches k₁ + 1 and never passes it. With k₁ = 0 the weight is 1 for any tf ≥ 1, so only presence counts; a large k₁ keeps rewarding repetition for longer. The (k₁ + 1) factor in the numerator is a common variant that, the survey notes, does not change the ranking: it multiplies every term's weight by the same constant. <strong>b sets length normalisation.</strong> B<sub>d</sub> is 1 for a document of average length. With b = 1, a document twice the average length needs twice the term frequency for the same weight; with b = 0 length is ignored. The survey reports that values in about 0.5 &lt; b &lt; 0.8 and 1.2 &lt; k₁ &lt; 2 work reasonably in many experiments while noting that the best values depend on the documents and queries; Lucene's defaults are k₁ = 1.2 and b = 0.75, and those are this lesson's defaults.
      </Prose>

      <Prose>
        <strong>The IDF formula is where implementations differ.</strong> Without relevance judgements the survey's weight reduces to
      </Prose>

      <MathBlock>{'\\operatorname{idf}_{\\mathrm{RSJ}}(t)=\\log\\frac{N-n_t+0.5}{n_t+0.5}'}</MathBlock>

      <Prose>
        with N documents of which n<sub>t</sub> contain t. Once a term is in more than half the documents the fraction drops below 1 and the IDF turns negative: a match then <em>lowers</em> a document's score. Lucene, the library under Elasticsearch and OpenSearch, adds 1 inside the logarithm so the weight stays positive:
      </Prose>

      <MathBlock>{'\\operatorname{idf}_{\\mathrm{Lucene}}(t)=\\log\\Bigl(1+\\frac{N-n_t+0.5}{n_t+0.5}\\Bigr)'}</MathBlock>

      <Prose>
        Switch the lab's IDF to Robertson–Spärck Jones. In four documents <em>fuse</em> (n = 3) and <em>the</em> (n = 4) become negative and <em>trips</em> and <em>controller</em> (n = 2, exactly half) become zero. The ranking inverts: m3, which never mentions a fuse, now ranks first, and m2, the most fuse-heavy document, ranks last. On a large corpus only very common words cross the halfway mark, but on a small or narrow collection this is a real bug. Then return to Lucene and move b to 0 and to 1 to watch m4's long-document penalty disappear and grow, and move k₁ to 0 to see m2's repeated <em>fuse</em> count the same as one occurrence.
      </Prose>

      <H3>BM25 from scratch</H3>

      <Prose>
        The programme below builds the index exactly as drawn: a dictionary from term to a list of (document number, term frequency) pairs. Scoring loops over the question's terms and adds to an accumulator only for documents in their posting lists, so its cost grows with the length of those lists, not with the corpus. All programmes share a tokeniser in <C>hs_data.py</C>: lower-case, split on anything that is not a letter or digit, but keep runs joined by <C>-</C>, <C>.</C> or <C>/</C>, so that <C>tx-4891-c</C>, <C>e-1047</C> and <C>1910.147</C> each stay one token. There is no stemming and no stop-word list, which is why <em>the</em> survives to show the IDF effect.
      </Prose>

      <Program file="hs_data.py" />
      <Program file="bm25_scratch.py" />
      <Output file="bm25_scratch.txt" />

      <Prose>
        The trace reproduces the lab's default state and its Robertson–Spärck Jones state exactly. Then it searches the knowledge base: for <C>TX-4891-C firmware rollback</C> the exact page scores 9.02, and the D controller's rollback page follows at 7.24 because it shares <em>firmware</em> and <em>rollback</em>. For <em>my badge no longer opens the building door</em> BM25 does well, because the relevant page uses the word <em>badge</em>: sparse retrieval fails on missing words, not on every paraphrase.
      </Prose>

      <H3>The library route: rank_bm25</H3>

      <Prose>
        The <C>rank_bm25</C> package's <C>BM25Okapi</C> implements a third IDF choice. Its source computes the Robertson–Spärck Jones value and replaces every negative IDF with a floor of ε times the mean IDF over the vocabulary (ε = 0.25); its default k₁ is 1.5, not 1.2. The bridge passes k₁ = 1.2 and b = 0.75 to both, gives the scratch index the library's IDF table, and checks that every score agrees.
      </Prose>

      <Program file="bm25_library_bridge.py" />
      <Output file="bm25_library_bridge.txt" />

      <Prose>
        The scores match exactly once the IDF tables match, so the scorers are the same arithmetic. The rankings do not match on the mini corpus: with the floor, <em>the</em> receives the same weight as <em>fuse</em>, and the two half-frequency terms <em>trips</em> and <em>controller</em> receive zero, so m2 overtakes m1. On the 72-document knowledge base few terms cross the halfway mark and the two IDF choices give the same top four. Before comparing BM25 numbers across tools, check their IDF variant, k₁, b, tokeniser and whether the title is indexed.
      </Prose>

      <Anchor id="learned-sparse-retrieval" />
      <H2>3. Learned sparse retrieval: SPLADE</H2>

      <Prose>
        BM25 can only weight words that are in the document, which is exactly why it missed <em>parcel came in broken</em>. SPLADE (Formal, Piwowarski and Clinchant, SIGIR 2021) keeps the inverted index but lets a neural model choose the terms and their weights, including terms the text does not contain. It starts from a BERT encoder with its masked-language-model head. For each input position i, that head scores every vocabulary entry j, the same scores BERT uses to guess a masked word. SPLADE turns the scores w<sub>ij</sub> into one weight per vocabulary entry. SPLADE v2 (Formal, Lassance, Piwowarski and Clinchant, 2021, their equation 6) uses a maximum over positions:
      </Prose>

      <MathBlock>{'w_j=\\max_{i}\\,\\log\\bigl(1+\\operatorname{ReLU}(w_{ij})\\bigr)'}</MathBlock>

      <Prose>
        ReLU removes negative scores and the logarithm saturates large ones, much as BM25 saturates term frequency. A query and a document each become a vector over the 30,522 vocabulary entries, and their score is the dot product. If most entries are zero, each document can be stored as a short posting-list entry per non-zero term and searched with the same inverted index as BM25. Training makes that happen: a ranking loss pushes relevant documents above others, and the FLOPS regulariser of Paria et al., used in SPLADE's training loss, penalises the squared mean activation of each vocabulary entry across a batch, which drives most weights to exactly zero.
      </Prose>

      <Prose>
        No trained SPLADE model is used here, so the next programme applies the formula to plain <C>bert-base-uncased</C>, before any SPLADE training. That shows the mechanism and also why training is needed. The drawing compares BM25's twelve largest weights for the whole of D22 (its title and both sentences) with the twelve largest activation weights for D22's first sentence, <em>Drives that shut down on hot afternoons usually have blocked cabinet filters.</em> Hatched bars marked * are vocabulary entries that do not occur in that sentence. The two panels have separate scales, because a BM25 weight and an activation are different quantities.
      </Prose>

      <HsSplade splade={SPLADE_D22} bm25={BM25_D22} />

      <Prose>
        BM25's panel can only contain D22's own terms, weighted by rarity and frequency; <em>drives</em> and <em>summer</em> lead because each appears twice once the title is included. The activation panel already shows expansion: <em>nights</em>, <em>warm</em> and <em>which</em> are not in the sentence, and further down the full output adds <em>days</em>, <em>cool</em> and <em>evenings</em>. A question about machines that “cut out on hot days” could match D22 on <em>days</em> or <em>warm</em> through such entries, which BM25 cannot do. But the untrained head also gives its largest weights to a full stop, <em>on</em> and <em>that</em>, and 3,947 of the 30,522 entries are non-zero, far too many for a posting list per entry. Those are the two things SPLADE's training changes: the ranking loss decides which entries help retrieval, and the FLOPS penalty pushes the rest to zero. The weights in a trained model would differ from these.
      </Prose>

      <Program file="splade_activation.py" />
      <Output file="splade_activation.txt" />

      <Prose>
        The second example shows the opposite risk. BERT's WordPiece vocabulary splits <C>TX-4891-C</C> into pieces such as <C>tx</C>, <C>48</C> and <C>##9</C>, so a learned sparse model stores identifiers as fragments that many other codes share, whereas BM25 with this lesson's tokeniser stores the whole code as one term. SPLADE is a candidate replacement for, or companion to, BM25 in the sparse channel; it costs an encoder pass per document at indexing time and per question at query time. The sentence-transformers library's <C>SparseEncoder</C> class wraps trained SPLADE models; they are not used here because none is available offline, and the lesson makes no claim about their scores on this knowledge base.
      </Prose>

      <H2>4. Dense retrieval: the second channel</H2>

      <Prose>
        The dense channel is the bi-encoder from <a href={lesson('embedding-models-vector-databases')}>Embedding Models &amp; Vector Databases</a>: the sentence-transformers model <C>all-MiniLM-L6-v2</C> maps each document (title plus text) and each question to a unit-length vector of 384 numbers, and the score is their cosine similarity. Document vectors are computed once; at query time only the question is encoded. With 72 documents an exact comparison against every vector is instant; a large collection would use an approximate nearest-neighbour index, as that lesson explains.
      </Prose>

      <Prose>
        The drawing flattens the 72 document vectors onto their two principal directions so they can be seen. Colour marks a document's family; each white diamond is a question, joined by a dashed line to the dense model's first choice; a white ring marks its relevant document when that is not the first choice.
      </Prose>

      <HsSpace queries={['q02', 'q26']} />

      <Prose>
        The documents cluster by family, which is the dense model's strength: <em>parcel came in broken</em> (q26) lands near the operations pages, and its nearest page is the damaged-deliveries document. The firmware pages for the B, C and D controllers sit almost on top of each other, so <C>TX-4891-B rollback</C> (q02) has three near-equal neighbours, and the model's first choice is the C page. A projection from 384 dimensions to 2 distorts distances, so read the cosine values in the programme's output rather than distances on the page.
      </Prose>

      <Program file="dense_retrieval.py" />
      <Output file="dense_retrieval.txt" />

      <Prose>
        The scores tell the same story as the picture. For the C-rollback question the three rollback pages score 0.858, 0.828 and 0.736: correct but crowded. For <em>machines cut out on hot days</em> the right page wins with only 0.476, because paraphrase similarity is moderate in absolute terms. That last point matters for fusion: a cosine of 0.48 can be a confident first place, while a BM25 score of 4 can be a weak one. The two scales have nothing in common.
      </Prose>

      <H2>5. A yardstick: recall@k, MRR and nDCG</H2>

      <Prose>
        Before combining the channels we need a way to say that one ranking is better than another. The knowledge base comes with 48 labelled questions: 16 made of identifiers, 16 paraphrases and 16 that mix an identifier with a paraphrased need. Each question lists its relevant documents with a <strong>grade</strong>: 2 if the document answers the question, 1 if it helps without answering alone. Questions, grades and documents were written and fixed before any retriever ran on them; <a href={`${BASE}data-provenance.md`}>the provenance note</a> gives their hashes and their limits. Fifteen questions form a <strong>validation</strong> set for choosing settings; the other 33 are a <strong>test</strong> set scored once at the end. No relevant document is shared between the two sets.
      </Prose>

      <Prose>
        The three measures answer different questions about one ranked list. Take a ranked list D7, D2, D9, D4, D1 for a question whose relevant documents are D2 (grade 2), D4 (grade 1) and D8 (grade 1):
      </Prose>

      <HsMetricsExample />

      <Prose>
        <strong>Recall@k</strong> asks what share of the relevant documents appears in the first k. Two of three are in the top five, so recall@5 = 0.667. For a prompt that will hold five passages this is the number that matters most: a passage that is not retrieved cannot be used. <strong>Reciprocal rank</strong> is 1 divided by the rank of the first relevant result: D2 is at rank 2, so it is 0.5. Averaged over questions it is the <strong>mean reciprocal rank (MRR)</strong>; here it is cut off at rank 10, so a question with no relevant document in the top ten contributes 0. <strong>nDCG@k</strong> uses the grades and the positions. Each result's grade is divided by log₂(rank + 1), so rank 1 keeps its full grade and lower ranks count less, and the sum is the discounted cumulative gain (DCG), from Järvelin and Kekäläinen (2002):
      </Prose>

      <MathBlock>{'\\mathrm{DCG@}k=\\sum_{r=1}^{k}\\frac{g_r}{\\log_2(r+1)}'}</MathBlock>

      <Prose>
        Here DCG@5 = 2/log₂3 + 1/log₂5 = 1.262 + 0.431 = 1.693. Dividing by the DCG of the best possible order of the labels (2, 1, 1), which is 2 + 0.631 + 0.5 = 3.131, gives nDCG@5 = 0.541. The normalisation makes questions with many and few relevant documents comparable. This lesson uses the grade itself as the gain; some evaluations use 2<sup>g</sup> − 1, which rewards grade-2 documents more, so state the convention when you report nDCG. The programme computes all three from scratch and checks nDCG against scikit-learn's <C>ndcg_score</C>.
      </Prose>

      <Program file="retrieval_metrics.py" />
      <Output file="retrieval_metrics.txt" />

      <Prose>
        Applied to the test questions, the yardstick confirms the two failures from section 1 at a larger scale. The table comes from <C>fusion.py</C>, shown in the next section:
      </Prose>

      <HsResultTable rows="channels" />

      <Prose>
        BM25 is best on identifier questions (MRR 1.000: the right page is always first) and weakest on paraphrases (recall@5 0.530). The dense model is the reverse: 0.955 recall@5 on paraphrases but 0.739 MRR on identifiers. With 11 questions per type, one question moves a type's mean by about nine percentage points, so these are large, not precise, differences.
      </Prose>

      <Anchor id="4-building-from-scratch" />
      <H2>6. Fusing two rankings</H2>

      <Prose>
        Fusion takes the two top-50 lists for a question and returns one list. The obvious approach, adding the scores, is broken: on this knowledge base a question's best BM25 score ranges from 1.7 to 13.3, depending on how many rare terms it matches, while every dense cosine stays below 0.86. A raw sum is BM25's ranking with a small dense tie-breaker. Two standard methods avoid this in different ways.
      </Prose>

      <H3>Reciprocal rank fusion</H3>

      <Prose>
        Cormack, Clarke and Büttcher (SIGIR 2009) ignore the scores and use only positions. Each list contributes 1/(k + rank) for every document it contains, with ranks counted from 1:
      </Prose>

      <MathBlock>{'\\operatorname{RRF}(d)=\\sum_{\\text{lists }L}\\frac{1}{k+\\operatorname{rank}_L(d)}'}</MathBlock>

      <Prose>
        A document absent from a list gets nothing from it. The paper fixed k = 60 in a pilot experiment, reports that this value was near-optimal but not critical there, and found that RRF beat Condorcet fusion, CombMNZ and the best individual system on several TREC tasks. Elasticsearch's RRF retriever uses the same formula with a default constant of 60. The constant controls how quickly a list's contributions fall with rank. With k = 60, rank 1 gives 1/61 = 0.0164 and rank 10 gives 1/70 = 0.0143, so the lists act almost like a vote on membership; with k = 1, rank 1 gives 0.5 and rank 2 gives 0.333, so each list's first places dominate. Because one k applies to every list, k cannot make one channel count more than the other. That needs a weight per list, w<sub>L</sub>/(k + rank), chosen on validation data.
      </Prose>

      <H3>Normalised convex combination</H3>

      <Prose>
        The other approach keeps the scores but puts them on a common scale. Min–max normalisation maps each list's scores to [0, 1] using that list's own minimum and maximum, and a convex combination mixes them with a weight α:
      </Prose>

      <MathBlock>{'s(d)=\\alpha\\,\\hat s_{\\text{dense}}(d)+(1-\\alpha)\\,\\hat s_{\\text{BM25}}(d)'}</MathBlock>

      <Prose>
        Here ŝ is the normalised score, and a document missing from one list scores 0 for that list. α = 0 is BM25 alone and α = 1 is dense alone, the same convention as Weaviate's hybrid search, whose relative-score fusion has been its default since version 1.24. Unlike RRF, a convex combination keeps the size of the gaps: a BM25 list whose first document scores far above the rest passes that confidence on. Bruch, Gai and Ingber analysed both functions for lexical-plus-semantic retrieval (“An Analysis of Fusion Functions for Hybrid Retrieval”, arXiv 2210.11934, 2023 version). They report that the convex combination outperformed RRF in and out of domain, that its single parameter can be tuned with few labelled examples, that its results were largely insensitive to the choice of normalisation, and, contrary to earlier claims, that RRF is sensitive to its parameter.
      </Prose>

      <H3>Try both on the validation questions</H3>

      <Prose>
        How much does the fusion method matter on these questions, and when does RRF's k matter? The lab shows a validation question's BM25 top eight, fused top eight and dense top eight, with lines joining each fused document to its positions in the two input lists; relevant documents have a white outline and their grade after the tick. The readout gives this question's nDCG@10 and the means over all 15 validation questions. It opens on <em>how much time off do new parents get</em>: BM25 retrieves nothing relevant, the dense model ranks the parental-leave page first.
      </Prose>

      <HsFusionLab />

      <Prose>
        With RRF at k = 60 the parental-leave page falls to eighth: pages that appear in both lists at middling ranks beat a page that is first in one list and absent from the other. Lower k step by step and it climbs, reaching second place at k = 1. Switch to the convex combination: with α near 0 BM25's unrelated hits fill the top, and as α grows the page rises until it is first from α = 0.6. Now pick <em><span className="hs-nobreak">E-1402</span></em>: here both channels agree, and every method gives the same top result. Use the means to see the trade-off over the whole validation set, then read the test result below; settings were chosen on validation questions only, and the test questions were scored once.
      </Prose>

      <Program file="fusion.py" />
      <Output file="fusion.txt" />

      <HsResultTable rows="fusion" />

      <Prose>
        On the validation questions the best RRF constant was k = 1, the end of the searched range, and the best convex weight was α = 0.6: every α from 0.60 to 0.85 tied at a perfect 1.000, and the programme breaks ties towards 0.5. On the test questions the convex combination reached nDCG@10 0.929 and MRR 0.985, above both channels alone (0.820 and 0.847 nDCG). RRF with the conventional k = 60 reached 0.837, below the dense channel alone, because on paraphrase questions it lets BM25's irrelevant hits outvote a dense first place; with the tuned k = 1 it reached 0.895. Fusion did not win every column: on paraphrase questions the dense channel alone still has the best nDCG (0.943 against 0.918). What fusion buys is the absence of a bad case: no question type falls to BM25's paraphrase level or the dense model's identifier level.
      </Prose>

      <Prose>
        Two cautions about these numbers. Fifteen validation questions are few, and several settings tie at a perfect validation score, so the choice of α is loose; with more labelled questions a tuned value is better supported. And these results agree with Bruch et al.'s direction but do not test it: one small, self-made set cannot say how much a convex combination beats RRF in general.
      </Prose>

      <Anchor id="5-production-systems" />
      <Anchor id="6-visualization" />
      <H2>7. Reranking the shortlist</H2>

      <Prose>
        Both channels score a question and a document that never met. BM25 counts words; the bi-encoder compresses each text into one vector before comparing. A <strong>reranker</strong> spends more computation on a few candidates to model how the question and the document relate. The three architectures differ in what meets what and when; the shaded regions are work that can be done when documents are indexed, before any question arrives.
      </Prose>

      <HsWirings />

      <Prose>
        <strong>Bi-encoder:</strong> two encoder passes produce two vectors; the document's was computed at index time, so a query costs one encoder pass plus one dot product per document. <strong>Cross-encoder:</strong> the question and the document are joined into one sequence, <C>[CLS] question [SEP] document [SEP]</C>, and every layer's attention lets each question token attend to each document token and back, as in <a href="/learn/topic/self-attention-multi-head-attention">self-attention</a>. A linear head reads the final <C>[CLS]</C> state and outputs one relevance score. Because the document's representation depends on the question, nothing can be precomputed: each (question, document) pair costs a full forward pass. Nogueira and Cho's “Passage Re-ranking with BERT” (2019) applied this to MS MARCO, reporting a 27% relative improvement in MRR@10 over the previous best system. <strong>Late interaction</strong> (ColBERT, Khattab and Zaharia, SIGIR 2020) sits between them: query and document are encoded separately, as in a bi-encoder, but each keeps one vector per token. The document's token vectors are precomputed; the interaction happens late, in a cheap step called MaxSim.
      </Prose>

      <H3>Inside the cross-encoder</H3>

      <Prose>
        The library call hides only a little. The next programme builds the paired input with the reranker's tokenizer, runs the network directly and compares the logit with <C>CrossEncoder.predict</C>. Then it encodes one document with two different questions and measures how far the document's final-layer token states move: in a bi-encoder they could not move at all, because the document is encoded without the question.
      </Prose>

      <Program file="cross_encoder_inside.py" />
      <Output file="cross_encoder_inside.txt" />

      <Prose>
        The first line is the network's actual input: one sequence, with the question's word pieces before the first <C>[SEP]</C> and the document's after it. The segment ids, 0 for the question part and 1 for the document part, tell the encoder which text each token came from. The hand-built forward pass and the library call give the same score, −9.2725. That number is a raw logit, not a probability: this model's scores are only meaningful relative to one another, and the same document scores −11.3617 against an unrelated question about greasing bearings, so it ranks lower for that question. The last line is the point of the architecture. Changing only the question moves the document's own token states: their mean cosine across the two runs is 0.8967, not 1. Each document token's representation is computed in the context of the question, which is what lets a cross-encoder model their interaction, and also why its document side can never be cached.
      </Prose>

      <H3>Late interaction and MaxSim</H3>

      <Prose>
        For each query token, MaxSim finds the most similar document token and keeps that similarity; the score is the sum over query tokens. With unit-length token vectors q<sub>i</sub> and d<sub>j</sub>:
      </Prose>

      <MathBlock>{'S(q,d)=\\sum_{i}\\max_{j}\\;q_i\\cdot d_j'}</MathBlock>

      <Prose>
        The grid shows the cosine of every query token with every document token for <em><span className="hs-nobreak">hlc-agent</span> eating too much RAM</em> and the start of D20; brighter cells are more similar, each query token's best match is outlined, and the maxima are listed with their sum. On a narrow screen the grid is turned so that each query token is a column.
      </Prose>

      <HsMaxSim />

      <Prose>
        Read it one query token at a time. The pieces of <C>hlc-agent</C> find their own copies in the document (cosines 0.980, 0.968, 0.783 and 0.915). The informative token is <em>ram</em>: its best match is <em>memory</em> at 0.745, a link that BM25 cannot make and that a single pooled vector blends with everything else. The tokens <em>eating</em>, <em>too</em> and <em>much</em> find only weak partners (0.431 to 0.571), yet every query token still adds its maximum to the sum, 5.922. ColBERT trains its encoder so that these token similarities carry relevance; the vectors here come from a model trained to be averaged into one sentence vector, so the programme demonstrates the computation, not ColBERT's quality. Like a bi-encoder, it never feeds question and document through the network together, so the document's token vectors can be computed and stored at index time; the price is storing one vector per token instead of one per document, which ColBERTv2's residual compression reduces by about 6⁠–⁠10 times.
      </Prose>

      <Program file="maxsim.py" />
      <Output file="maxsim.txt" />

      <Prose>
        Used to rerank the fused top 20, MaxSim on MiniLM token vectors (not a trained ColBERT) keeps all 15 validation questions perfect and gives test nDCG@10 0.893, below the fused list's 0.929. Section 8 measures the trained cross-encoder the same way.
      </Prose>

      <Anchor id="8-scaling-considerations" />
      <H2>8. How deep to rerank</H2>

      <Prose>
        A cross-encoder's cost grows linearly with the number of candidates K it rescores, and reranking can only reorder those K: a relevant document at fused rank 30 is out of reach with K = 20, and recall@K for K ≥ 20 is decided by retrieval, not by the reranker. The useful question is how quality and time change as K grows. The programme reranks the fused top K for every question at 11 values of K and times the cross-encoder on this machine's CPU, the fastest of five runs per question, then the median across the validation questions.
      </Prose>

      <Program file="rerank.py" />
      <Output file="rerank.txt" />

      <Prose>
        What does each extra candidate buy, and what does it cost? Drag the shortlist size K. The upper plot shows nDCG@10 after reranking for the validation questions (solid) and the test questions (dashed); K = 1 does not reorder anything, so its points are the no-reranking baseline. The lower plot shows the cross-encoder's time per question: for each validation question the fastest of five runs, then the median across questions.
      </Prose>

      <HsDepthLab />

      <Prose>
        Start at K = 1. Validation nDCG@10 is already 1.000: for all 15 validation questions the fused list puts a grade-2 document first. Reranking the top two lowers it to 0.975, and no larger K brings it back. The test curve falls further, from 0.929 without reranking to 0.875 at K = 20 and 0.873 from K = 30. Time, meanwhile, grows roughly in proportion to K: 24.5 ms at K = 1, 411.9 ms at K = 20, 964.3 ms at K = 50 on this laptop CPU, against 18.8 ms to encode the question and well under a millisecond for BM25 and fusion. Timings vary between runs and machines; the proportions are the stable part. On this knowledge base, reranking costs time and loses quality.
      </Prose>

      <Prose>
        The programme's example shows why. For <em><span className="hs-nobreak">TX-4891-C</span> keeps blowing its fuse</em> the fused list starts with D05, the C controller's current-draw page, which says when its fuse trips. The cross-encoder moves D06 to the top: the <em>B</em> controller's current-draw page, which also talks about fuses and breakers. The same happens to <em><span className="hs-nobreak">TX-4891-C</span> red light after update</em> and to the validation question <em><span className="hs-nobreak">TX-4891-C</span> how much space around it</em>, where pages about other controllers or other topics for the same controller overtake the answer. The reranker was trained on MS MARCO web passages, where topical match is what matters; nothing taught it that one letter in a model code changes which page is right. It also pushes some paraphrase answers down the list, although three test questions do improve. This is the out-of-domain failure in section 9, measured. It does not contradict the published gains from rerankers on MS MARCO or BEIR: those are averages over other data, and here the fused list was already close to the ceiling, leaving little to gain and much to lose.
      </Prose>

      <Prose>
        The decision follows from the validation questions alone: reranking never beat the fused list there (0.975 against 1.000), so this knowledge base should ship without the reranker, or with one fine-tuned on in-domain question–document pairs and measured again. The test numbers, computed once after that choice, agree:
      </Prose>

      <HsDepthTable />

      <Prose>
        Recall@5 also drops (0.884 to 0.854 at K = 20) even though the reranker only reorders: it pushes relevant documents from ranks 1⁠–⁠5 down to ranks 6⁠–⁠20. On a corpus where the first stage is weaker, the same curve would be the place to look for a rising stretch, and the point where it flattens against the time curve would set K; the practice section has such a case. For latency, remember that the cross-encoder runs once per candidate per question, so batching candidates on a GPU, a smaller reranker, or a smaller K are the levers, and that a time budget applies to the slow tail of questions, not only to the median.
      </Prose>

      <Anchor id="7-decision-matrix-which-retrieval-mode-for-which-workload" />
      <Anchor id="9-failure-modes" />
      <H2>9. Failure modes and decisions</H2>

      <Prose>
        Each failure below has appeared in this lesson's measurements or follows from a formula already shown. The fix in each case is a measurement on labelled questions, not a default.
      </Prose>

      <ul className="hs-list">
        <li><strong>Raw scores added across channels.</strong> BM25's scale is unbounded and query-dependent while cosine is bounded, so a raw sum is BM25's ranking. Use RRF or normalise each list before a convex combination.</li>
        <li><strong>Trying to down-weight a channel with RRF's k.</strong> k is shared by all lists, so it changes how fast contributions fall with rank, not which list matters more. Use per-list weights, or a convex combination, tuned on validation data.</li>
        <li><strong>Assuming RRF needs no tuning.</strong> On this set k = 60 fell below the dense channel alone, and Bruch et al. found RRF sensitive to its parameter. Check k on your own validation questions.</li>
        <li><strong>Negative or floored IDF.</strong> The Robertson–Spärck Jones IDF is negative for terms in more than half the documents; libraries differ in how they avoid it. Small or narrow collections expose this. Know which variant your engine uses.</li>
        <li><strong>Untuned k₁ and b.</strong> The defaults are reasonable, not optimal; short reference pages and long manuals want different length normalisation. Tune them on validation questions with the retrieval metric you care about.</li>
        <li><strong>Stale collection statistics.</strong> IDF and avgdl change as documents are added and removed. An index that never recomputes them scores new documents against an old collection; and in a sharded index each shard may compute its own statistics unless they are shared.</li>
        <li><strong>Identifiers lost by tokenisation.</strong> A tokeniser that splits <C>TX-4891-C</C> into <C>tx</C>, <C>4891</C> and <C>c</C> turns an exact code into three common pieces, for BM25 and for a WordPiece-based SPLADE model alike. Inspect how your analyser treats the identifiers your users type.</li>
        <li><strong>Near-duplicate documents in the dense channel.</strong> Pages that differ in one model letter have almost identical embeddings, as q02 showed. Keep a lexical channel, or put the identifier in a filterable field.</li>
        <li><strong>A reranker out of its domain.</strong> The cross-encoder used here was trained on MS MARCO web passages. It can misjudge technical, legal or medical pages, and nothing in its score tells you so. Measure it on your own labelled questions before trusting it, and fine-tune on in-domain pairs if it underperforms.</li>
        <li><strong>A shortlist that is too deep or too shallow.</strong> Too shallow, and the reranker never sees relevant documents beyond K; too deep, and time grows linearly for little gain. Choose K from a quality-against-time curve like the one in section 8.</li>
        <li><strong>Tuning on the test questions, or tuning once.</strong> A fusion weight or K chosen on the same questions used to report results overstates them. Keep validation and test questions separate, and keep their relevant documents separate too. A weight tuned on last quarter's questions can also drift out of date when the question mix changes, so keep a labelled sample of live questions and recheck it.</li>
      </ul>

      <Prose>
        Put together, these give a starting decision rather than a fixed recipe:
      </Prose>

      <HsResultTable rows="decisions" />
    </section>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
      <Anchor id="11-exercises" />
      <H2>10. Practice</H2>
      <Prose>
        Tasks 1⁠–⁠4 can be done with a calculator after sections 2, 5, 6 and 7. Tasks 5 and 6 are decisions and diagnoses, and task 7 changes a programme. Every task uses its own data, which no lab or example on the page reproduces. Try each before opening the hint, and the hint before the solution.
      </Prose>

      <section className="hs-practice" data-lesson-exercise>
        <H3>1. Score a parts catalogue by hand</H3>
        <Prose>
          A parts catalogue has five entries, already tokenised: a = <em>pump seal leak</em> (3 tokens), b = <em>pump seal replacement guide for the pump</em> (7), c = <em>seal kit</em> (2), d = <em>pump motor wiring</em> (3) and e = <em>valve housing</em> (2). The question is <em>pump seal</em>. Using k₁ = 1.2, b = 0.75 and the Lucene IDF, compute each entry's BM25 score and the ranking. Then repeat with the Robertson–Spärck Jones IDF and explain what goes wrong.
        </Prose>
        <details><summary>Hint</summary>
          <Prose>avgdl = 17/5 = 3.4, and both query terms occur in three of the five entries, so both have the same IDF. Compute B<sub>d</sub> for each length first; entry b has tf = 2 for <em>pump</em>.</Prose>
        </details>
        <details><summary>Worked solution</summary>
          <Prose>
            Lucene IDF = ln(1 + 2.5/3.5) = ln 1.714 = 0.539 for both terms. B is 0.912 for the 3-token entries, 1.794 for b and 0.691 for the 2-token entries. A single occurrence in a 3-token entry weighs 2.2/(1 + 1.2 × 0.912) = 1.051. So a = 0.539 × (1.051 + 1.051) = 1.133; b = 0.539 × (4.4/4.153 + 2.2/3.153) = 0.539 × (1.059 + 0.698) = 0.947; c = 0.539 × 2.2/1.829 = 0.648; d = 0.539 × 1.051 = 0.566; e = 0. Ranking a &gt; b &gt; c &gt; d &gt; e: the short entry with both terms wins, and b's second <em>pump</em> does not make up for its length.
          </Prose>
          <Prose>
            With the Robertson–Spärck Jones IDF both terms get ln(2.5/3.5) = −0.336, because each is in more than half the entries. Every matching score turns negative: a = −0.707, b = −0.591, c = −0.405, d = −0.353. The order reverses: e, which contains neither term, scores 0 and ranks first, and a, the entry matching both terms, ranks last. A flooring library such as rank_bm25 would replace both IDFs by a small positive value; Lucene's +1 avoids the problem altogether.
          </Prose>
        </details>
      </section>

      <section className="hs-practice" data-lesson-exercise>
        <H3>2. Fuse two lists three ways</H3>
        <Prose>
          For one question, BM25 returns A 12.0, B 9.5, C 9.1, D 2.0 and the dense retriever returns C 0.81, D 0.79, E 0.78, A 0.40. Rank the five documents by (i) the raw sum of the two scores, (ii) RRF with k = 60, (iii) a convex combination with α = 0.5 after min–max normalisation of each list. A document missing from a list contributes nothing from it. Explain why B moves.
        </Prose>
        <details><summary>Hint</summary>
          <Prose>For RRF only the ranks matter: C is third in BM25 and first in the dense list. For min–max, BM25 runs from 2.0 to 12.0 and the dense list from 0.40 to 0.81.</Prose>
        </details>
        <details><summary>Worked solution</summary>
          <Prose>
            (i) Raw sums: A 12.40, C 9.91, B 9.50, D 2.79, E 0.78. This is BM25's order; the cosines only break the C/B gap a little. (ii) RRF: C = 1/63 + 1/61 = 0.03227, A = 1/61 + 1/64 = 0.03202, D = 1/64 + 1/62 = 0.03175, B = 1/62 = 0.01613, E = 1/63 = 0.01587. Documents in both lists come first. (iii) Normalised BM25: A 1, B 0.75, C 0.71, D 0; normalised dense: C 1, D 0.951, E 0.927, A 0. Convex: C 0.855, A 0.500, D 0.476, E 0.463, B 0.375.
          </Prose>
          <Prose>
            B is third by raw sum, fourth by RRF and last by the convex combination. It has a strong BM25 score but is missing from the dense list. The raw sum lets BM25's large numbers carry it; RRF gives it one list's worth of rank credit; the convex combination gives it 0.5 × 0.75 and nothing from the dense side, while E's near-top dense score is worth more. Notice also that min–max made D's BM25 score exactly 0: normalising by a list's own minimum turns the last-listed document into a non-match.
          </Prose>
        </details>
      </section>

      <section className="hs-practice" data-lesson-exercise>
        <H3>3. MaxSim against averaging</H3>
        <Prose>
          A three-token query is compared with two documents. Rows are query tokens, columns document tokens, entries cosine similarities. Document X: (0.21, 0.74, 0.33, 0.10), (0.55, 0.12, 0.61, 0.48), (0.05, 0.29, 0.18, 0.83). Document Y: (0.62, 0.58, 0.40), (0.57, 0.60, 0.59), (0.44, 0.47, 0.52). Which document wins under MaxSim? Which wins if you average every entry instead? What does the difference say about what MaxSim rewards?
        </Prose>
        <details><summary>Hint</summary>
          <Prose>MaxSim takes one maximum per row, then sums the three maxima.</Prose>
        </details>
        <details><summary>Worked solution</summary>
          <Prose>
            X: 0.74 + 0.61 + 0.83 = 2.18. Y: 0.62 + 0.60 + 0.52 = 1.74. MaxSim prefers X. The averages are 4.49/12 = 0.374 for X and 4.79/9 = 0.532 for Y, so averaging prefers Y. Every query token in X has one strongly matching document token; Y is uniformly lukewarm. MaxSim rewards a document that contains a good match for each part of the query and ignores how many weak matches surround it, which is also why a long document is not penalised for its unrelated tokens.
          </Prose>
        </details>
      </section>

      <section className="hs-practice" data-lesson-exercise>
        <H3>4. Grade a ranking</H3>
        <Prose>
          A retriever returns P4, P1, P6, P3, P2. The labels are P1 grade 1, P3 grade 2 and P5 grade 2; everything else is grade 0. Compute recall@3, the reciprocal rank and nDCG@3 and nDCG@5 with gain equal to the grade. Which swap of two positions in the ranking would raise nDCG@5 most?
        </Prose>
        <details><summary>Hint</summary>
          <Prose>The ideal order of the labels is 2, 2, 1, and its DCG uses the same discounts 1, 1/log₂3, 1/log₂4.</Prose>
        </details>
        <details><summary>Worked solution</summary>
          <Prose>
            Recall@3 = 1/3: only P1 of the three relevant documents is in the top three. The first relevant document is at rank 2, so RR = 0.5. DCG@3 = 1/log₂3 = 0.631; ideal DCG = 2 + 2/1.585 + 1/2 = 3.762; nDCG@3 = 0.168. DCG@5 adds P3 at rank 4: 2/log₂5 = 0.861, so DCG@5 = 1.492 and nDCG@5 = 0.397 (the ideal still has only three non-zero gains).
          </Prose>
          <Prose>
            Swapping P3 and P4 gives P3, P1, P6, P4, P2: DCG@5 = 2 + 1/log₂3 = 2.631 and nDCG@5 = 0.699, the largest gain from one swap, because the grade-2 document gets the undiscounted first place and P1 keeps rank 2. Retrieving P5 at all would also help, but that is a recall problem for the first stage, which a reranker cannot fix.
          </Prose>
        </details>
      </section>

      <section className="hs-practice" data-lesson-exercise>
        <H3>5. Choose a shortlist size</H3>
        <Prose>
          A team measured its own pipeline on 400 labelled validation questions. The numbers below are invented for this exercise. The product allows 120 ms for reranking at the median. Which K would you choose, and what would make you revisit the choice?
        </Prose>
        <CodeBlock language="text" filename="shortlist-measurements.txt">{`K    first-stage recall@K   nDCG@10 after rerank   median rerank ms
10          0.80                  0.71                     45
20          0.88                  0.76                     85
40          0.93                  0.775                   170
80          0.96                  0.78                    340`}</CodeBlock>
        <details><summary>Hint</summary>
          <Prose>Check the budget first, then compare what each doubling of K buys.</Prose>
        </details>
        <details><summary>Worked solution</summary>
          <Prose>
            K = 20. It is the largest K within 120 ms, and going from 10 to 20 buys 0.05 nDCG for 40 ms, while 20 to 40 buys 0.015 for another 85 ms and breaks the budget. First-stage recall@K bounds what reranking can reach: at K = 20, 12% of relevant documents are never shown to the reranker. Revisit the choice if a faster reranker or GPU changes the time column, if the 95th-percentile time rather than the median is the real constraint, or if first-stage recall improves so that a smaller K captures the same documents.
          </Prose>
        </details>
      </section>

      <section className="hs-practice" data-lesson-exercise>
        <H3>6. Diagnose a hybrid setup</H3>
        <Prose>
          A colleague's hybrid search computes <C>score = bm25 + cosine</C> and finds that results look exactly like BM25's. Their proposed fix is to switch to RRF and “raise k to reduce BM25's influence”. Explain what is wrong with the first version and with the proposed fix, and propose a correct change and how to choose its setting.
        </Prose>
        <details><summary>Hint</summary>
          <Prose>Compare the ranges of the two scores, then look at where k appears in the RRF formula.</Prose>
        </details>
        <details><summary>Worked solution</summary>
          <Prose>
            BM25 scores are unbounded and often several units apart, while cosines vary by a few tenths, so the sum is ordered by BM25 almost everywhere. RRF fixes the scale problem, but k appears in every list's term 1/(k + rank) in the same way, so raising it flattens the contributions of <em>both</em> lists; it cannot shift weight from one list to the other. To favour the dense list, either give each list a weight, w/(k + rank), or use a convex combination of min–max-normalised scores with α above 0.5. Choose the weight on labelled validation questions, keep a separate test set, and recheck it when the question mix changes.
          </Prose>
        </details>
      </section>

      <section className="hs-practice" data-lesson-exercise>
        <H3>7. Weight the lists in RRF</H3>
        <Prose>
          The <C>rrf</C> function in <C>fusion.py</C> already accepts a <C>weights</C> argument. Using the lesson's validation questions and k = 60, compute mean nDCG@10 for weights (BM25 1, dense 3) and (BM25 2, dense 1). Would you adopt either? Only after deciding, score your choice on the test questions.
        </Prose>
        <details><summary>Hint</summary>
          <Prose>Reuse <C>channel_rankings</C>, <C>ids_only</C> and <C>evaluate</C>; build a dictionary from question id to the fused ranked ids and pass it with <C>load_queries("validation")</C>.</Prose>
        </details>
        <details><summary>Worked solution</summary>
          <Prose>
            Validation nDCG@10 is 0.916 for weights (1, 3) and 0.886 for (2, 1), against 0.908 for equal weights. Favouring the dense list helps slightly and favouring BM25 hurts, which matches the per-type results: the validation set's paraphrase questions are where BM25 brings noise. The (1, 3) gain is less than one question's worth on 15 questions, so it is weak evidence; it is also smaller than the gain from lowering k or using the tuned convex combination. If you adopt (1, 3) anyway, its test nDCG@10 is 0.844.
          </Prose>
          <CodeBlock language="python" filename="weighted_rrf.py">{`from fusion import channel_rankings, ids_only, rrf
from hs_data import load_queries
from retrieval_metrics import evaluate

lists = channel_rankings()
validation = load_queries("validation")
for weights in ([1, 3], [2, 1]):
    runs = {q["id"]: ids_only(rrf(list(lists[q["id"]]), k=60, weights=weights)) for q in validation}
    print(weights, round(evaluate(runs, validation)["ndcg"], 3))`}</CodeBlock>
        </details>
      </section>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
      <H2>11. Further learning</H2>
      <ul className="hs-list">
        <li>Stephen Robertson and Hugo Zaragoza, <a href="https://www.staff.city.ac.uk/~sbrp622/papers/foundations_bm25_review.pdf">“The Probabilistic Relevance Framework: BM25 and Beyond”</a> (Foundations and Trends in Information Retrieval 3(4), 2009; free PDF). The standard derivation of BM25 from the probabilistic model. Read sections 3.1 and 3.4⁠–⁠3.5 after section 2 of this lesson for why saturation and length normalisation take the form they do; section 3.6 extends BM25 to documents with fields (BM25F), and section 5 covers tuning k₁ and b. Mathematical but self-contained.</li>
        <li>Jimmy Lin, Rodrigo Nogueira and Andrew Yates, <a href="https://arxiv.org/abs/2010.06467">Pretrained Transformers for Text Ranking: BERT and Beyond</a> (book-length survey, arXiv version 3, 2021). Its two halves match sections 7 and 4 of this lesson: multi-stage reranking with cross-encoders, and dense retrieval, with a running discussion of effectiveness against query latency. Use it to go beyond the single small reranker used here.</li>
        <li>Sentence Transformers documentation, <a href="https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html">Retrieve &amp; Re-Rank</a>. A practical walk-through of bi-encoder retrieval followed by cross-encoder reranking with the same library this lesson uses, with links to its pretrained rerankers. It does not cover BM25 or fusion; combine it with section 6.</li>
        <li>Nandan Thakur and others, <a href="https://arxiv.org/abs/2104.08663">BEIR: A Heterogenous Benchmark for Zero-shot Evaluation of Information Retrieval Models</a> (NeurIPS 2021 Datasets and Benchmarks). Where this lesson's 48 questions can only illustrate, BEIR compares lexical, sparse, dense, late-interaction and reranking models across 18 public datasets; its abstract reports BM25 as a robust zero-shot baseline and reranking and late-interaction models as best on average at high computational cost.</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
      <Anchor id="10-primary-sources" />
      <H2>12. Technical references and runnable files</H2>
      <Prose>
        The programmes ran with Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 on CPU, sentence-transformers 6.0.0, transformers 5.5.4, <span style={{ whiteSpace: 'nowrap' }}>rank-bm25</span> 0.2.2 and scikit-learn 1.7.2. The <a href={`${BASE}README.md`}>README</a> lists the run order; <a href={`${BASE}data-provenance.md`}>data-provenance.md</a> describes the knowledge base, the labels and the models. Files: <a href={`${BASE}hs_data.py`} download>hs_data.py</a>, <a href={`${BASE}bm25_scratch.py`} download>bm25_scratch.py</a>, <a href={`${BASE}bm25_library_bridge.py`} download>bm25_library_bridge.py</a>, <a href={`${BASE}splade_activation.py`} download>splade_activation.py</a>, <a href={`${BASE}dense_retrieval.py`} download>dense_retrieval.py</a>, <a href={`${BASE}retrieval_metrics.py`} download>retrieval_metrics.py</a>, <a href={`${BASE}fusion.py`} download>fusion.py</a>, <a href={`${BASE}cross_encoder_inside.py`} download>cross_encoder_inside.py</a>, <a href={`${BASE}maxsim.py`} download>maxsim.py</a>, <a href={`${BASE}rerank.py`} download>rerank.py</a>, <a href={`${BASE}requirements.txt`} download>requirements.txt</a>, and the data files <a href={`${BASE}data/corpus.jsonl`} download>corpus.jsonl</a> and <a href={`${BASE}data/queries.jsonl`} download>queries.jsonl</a>.
      </Prose>
      <ul className="hs-list">
        <li>Robertson and Zaragoza (2009), cited above: BM25 as equations 3.12⁠–⁠3.15, the IDF without relevance information as equation 3.3, typical ranges 0.5 &lt; b &lt; 0.8 and 1.2 &lt; k₁ &lt; 2 (section 3.5), and the (k₁ + 1) numerator variant (section 3.5.1).</li>
        <li>Apache Lucene, <a href="https://lucene.apache.org/core/9_11_0/core/org/apache/lucene/search/similarities/BM25Similarity.html">BM25Similarity</a> (9.11 API): IDF log(1 + (docCount − docFreq + 0.5)/(docFreq + 0.5)); defaults k₁ = 1.2, b = 0.75.</li>
        <li><span style={{ whiteSpace: 'nowrap' }}>rank-bm25</span> 0.2.2, <C>BM25Okapi</C> (source read from the installed package): defaults k₁ = 1.5, b = 0.75, ε = 0.25; negative IDFs replaced by ε times the mean IDF.</li>
        <li>Gordon Cormack, Charles Clarke and Stefan Büttcher, <a href="https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf">“Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods”</a> (SIGIR 2009): the RRF formula, k = 60 fixed in a pilot experiment and reported as near-optimal but not critical.</li>
        <li>Sebastian Bruch, Siyu Gai and Amir Ingber, <a href="https://arxiv.org/abs/2210.11934">“An Analysis of Fusion Functions for Hybrid Retrieval”</a> (arXiv 2210.11934, version 2, May 2023; abstract): convex combination outperforms RRF in and out of domain, is largely agnostic to normalisation and sample-efficient to tune; RRF is sensitive to its parameters.</li>
        <li>Elasticsearch, <a href="https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion">Reciprocal rank fusion</a>: score += 1/(k + rank), <C>rank_constant</C> default 60. Weaviate, <a href="https://docs.weaviate.io/weaviate/search/hybrid">Hybrid search</a>: α = 1 is pure vector and α = 0 pure keyword search; relative score fusion is the default from v1.24.</li>
        <li>Thibault Formal, Benjamin Piwowarski and Stéphane Clinchant, <a href="https://arxiv.org/abs/2107.05720">“SPLADE: Sparse Lexical and Expansion Model for First Stage Ranking”</a> (SIGIR 2021), and Formal, Lassance, Piwowarski and Clinchant, <a href="https://arxiv.org/abs/2109.10086">“SPLADE v2”</a> (arXiv 2021): term importance from the MLM logits (equation 1), log-saturated sum (equation 2) replaced by max pooling (equation 6), the FLOPS regulariser (equation 4).</li>
        <li>Omar Khattab and Matei Zaharia, <a href="https://arxiv.org/abs/2004.12832">“ColBERT: Efficient and Effective Passage Search via Contextualized Late Interaction over BERT”</a> (SIGIR 2020): independent encoding, precomputed document representations, late interaction. Keshav Santhanam and others, <a href="https://arxiv.org/abs/2112.01488">“ColBERTv2”</a> (NAACL 2022): residual compression reducing the index footprint 6⁠–⁠10 times.</li>
        <li>Rodrigo Nogueira and Kyunghyun Cho, <a href="https://arxiv.org/abs/1901.04085">“Passage Re-ranking with BERT”</a> (arXiv 1901.04085): BERT as a query–passage reranker; 27% relative MRR@10 improvement on MS MARCO over the previous state of the art.</li>
        <li><a href="https://huggingface.co/cross-encoder/ms-marco-MiniLM-L6-v2">cross-encoder/ms-marco-MiniLM-L6-v2</a> model card: trained on MS MARCO passage ranking, Apache 2.0; its table reports 74.30 NDCG@10 on TREC DL 2019 and 1,800 documents per second on a V100 GPU.</li>
        <li>Kalervo Järvelin and Jaana Kekäläinen, “Cumulated gain-based evaluation of IR techniques”, ACM Transactions on Information Systems 20(4), 422⁠–⁠446, 2002 (<a href="https://doi.org/10.1145/582415.582418">doi 10.1145/<wbr />582415.<wbr />582418</a>): the cumulated-gain measures and the rank discount behind nDCG.</li>
      </ul>
    </section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="readiness">
      <Anchor id="closing-the-full-large-language-models-track" />
      <H2>13. Ready to continue</H2>
      <Prose>
        <strong>Recap.</strong> A sparse retriever reads posting lists from an inverted index and scores matches with BM25: IDF rewards rare terms, k₁ saturates repetition, b normalises for length, and the IDF variant decides what happens to very common terms. SPLADE keeps the index but learns term weights, including terms absent from the text, and needs training to make those weights sparse. A dense bi-encoder matches meaning but blurs near-identical identifiers. Their scores live on unrelated scales, so fusion uses ranks (RRF, where k sets how steeply rank matters and cannot favour one list) or normalised scores mixed by α. Rerankers spend more computation on a shortlist: a cross-encoder reads question and document together, late interaction matches token vectors with MaxSim, and the shortlist size K trades quality against time with recall@K as a ceiling. Recall@k, MRR and nDCG, measured on labelled questions with settings chosen on a separate validation set, decide between all of these.
      </Prose>
      <Prose>
        <strong>Check yourself.</strong> Can you trace one question through an inverted index to a BM25 score and say how k₁, b and the IDF variant would change it? Predict which channel will miss a given question, and why? Fuse two lists by RRF and by a normalised convex combination and explain a disagreement? Read a quality-against-time curve and choose K under a budget, saying what recall@K implies? If one of these is shaky, return to sections 2, 1, 6 or 8.
      </Prose>
      <Prose>
        <strong>Next.</strong> <a href={lesson('graphrag-agentic-rag')}>GraphRAG &amp; Agentic RAG</a> builds on retrieval with graphs of entities and with agents that decide when and what to retrieve. The Large Language Models route continues with <a href={lesson('language-model-batches-attention-masks-loss-alignment')}>Language-Model Batches, Attention Masks &amp; Loss Alignment</a>, a planned lesson that opens the section on complete language-model workflows; its later <a href={lesson('rag-corpus-ingestion-citation-lineage-freshness')}>RAG Corpus Ingestion, Citation Lineage &amp; Freshness</a> (also planned) returns to the index this lesson searched and asks how its documents get there and stay current.
      </Prose>
    </section>
  </div>;
}

export default {
  title: 'Hybrid Search (Dense + Sparse + Reranking)',
  slug: 'hybrid-search-dense-sparse-reranking',
  readTime: '~70 min read + 60 min practice',
  content: HybridSearchLesson,
};
