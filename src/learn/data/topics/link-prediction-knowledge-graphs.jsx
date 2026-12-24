import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { Table } from '../../components/lesson-labs/linkpred-reading-flow/LpShared.jsx';
import { KgFigure, TranslationFigure, RotationFigure, RgcnFigure, ResultsFigure } from '../../components/lesson-labs/linkpred-reading-flow/LpFigures.jsx';
import { BorderLab, RankLab, TransLab, RotateLab, TypedLab } from '../../components/lesson-labs/linkpred-reading-flow/LpLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/link-prediction-knowledge-graphs/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, hash = '') => `/learn/path/full-curriculum/${id}?module=deep-learning-fundamentals${hash}`;

export const sections = [["1-a-graph-with-facts-missing","1. A graph with facts missing"],["2-hide-edges-without-leaking-them","2. Hide edges without leaking them"],["3-rank-every-candidate-then-filter-the-known-answers","3. Rank every candidate, then filter the known answers"],["4-transe-a-relation-is-a-step","4. TransE: a relation is a step"],["5-rotate-a-relation-is-a-turn","5. RotatE: a relation is a turn"],["6-train-the-embeddings-and-compare-them","6. Train the embeddings and compare them"],["7-r-gcn-message-passing-with-typed-edges","7. R‑GCN: message passing with typed edges"],["8-deeper-settings-benchmarks-and-libraries","8. Deeper: settings, benchmarks and libraries"],["9-practice-with-new-graphs","9. Practice with new graphs"],["further-learning","Further learning"],["technical-references","Technical references"],["readiness-and-next-study","Readiness and next study"]];

export default { title: 'Link Prediction, Knowledge-Graph Embeddings & Heterogeneous GNNs (TransE, RotatE, R-GCN)', readTime: '~120 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="lp-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Message passing on a graph (GCN), dot products and vector length, a logistic loss and one gradient step. Triples, ranking metrics and complex numbers as turns are explained here.">Hide some facts of a graph, predict them back and measure the result honestly: from scoring pairs of countries to embedding typed facts with TransE, RotatE and R‑GCN.</LessonIntro>
<Prose opening="exploration">Each lab starts from the example in the text above it. Change one thing, and the drawing and the sentence under it answer at once. The ranking lab and the results in section 6 use scores saved from the lesson’s own programmes.</Prose>
<Prose opening="route">First pass: sections 1–7 and practice 1–5. Section 8 and practice 6–8 go deeper, into evaluation settings, benchmarks and libraries.</Prose>

<Prose>A database lists which countries share a border, which city is the capital of which country, and which continent each country lies on. Some facts are missing. Perhaps nobody entered them, perhaps they were lost. <strong>Can the facts that are present tell us which missing ones are true?</strong> That is link prediction. The same question appears when a shop guesses which product a customer will buy next, or when a biologist asks which protein might bind to which.</Prose>
<Prose>In the <a href={lesson('message-passing-graph-convolutions-gcn-gat-graphsage')}>message-passing lesson</a> the graph was given and the task was a label for each node. Here the graph itself is incomplete, and the task is the edges. This changes two things. The data split must hide edges without leaving traces of them. And the answer is usually a ranked list of candidates, which needs its own measure.</Prose>

<H2>{"1. A graph with facts missing"}</H2>
<Prose>Here is a corner of the graph we use throughout the lesson. Each box is an <strong>entity</strong>. Each arrow is a fact, and its colour and label name the <strong>relation</strong>.</Prose>
<KgFigure />
<Prose>Read the arrow from Paris to France: Paris is the <strong>head</strong>, capital_of is the relation, and France is the <strong>tail</strong>. Together they form a <strong>triple</strong>, written (Paris, capital_of, France). The direction matters: France is not the capital of Paris. Borders run both ways, so the graph stores them as two triples. The dashed arrow is a fact we would like to predict: is Madrid the capital of Spain?</Prose>
<Prose>A graph with several relations is called a <strong>knowledge graph</strong> or a heterogeneous graph. <a href="/learn/topic/information-extraction-knowledge-graphs#1-a-claim-is-what-one-text-says">Information Extraction &amp; Knowledge Graphs</a> builds one from texts; here the graph is given. Ours is small and made for this lesson: 18 countries in Europe and South America, each with its capital and one more city, two continents, and the land borders between those 18 countries. That gives 56 entities and six relations.</Prose>
<Table caption="The six relations of the geography graph" headings={['Relation', 'From → to', 'Triples', 'What kind of rule it follows']} rows={[['capital_of', 'city → country', '18', 'one capital per country'], ['has_capital', 'country → city', '18', 'the reverse of capital_of'], ['city_in', 'city → country', '36', 'many cities, one country'], ['part_of', 'country → continent', '18', 'many countries, one continent'], ['on_continent', 'city → continent', '36', 'city_in followed by part_of'], ['borders', 'country → country', '60', 'holds in both directions']]} />
<Prose>There are 186 triples. Two tasks are hidden in the word “link prediction”. With one relation, such as borders alone, we ask whether a pair of nodes is linked. With many relations we ask a <strong>query</strong> such as (Spain, has_capital, ?) and rank all 56 entities as possible answers. This second task is called knowledge-graph completion. The last column of the table matters later: some scoring rules cannot express “holds in both directions” or “many cities, one country” at all.</Prose>
<Prose>One more distinction decides which methods are allowed. If every entity we will be asked about already appears in the training facts, the setting is <strong>transductive</strong>: the model may learn one vector per entity. If a test question may name an entity that has never been seen, the setting is <strong>inductive</strong>, and a vector per entity is useless for it. This lesson works in the transductive setting. Section 8 returns to the inductive one.</Prose>

<H2>{"2. Hide edges without leaking them"}</H2>
<Prose>Start with the simpler task: borders only. There are 18 countries and 30 borders, and every border runs both ways, so we treat each one as a single undirected edge. To measure a predictor we hide some borders and ask it to find them again. We shuffle the 30 borders with a fixed seed and cut the list: 6 for the <strong>test</strong>, 3 for <strong>validation</strong>, which is used to choose settings, and 21 for <strong>training</strong>.</Prose>
<Prose>The rule that follows is the most important one of the section: <strong>a score may read only the training borders.</strong> The hidden borders are what we want to predict, so they must not be inputs. Every pair of countries that does not share a border is a <strong>negative</strong>: 123 such pairs exist. A good score puts the six hidden borders above the 123 non-borders.</Prose>
<Prose>The simplest score counts <strong>common neighbours</strong>: two countries that border the same countries are likely to border each other. In the drawing, choose a hidden border and see which countries it shares. Then ask: <strong>what happens to the measurement if the hidden borders leak back into the graph?</strong></Prose>
<BorderLab />
<Prose>Argentina and Bolivia are a hidden border, and in the training graph both border Brazil, Chile and Paraguay. No non-border shares more than three countries, and one, Brazil and Chile, also shares three. The two tie, and a tie counts one half, so Argentina–Bolivia has rank 1 + 0.5 = 1.5. Peru and Colombia share only Brazil. Four non-borders share more countries and 19 share exactly one, so this hidden border lands at rank 1 + 4 + 19/2 = 14.5.</Prose>
<Prose>To sum up a ranking in one number we use the <strong>AUC</strong>: the chance that a randomly chosen hidden border scores higher than a randomly chosen non-border, with ties counting one half. 0.5 is guessing and 1 is perfect. Common neighbours reach 0.938 on the training graph.</Prose>
<Prose>Now set “Scores read” to “test left in”. The common-neighbour AUC even drops, to 0.910, because leaked borders also add shared neighbours to non-borders. The score “walks up to 3” jumps to 1.000. It adds up walks of one, two and three steps between two countries, with weights 0.1, 0.01 and 0.001:</Prose>
<Equation>{"s(u,v)=0.1\\,A_{uv}+0.01\\,(A^2)_{uv}+0.001\\,(A^3)_{uv}."}</Equation>
<Prose>Here <M>{"A"}</M> is the table with a 1 for every border and <M>{"(A^k)_{uv}"}</M> counts the walks of <M>{"k"}</M> steps from <M>{"u"}</M> to <M>{"v"}</M>. Its first term reads the edge itself. Once the hidden border is in the graph, that term gives it 0.1 and puts it first every time. A graph network with three layers of message passing reads the same walks, so it leaks in the same way: the <a href={lesson('message-passing-graph-convolutions-gcn-gat-graphsage', '#5-the-data-split-is-part-of-the-graph-model')}>split section of the message-passing lesson</a> showed which edges a layer may read. The “degree product” multiplies the numbers of borders of the two countries. It never looks at the edge, yet it rises from 0.658 to 0.797, because every leaked border adds one to two degrees. Any feature computed from the full graph can leak in this way.</Prose>
<Prose>A second mistake is quieter. If the two directions of a border are split separately, one direction can land in training and the other in the test. The program below does this on purpose: 10 of its 12 test copies have their reverse in training, and the rule “is the reverse a training edge?” reaches an AUC of 0.917 without learning anything. For an undirected graph, keep both directions of an edge in the same split.</Prose>
<Program file="border_split.py" />
<Output file="border-split-output.txt">{`countries: 18 borders: 30 non-borders: 123
train / validation / test borders: 21 3 6
test borders: Peru-Colombia, Argentina-Uruguay, Argentina-Bolivia, Brazil-Paraguay, France-Switzerland, Peru-Bolivia

scores read from the training graph only
  common neighbours  AUC 0.938  Hits@10 0.500
  Adamic-Adar        AUC 0.940  Hits@10 0.500
  degree product     AUC 0.658  Hits@10 0.000
  walks up to 3      AUC 0.927  Hits@10 0.500

scores read from the test borders left in
  common neighbours  AUC 0.910  Hits@10 0.667
  Adamic-Adar        AUC 0.910  Hits@10 0.667
  degree product     AUC 0.797  Hits@10 0.167
  walks up to 3      AUC 1.000  Hits@10 1.000

common neighbours of each test border in the training graph: [1, 1, 3, 2, 1, 2]

directions split apart: 10 of 12 test copies have their reverse in training
  'is the reverse a training edge?' AUC 0.917`}</Output>
<Prose>Adamic–Adar is common neighbours with a weight: a shared neighbour with few borders counts more, by <M>{"1/\\log(\\text{its degree})"}</M>. Hits@10 is the share of hidden borders ranked in the top ten; section 3 defines it properly. These outputs come from Python 3.12.8 and NumPy 2.4.4.</Prose>
<H3>{"Negatives for training are a sample, and some are wrong"}</H3>
<Prose>Our test can compare against all 123 non-borders because the graph is tiny. A model that learns from millions of edges cannot afford that during training. It draws a few random pairs for each true edge and treats them as negatives. Two cautions apply. A random pair can be a true edge that is simply missing, a so-called <strong>false negative</strong>. And easy negatives teach little: a pair of a city and a continent is rarely confused with a border. The <a href="https://www.cs.mcgill.ca/~wlh/grl_book/">Graph Representation Learning book</a> (chapter 4) discusses both problems and the remedy of drawing negatives that respect entity types.</Prose>
<FlowCheck prompt="A colleague computes each country’s number of borders from the full list of 30, then hides six borders and trains a model with that number as a feature. Is the test honest?"><Prose>No. The feature still counts the hidden borders, so countries at the ends of hidden borders carry a higher number. Compute every graph feature from the training borders only, after the split.</Prose></FlowCheck>

<H2>{"3. Rank every candidate, then filter the known answers"}</H2>
<Prose>Now return to all six relations. We hide triples instead of borders: 28 for the test, 18 for validation, and 140 for training. The split keeps at least one training triple for every entity, so every entity has been seen. For a test triple (Germany, borders, Belgium) we ask the query (Germany, borders, ?) and let the model score all 56 entities. The <strong>rank</strong> of the true answer is its position in that list, and the reciprocal rank is 1 divided by it. The mean over all test queries is the <strong>mean reciprocal rank, MRR</strong>; <strong>Hits@K</strong> is the share of queries whose answer reaches the top K. The <a href={lesson('hybrid-search-dense-sparse-reranking', '#5-a-yardstick-recall-k-mrr-and-ndcg')}>hybrid search lesson</a> uses the same measures for documents. Every test triple is asked twice: once with the tail hidden and once with the head hidden.</Prose>
<Prose>There is a catch. Germany borders six countries. If Belgium is the answer we test, France, the Netherlands and the others are true answers too. Should the model be punished for putting them first? Choose a test triple, which end to hide, and switch between raw and filtered.</Prose>
<RankLab />
<Prose>For (Germany, borders, ?) and TransE, Belgium stands fifth in the raw list. Three of the entities above it are true neighbours of Germany, from the training set. <strong>Filtered ranking</strong> removes every other true answer, from training, validation and test, before counting. Belgium then has rank 2. The one wrong entity still above it is Germany itself, which section 4 explains.</Prose>
<Prose>The filtered setting comes from the <a href="https://papers.nips.cc/paper/5071-translating-embeddings-for-modeling-multi-relational-data">TransE paper</a>, which called the unfiltered version possibly flawed. The two are not interchangeable: our TransE runs have a filtered test MRR near 0.80 and a raw one near 0.56, for the same predictions. In the lab, choose Milan → Europe under on_continent and hide the head. All 20 European cities are true answers, so with TransE Milan lands at rank 19 raw and rank 1 filtered. A paper that reports MRR without saying which one cannot be compared with another.</Prose>
<Prose>Ties need a rule too. If a model gives the same score to the answer and to ten wrong entities, where is the answer? Placing it first rewards a model that scores everything alike. <a href="https://arxiv.org/abs/1911.03903">Sun and colleagues (2020)</a> found exactly that inflating published results, and recommend placing the answer at a random position among the tied entities. Our programmes use the expected value of that rule: each tie counts one half, so</Prose>
<Equation>{"\\text{rank}=1+\\#\\{\\text{higher}\\}+\\tfrac12\\,\\#\\{\\text{tied}\\}."}</Equation>
<FlowCheck prompt="A query has the true answers A (training) and B (test). The model scores B 0.9, A 1.2, the wrong entity C 0.9, and every other entity lower. What are B’s raw and filtered ranks?"><Prose>Raw: A is higher and C is tied, so the rank is 1 + 1 + 0.5 = 2.5. Filtered: A is removed, which leaves 1 + 0 + 0.5 = 1.5.</Prose></FlowCheck>

<H2>{"4. TransE: a relation is a step"}</H2>
<Prose>Counting neighbours worked for borders, but it cannot answer (Lyon, city_in, ?): it does not know what city_in means. A learned model gives every entity a list of numbers, a point in space called its <strong>embedding</strong>, and turns each relation into an operation on those points. TransE makes the simplest choice: a relation is a fixed step. Here entities live in two dimensions so we can draw them.</Prose>
<TranslationFigure />
<Prose>Start at Lyon, at (0, 0). The amber arrow is the learned vector of city_in, (2, 1). It ends at the violet point, which is where the true country should be. Measure how far each candidate is from that point. France is 0.36 away, Italy 1.28 and Spain 1.61, so the ranking for this query is France, Italy, Spain. As a formula, with bold letters for embeddings:</Prose>
<Equation>{"d(h,r,t)=\\lVert \\mathbf h+\\mathbf r-\\mathbf t\\rVert,\\qquad \\text{score}=-d."}</Equation>
<Prose>A small distance means a likely triple, so the score is the negative distance. <a href="https://papers.nips.cc/paper/5071-translating-embeddings-for-modeling-multi-relational-data">Bordes and colleagues (2013)</a> introduced TransE with the length measured either as a sum of absolute values or as the usual straight-line length. We use the straight-line length.</Prose>
<H3>{"Which rules can one step express?"}</H3>
<Prose>The last column of the relation table listed rules that real relations follow. <strong>Can a single translation make every fact of such a rule hold?</strong> Pick a pattern and move the amber step. Violet dashed lines show how far each end point misses its tail.</Prose>
<TransLab />
<Prose><strong>Symmetric.</strong> At the start, borders is the step from France to Spain, so France borders Spain at distance 0. But Spain plus the same step lands far away: 4.472. For both directions, <M>{"\\mathbf r=\\mathbf S-\\mathbf F"}</M> and <M>{"\\mathbf r=\\mathbf F-\\mathbf S"}</M> must hold at once, which forces <M>{"\\mathbf r=\\mathbf 0"}</M> and France = Spain. The Spain slider moves Spain along a line through France: slide it to −1, so Spain sits on France, and set both parts of the step to zero to see it. This is why TransE ranked Germany first among Germany’s neighbours: its borders vector has shrunk towards zero, so every country is closest to itself.</Prose>
<Prose><strong>Inverse.</strong> Here capital_of is fixed, and you set has_capital. The step <M>{"-\\mathbf r_{\\text{capital\\_of}}"}</M> = (−3, −1.5) undoes it. Then both distances are equal wherever Paris stands. <strong>Composition.</strong> City_in and part_of are fixed; on_continent fits exactly when it equals their sum, (2.5, 2) at the start: <M>{"\\mathbf r_3=\\mathbf r_1+\\mathbf r_2"}</M>. <strong>Many-to-one.</strong> Paris and Lyon both lie in France. One step from both reaches France only when the two cities sit on the same point.</Prose>
<Prose>Real embeddings have many dimensions and the facts never hold exactly, so a model can compromise. But the drawing shows the direction of the compromise: symmetric relations pull vectors towards zero and entities together. The <a href="https://arxiv.org/abs/1902.10197">RotatE paper</a> (Table 2) lists TransE as able to express inversion and composition but not symmetry.</Prose>

<H2>{"5. RotatE: a relation is a turn"}</H2>
<Prose>A step can never undo itself, but a turn can: two half turns bring a point back to where it started. RotatE uses this. Each coordinate of an embedding is a point in a plane, written as a <strong>complex number</strong>: the first number goes across (the real part), the second goes up (the imaginary part). A relation turns each such point by its own angle.</Prose>
<RotationFigure />
<Prose>Paris sits at 1.5 + 0.5i. A relation with angle 90° turns it a quarter turn around the origin, to −0.5 + 1.5i. France is 0.22 away from that point. The length of Paris’s arrow does not change; only its direction does. Turning by an angle θ is the same as multiplying by the complex number <M>{"e^{i\\theta}=\\cos\\theta+i\\sin\\theta"}</M>, whose length is 1. With <M>{"\\circ"}</M> for multiplying coordinate by coordinate, RotatE asks</Prose>
<Equation>{"\\mathbf t\\approx\\mathbf h\\circ\\mathbf r,\\qquad |r_i|=1,\\qquad d(h,r,t)=\\sum_i\\,\\lvert h_ir_i-t_i\\rvert."}</Equation>
<Prose>This is the model of <a href="https://arxiv.org/abs/1902.10197">Sun and colleagues (2019)</a>, section 3. In our programmes each entity has 8 complex coordinates, which is 16 numbers, the same as TransE’s 16. Try the same four patterns with one coordinate.</Prose>
<RotateLab />
<Prose><strong>Symmetric.</strong> At 90° both directions miss by 1.649. At 180° both distances are 0: France turned by half a turn lands on Spain, and Spain on France. In general a relation is symmetric when turning twice returns to the start, so each angle is 0° or 180°, and France and Spain stay apart. In the next two patterns the dashed arcs near the centre are the fixed turns, in the colour of their relation. <strong>Inverse.</strong> Capital_of turns by 60°; has_capital fits at −60°, the opposite turn. <strong>Composition.</strong> Turns of 30° and 75° in a row make 105°, and that is where on_continent fits: angles add. <strong>Many-to-one.</strong> A turn keeps the length of Paris and Lyon, and both have length 1.30, like France. Paris fits near 157° and Lyon near 113°, never both: a turn sends each city to exactly one place, so two different cities cannot both land on France.</Prose>
<Prose>So RotatE gains symmetry and keeps inversion and composition, the three lemmas of its section 3. Neither model can make many different heads land exactly on one tail. The <a href="https://www.cs.mcgill.ca/~wlh/grl_book/">Graph Representation Learning book</a>, section 4.3, compares more scoring rules in the same terms.</Prose>
<H3>{"A third score: DistMult"}</H3>
<Prose>A third classic rule multiplies instead of measuring a distance. <strong>DistMult</strong> gives each relation a weight per coordinate and adds up the products:</Prose>
<Equation>{"\\text{score}(h,r,t)=\\sum_i h_i\\,r_i\\,t_i."}</Equation>
<Prose>Swapping head and tail leaves the products unchanged, so DistMult scores every relation as symmetric: (Paris, capital_of, France) and (France, capital_of, Paris) always get the same score. It is the decoder used by R‑GCN in section 7, which is why we train it too.</Prose>
<Prose>The program below checks every pattern claim of sections 4 and 5 with concrete vectors. It needs only NumPy.</Prose>
<Program file="relation_patterns.py" />
<Output file="relation-patterns-output.txt">{`symmetric: (a, r, b) and (b, r, a) must both hold
  TransE, r = b - a      : 0.0 and 4.472
  TransE, r = 0          : 2.236 and 2.236
  TransE, r = 0, a = b   : 0.0 (holds only if a and b coincide)
  RotatE, half turn      : 0.0 and 0.0

inverse: r2 must undo r1
  TransE, r2 = -r1       : 0.0 and 0.0
  RotatE, r2 = -angle    : 0.0 and 0.0

composition: r3 must equal r1 followed by r2
  TransE, r3 = r1 + r2   : 0.0 0.0 0.0
  RotatE, angles add     : 0.0 0.0 0.0

many-to-1: Paris and Lyon are both city_in France
  TransE distance Paris: 0.0
  TransE distance Lyon : 0.224
  exact for both only if Paris = Lyon = France - r = [0.5 0.5]
  RotatE: the only exact head is France turned back = 0.000 -1.000i`}</Output>

<H2>{"6. Train the embeddings and compare them"}</H2>
<Prose>So far we set vectors by hand. Training finds them from the 140 training triples. Each step takes every true triple, makes 16 false ones from each by replacing its head or its tail with a random entity, and pushes the true scores up and the false ones down. For TransE and RotatE, which score by distance <M>{"d"}</M>, the loss of one true triple and its <M>{"k"}</M> corrupted copies is</Prose>
<Equation>{"L=-\\log\\sigma(\\gamma-d)-\\frac1k\\sum_{j=1}^{k}\\log\\sigma(d_j'-\\gamma)."}</Equation>
<Prose>Here σ is the logistic function and γ = 3 is a <strong>margin</strong>: true triples should be closer than 3 and false ones farther. This is equation 4 of the RotatE paper. TransE’s own paper used a hinge on the difference of two distances; both push true triples closer than false ones. For DistMult the margin is 0, because its scores are not distances, and a small weight penalty, 0.001 times the sum of its squared entries, keeps those unbounded scores from growing without limit. Every model trains for 400 full steps with Adam at learning rate 0.02. These settings were fixed in advance, not tuned.</Prose>
<Prose>The first file holds what all knowledge-graph programmes share: reading the triples, the split, the corruption of triples and the filtered ranking from section 3.</Prose>
<Program file="kg_common.py" />
<Prose>The second defines the three scores and trains each with three seeds. Save both next to <a href={files + 'geography-kg.json'}>geography-kg.json</a>. It needs NumPy and PyTorch; a run takes about half a minute on a laptop CPU. <a href={files + 'data-provenance.md'}>About the data</a> describes the graph, the splits and the settings, and the <a href={files + 'README.md'}>README</a> lists every file.</Prose>
<Program file="kg_embeddings.py" />
<Output file="kg-embeddings-output.txt">{`entities 56, relations 6, triples 186
training 140, validation 18, test 28
test triples per relation: {'capital_of': 3, 'has_capital': 5, 'city_in': 2, 'part_of': 5, 'on_continent': 6, 'borders': 7}
TransE   seed 1: loss 0.413  val MRR 0.704  test MRR 0.799 (raw 0.560)  Hits@1 0.661  Hits@10 0.982
TransE   seed 2: loss 0.418  val MRR 0.662  test MRR 0.795 (raw 0.559)  Hits@1 0.661  Hits@10 1.000
TransE   seed 3: loss 0.400  val MRR 0.684  test MRR 0.799 (raw 0.559)  Hits@1 0.661  Hits@10 0.982
RotatE   seed 1: loss 0.362  val MRR 0.872  test MRR 0.872 (raw 0.591)  Hits@1 0.804  Hits@10 1.000
RotatE   seed 2: loss 0.388  val MRR 0.935  test MRR 0.884 (raw 0.614)  Hits@1 0.804  Hits@10 1.000
RotatE   seed 3: loss 0.347  val MRR 0.941  test MRR 0.908 (raw 0.632)  Hits@1 0.857  Hits@10 1.000
DistMult seed 1: loss 0.725  val MRR 0.808  test MRR 0.730 (raw 0.558)  Hits@1 0.571  Hits@10 0.946
DistMult seed 2: loss 0.734  val MRR 0.915  test MRR 0.890 (raw 0.621)  Hits@1 0.839  Hits@10 1.000
DistMult seed 3: loss 0.697  val MRR 0.677  test MRR 0.801 (raw 0.522)  Hits@1 0.732  Hits@10 1.000

filtered test MRR per relation, mean of three seeds
relation          TransE    RotatE  DistMult
capital_of         0.806     0.917     0.835
has_capital        0.889     0.950     0.816
city_in            0.772     0.861     1.000
part_of            1.000     1.000     0.878
on_continent       1.000     0.958     0.845
borders            0.418     0.698     0.649

saved kg-embedding-results.json and test-query-scores.json`}</Output>
<Prose>This run used Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 on a CPU; the same seeds gave the same numbers on a second run. <strong>Which relations separate the models?</strong> Each mark below is one seed.</Prose>
<ResultsFigure />
<Prose>Borders separates them most. TransE reaches only 0.418 there, as section 4 predicted: its borders vector shrinks, and Germany becomes Germany’s best neighbour. RotatE reaches 0.698 by turning half way. On part_of and on_continent both distance models are nearly perfect: Europe or South America is the only answer and composition helps. DistMult is perfect on city_in, which has only two test triples, and weaker on most other relations.</Prose>
<Prose>Keep the sizes in mind. The test has 28 triples, so 56 queries, and city_in has only four of them. One query moves a relation’s MRR by up to a quarter. DistMult’s total MRR ranges from 0.730 to 0.890 across seeds, wider than the gap between some models. Report several seeds, and do not rank models on a difference smaller than that spread.</Prose>
<Prose>The ranking lab of section 3 reads the scores of the seed-1 models from <a href={files + 'test-query-scores.json'}>test-query-scores.json</a>. In it, compare the three models on Colombia → Peru under borders, with the tail hidden. Peru and Colombia are both hidden in both directions, so no model can copy the answer from the reverse triple.</Prose>
<H3>{"Harder negatives (deeper)"}</H3>
<Prose>Most random corruptions are easy, so after a while they contribute almost nothing to the gradient. RotatE’s <strong>self-adversarial sampling</strong> weights each negative by how convincing the current model finds it. With α a temperature, the weight of negative <M>{"j"}</M> is</Prose>
<Equation>{"p_j=\\frac{\\exp(\\alpha\\,f_j)}{\\sum_i\\exp(\\alpha\\,f_i)},"}</Equation>
<Prose>where <M>{"f_j"}</M> is its current score. These weights replace the plain average <M>{"1/k"}</M> in the loss and are treated as constants, so no gradient flows through them (RotatE paper, equations 5 and 6). Our programme uses plain averages; practice 7 asks you to add the weights.</Prose>

<H2>{"7. R‑GCN: message passing with typed edges"}</H2>
<Prose>TransE, RotatE and DistMult are <strong>shallow</strong>: each entity is a free vector, learned only from the triples it appears in. Message passing lets an entity’s vector also depend on its neighbours. But a plain GCN averages all neighbours with one weight matrix, so it cannot tell a capital from a border. <strong>Can a receiver tell which relation a message came along?</strong> In the drawing, two receivers hear the same two values, but along swapped relations.</Prose>
<TypedLab />
<Prose>With one weight per relation, u gets 1 · 1 + 0.5 · 3 = 2.5 and v gets 0.5 · 1 + 1 · 3 = 3.5. Switch to one shared weight: both average 1 and 3 into 2, whatever the weight. The receivers become identical, and so would any prediction made from them. Set both relation weights equal and the difference disappears as well.</Prose>
<Prose><strong>R‑GCN</strong>, the relational graph convolutional network of <a href="https://arxiv.org/abs/1703.06103">Schlichtkrull and colleagues (2018)</a>, gives every relation its own weight matrix. Here is part of what France receives in one layer: one sender for each of four relations, and both cities along city_in.</Prose>
<RgcnFigure />
<Prose>Each sender’s row is multiplied by the matrix of its relation. Paris arrives twice: along capital_of through <M>{"W_1"}</M>, and along city_in through <M>{"W_2"}</M>, which Lyon shares. Spain arrives through <M>{"W_3"}</M>. In the training graph France also hears from its other neighbours along borders and its inverse, and from Paris along has_capital⁻¹; the drawing leaves those out. Europe is a tail of France’s part_of triple, not a head, so it arrives along the <strong>inverse</strong> relation, part_of⁻¹, with its own matrix <M>{"W_4"}</M>: R‑GCN adds one inverse type for every relation so that information flows both ways. France’s own row passes through <M>{"W_0"}</M>. The results are added. In equation 2 of the paper:</Prose>
<Equation>{"\\mathbf h_i'=\\phi\\Big(W_0\\mathbf h_i+\\sum_{r}\\sum_{j\\in\\mathcal N_i^r}\\frac{1}{c_{i,r}}\\,W_r\\mathbf h_j\\Big)."}</Equation>
<Prose>Here <M>{"\\mathcal N_i^r"}</M> are the nodes that send to <M>{"i"}</M> along relation <M>{"r"}</M>, and <M>{"c_{i,r}"}</M> is a normalizing number, for example their count. France has two cities, Paris and Lyon, that are city_in France, so each counts one half within that relation, the ½ in the drawing. <M>{"\\phi"}</M> is a nonlinearity such as ReLU; it is not the logistic σ of section 6. Our encoder stacks two such layers with 16 numbers per row and a ReLU between them, on top of a learned starting row for every entity.</Prose>
<Prose>With many relations, a matrix per relation is a lot of numbers. The paper’s <strong>basis decomposition</strong> shares a few matrices <M>{"V_b"}</M> between all relations and gives each relation only mixing weights:</Prose>
<Equation>{"W_r=\\sum_{b=1}^{B}a_{rb}\\,V_b."}</Equation>
<Prose>With 12 message types (6 relations and their inverses), 16 numbers per row and 4 bases, one layer needs 1,328 numbers instead of 3,328.</Prose>
<H3>{"An encoder and a decoder"}</H3>
<Prose>R‑GCN itself only produces a new row for every entity. To score a triple we still need a rule, the <strong>decoder</strong>. The paper uses DistMult on the rows that R‑GCN outputs. So the comparison is fair: the same decoder, with or without message passing in front.</Prose>
<Prose>Section 2’s rule returns in a new form. During training, if a triple is both a message and a target, the encoder can carry the answer to the decoder, as the walk score did. The <a href="https://arxiv.org/abs/1802.09691">SEAL paper</a> makes the same point for subgraph models: remove the link between the two target nodes before the model sees it. Our programme compares two ways of training. In the <strong>split</strong> version, every step sends a random half of the training triples as messages and scores the other half. In the <strong>shared</strong> version, every training triple is both. At test time both versions send all 140 training triples and never a test triple.</Prose>
<Program file="rgcn_encoder.py" />
<Output file="rgcn-output.txt">{`one layer: 1328 numbers (bases 4x16x16, coefficients 12x4, self 16x16)
without bases it would need 3328 numbers
Paris receives messages along: {'has_capital': 1, 'capital_of (inverse)': 1, 'city_in (inverse)': 1, 'on_continent (inverse)': 1}
senders of France along city_in: ['Paris', 'Lyon'] each weighted 0.500
R-GCN, split   seed 1: loss 0.284  test MRR 0.747  Hits@1 0.643
R-GCN, shared  seed 1: loss 0.254  test MRR 0.717  Hits@1 0.589
R-GCN, split   seed 2: loss 0.309  test MRR 0.787  Hits@1 0.679
R-GCN, shared  seed 2: loss 0.265  test MRR 0.685  Hits@1 0.571
R-GCN, split   seed 3: loss 0.311  test MRR 0.786  Hits@1 0.696
R-GCN, shared  seed 3: loss 0.235  test MRR 0.590  Hits@1 0.446

filtered test MRR, mean of three seeds
relation             DistMult   R-GCN, split  R-GCN, shared
capital_of              0.835          0.803          0.668
has_capital             0.816          0.795          0.713
city_in                 1.000          0.703          0.520
part_of                 0.878          0.743          0.766
on_continent            0.845          0.949          0.619
borders                 0.649          0.637          0.635
all                     0.807          0.773          0.664`}</Output>
<Prose>Read the training losses first. The shared version always ends lower, 0.235 to 0.265 against 0.284 to 0.311, and always tests worse: a mean MRR of 0.664 against 0.773. It learned to use messages that will not exist for a hidden triple. The split version is the honest one.</Prose>
<Prose>The split R‑GCN does not beat plain DistMult overall here: 0.773 against 0.807, a difference smaller than the spread between seeds. It is clearly better on on_continent, 0.949 against 0.845. That relation is a composition, and the encoder can pass “which continent” from a country to its cities. It is worse on city_in. One possible reason, not tested here: the cities of one country receive the same messages from it, so their rows become more alike. On the large FB15k‑237 benchmark, R‑GCN with DistMult reached a filtered MRR of 0.248 against DistMult’s 0.191 (paper, Table 5). A tiny graph with one fact per entity pair is a different situation, and these numbers show only this one.</Prose>
<Prose>The split R‑GCN’s settings, learning rate 0.01 (the shallow models use 0.02), 800 steps and half of the triples sent, were chosen among eight combinations of learning rate, steps and share by validation MRR. The shallow models were not tuned. This favours R‑GCN slightly, and it still does not win overall.</Prose>
<FlowCheck prompt="An R‑GCN for a social network has the relations follows and blocks. A colleague drops the inverse relations to save memory. What can no longer happen?"><Prose>A node then only hears from nodes that point at it. Someone who follows many people but is followed by none receives no messages at all, and nobody learns whom a person blocks. The inverse types, follows⁻¹ and blocks⁻¹, carry that information back along each edge.</Prose></FlowCheck>

<H2>{"8. Deeper: settings, benchmarks and libraries"}</H2>
<H3>{"When the entity is new"}</H3>
<Prose>A shallow embedding has nothing to say about an entity it never trained on. If tomorrow’s graph adds a country, TransE must be trained again. Inductive methods avoid a vector per entity. <a href="https://arxiv.org/abs/1802.09691">SEAL</a> cuts out the small subgraph around two nodes, labels each node by its distances to them, and classifies the subgraph with a graph network; its authors show that common neighbours and similar scores can be computed from such subgraphs. <a href="https://arxiv.org/abs/1911.06962">GraIL</a> carries this to knowledge graphs, so it can predict relations between entities unseen in training. An inductive test must then hold out whole entities, not just triples.</Prose>
<H3>{"Benchmarks have their own leaks"}</H3>
<Prose>FB15k and WN18 were the standard benchmarks for years. As the RotatE paper (section 4.1) reports, Toutanova and Chen (2015) found that about 81% of FB15k’s test triples can be inferred from a directly linked training triple, mostly its inverse: (Paris, capital_of, France) in training answers (France, has_capital, ?) in the test. FB15k‑237 and WN18RR remove such inverse pairs. Our graph keeps them on purpose, so that the inverse pattern can be learned: has_capital and capital_of are separate relations, and the models above score high on both. On a real benchmark, check whether a high score only reflects this.</Prose>
<Prose>Published numbers on FB15k‑237 show the scale of real differences: a filtered MRR of 0.294 for TransE and 0.338 for RotatE (RotatE paper, Table 5, where the TransE row is taken from earlier work). These come from much larger embeddings, tuned settings and 237 relations.</Prose>
<H3>{"Using a library"}</H3>
<Prose><a href="https://pytorch-geometric.readthedocs.io/en/latest/">PyTorch Geometric</a> (PyG) implements all three parts of this lesson. <Id>{"RandomLinkSplit"}</Id> splits the edges of a graph, keeps both directions of an undirected edge together with <Id>{"is_undirected=True"}</Id>, and adds negative pairs. In each split, <Id>{"edge_index"}</Id> holds the edges a model may read and <Id>{"edge_label_index"}</Id> the pairs to score. <Id>{"torch_geometric.nn.kge"}</Id> holds TransE, RotatE and DistMult. Their <Id>{"test()"}</Id> method ranks only tails, against all entities, without filtering: it returns raw numbers, so compute filtered ones yourself, as the bridge below does with <Id>{"kg_common.evaluate"}</Id>. <Id>{"RGCNConv"}</Id> averages each relation’s messages by default and does not add inverse relations, so the bridge adds them as extra types.</Prose>
<Program file="pyg_bridge.py" />
<Prose>PyG was not installed where the lesson’s programmes ran, so this bridge was written from the PyG documentation and has no saved output. Run it beside the other programmes and compare: the PyG split differs from ours, so expect different numbers, but raw and filtered should differ in the same direction.</Prose>
<H3>{"Where these models are used"}</H3>
<Prose>Recommenders treat “user bought item” as edges and predict new ones; the <a href="/learn/path/full-curriculum/recommender-systems-collaborative-filtering-matrix-factorization?module=classical-ml">recommender systems lesson</a> scores such pairs with dot products of user and item vectors, much like DistMult with one relation. Knowledge-graph completion fills gaps in large fact collections before they are used for search or question answering. In each case the questions of this lesson stay the same: which edges were hidden, what does the model read, and is the ranking raw or filtered?</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"9. Practice with new graphs"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. A rail network — core"}</H3>
<Prose>Ten stations A to J are joined by these tracks in the training graph: A–⁠B, A–⁠C, B–⁠C, B–⁠D, B–⁠G, B–⁠H, B–⁠I, C–⁠D, D–⁠E, E–⁠F, E–⁠G, E–⁠J, F–⁠G and H–⁠I. The track B–⁠E is hidden for the test. Find the common neighbours and the degree product of B and E. Then compute both again for a version that forgot to hide B–⁠E. Which score changed, and why does that make the test dishonest?</Prose>
<details><summary>Hint</summary><Prose>List the neighbours of B and of E first. The degree of a station is its number of tracks.</Prose></details>
<details><summary>Solution</summary><Prose>B’s neighbours are A, C, D, G, H and I; E’s are D, F, G and J. The common neighbours are D and G, so the count is 2, and the degree product is 6 · 4 = 24. With B–⁠E left in, the common neighbours stay 2: the new track joins B and E directly, and B and E are not counted as their own common neighbours. The degree product becomes 7 · 5 = 35. The rise comes only from the hidden track, so a model using degrees would see the answer in its input.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Members of a band — core"}</H3>
<Prose>A music graph asks (Nightjar, member, ?). The test answer is Pia. Omar is also a member, and his triple is in training. The model scores Omar 3.1, Sam 2.9, Tia 2.8, Uma 2.7, Vic 2.6, Wen 2.55, Xia 2.5, Yan 2.45, Zoe 2.42, Pia 2.4, Rui 2.4, and every other person less than 2. Find Pia’s raw and filtered rank and both reciprocal ranks. Is she in the top 1? In the top 10?</Prose>
<details><summary>Hint</summary><Prose>Count who is above Pia, and who ties with her. Then remove the people who are true answers apart from Pia.</Prose></details>
<details><summary>Solution</summary><Prose>Raw: nine people are higher and Rui ties, so the rank is 1 + 9 + 0.5 = 10.5, and the reciprocal rank is about 0.095. Filtered: Omar is removed, leaving eight higher, so the rank is 9.5 and the reciprocal rank about 0.105. She is in the top 1 in neither setting, and in the top 10 only after filtering: Omar’s correct position alone pushes her out of it.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Who reports to whom — core"}</H3>
<Prose>In a two-dimensional TransE model, Kim is at (1, 2) and the relation reports_to is (−1, 0.5). The candidates are Lee at (0, 3), Mo at (1, 2.5) and Ng at (−0.6, 2.1). Rank them for (Kim, reports_to, ?). Then the company adds the relation works_with, which holds in both directions, for Kim and Bo at (1.6, 2.3). Training has set works_with to (0.6, 0.3), exactly Bo − Kim. Find the distances of (Kim, works_with, Bo) and (Bo, works_with, Kim). With Kim and Bo fixed, which works_with vector makes the larger of the two distances as small as possible, and what is that distance?</Prose>
<details><summary>Hint</summary><Prose>Kim plus the step is (0, 2.5). For the second part, add the two differences h + r − t of the two facts: the step cancels.</Prose></details>
<details><summary>Solution</summary><Prose>The distances from (0, 2.5) are 0.5 for Lee, 1 for Mo and about 0.721 for Ng, so the ranking is Lee, Ng, Mo. For works_with, Kim + r lands exactly on Bo, distance 0, but Bo + r = (2.2, 2.6) is about 1.342 from Kim. The two differences, Kim + r − Bo and Bo + r − Kim, differ by 2(Kim − Bo), whose length is about 1.342; so the two distances add up to at least 1.342, and the larger one is at least 0.671. The vector (0, 0) reaches that: both distances become |Bo − Kim| ≈ 0.671. TransE fits a symmetric fact best by giving up the step and leaving the two entities apart by their own distance.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Angles that add up — core"}</H3>
<Prose>A RotatE model has one complex coordinate. The relation born_in turns by 41° and located_in by 112°. Which angle lets the relation born_in_region, born_in followed by located_in, hold exactly? Which angle undoes born_in_region? Then the model gets two complex coordinates: sibling_of turns them by (180°, 0°) and rival_of by (90°, 180°). For h = (1, i), turn h by each relation to get t, then turn t again by the same relation. Which of the two relations can hold in both directions?</Prose>
<details><summary>Hint</summary><Prose>Turns in a row add their angles. A relation that undoes another turns the other way. A turn by 90° multiplies by i; a turn by 180° multiplies by −1.</Prose></details>
<details><summary>Solution</summary><Prose>born_in_region turns by 41° + 112° = 153°. Undoing it takes −153°, which is the same as 207°. sibling_of sends (1, i) to (−1, i), and turning again gives (1, i), back at h: it can hold both ways. rival_of sends (1, i) to (i, −i), and turning again gives (−1, i), not h, because the first coordinate has turned by 180° in total. A relation is symmetric only when every angle is 0° or 180°.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Counting an R‑GCN layer — core"}</H3>
<Prose>A drug graph has 9 relations. An R‑GCN layer adds their inverses, uses rows of 32 numbers, a self matrix, and no biases. How many numbers does one layer need with a full matrix per type? How many with 5 bases?</Prose>
<details><summary>Hint</summary><Prose>Count the message types first. Each full matrix has 32 · 32 numbers.</Prose></details>
<details><summary>Solution</summary><Prose>There are 18 types. Full matrices: (18 + 1) · 1,024 = 19,456 numbers, the extra 1 being the self matrix. With bases: 5 · 1,024 for the bases, 18 · 5 = 90 mixing weights and 1,024 for the self matrix, 6,234 in all.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. A result that is too good — deeper"}</H3>
<Prose>A team reports an MRR of 0.97 for an R‑GCN on its product graph. Its encoder passed messages over all triples, test triples included, and the report does not say whether the ranking was filtered. Name the two problems and say what result you would trust instead.</Prose>
<details><summary>Hint</summary><Prose>Think of the walk score in section 2 and of Milan in section 3.</Prose></details>
<details><summary>Solution</summary><Prose>First, test triples were messages, so the encoder could carry each answer into the rows that score it, as the walk score did with leaked borders. Second, raw and filtered MRR measure different things; without the setting the number cannot be compared with any other. Trust a rerun in which the encoder reads training triples only, with filtered ranking over head and tail queries, ties counted half, and several seeds. A shallow model such as DistMult on the same split gives the baseline.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Weight the convincing negatives — deeper"}</H3>
<Prose>Three negatives of one true triple currently score −1.8, −0.3 and −2.6. With α = 1, what weights does self-adversarial sampling give them? Then change <Id>{"loss_fn"}</Id> in <Id>{"kg_embeddings.py"}</Id> so that each true triple’s 16 negatives are weighted this way instead of averaged. Success: the programme still runs, and the weights of each row sum to 1.</Prose>
<details><summary>Hint</summary><Prose>Exponentiate the three scores and divide by their sum. In the code, the negatives arrive in blocks of 16 per true triple, so reshape the negative scores to (number of triples, 16) and apply a softmax along the second axis, without a gradient.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"e^{-1.8}\\approx0.165"}</M>, <M>{"e^{-0.3}\\approx0.741"}</M> and <M>{"e^{-2.6}\\approx0.074"}</M>, with sum 0.980. The weights are about 0.169, 0.756 and 0.076: the most convincing negative counts most. One possible change:</Prose>
<CodeBlock language="python" filename="self_adversarial_loss.py">{`def loss_fn(model, pos, neg, margin, alpha=1.0, k=16):
    sp = model.score(pos[:, 0], pos[:, 1], pos[:, 2])
    sn = model.score(neg[:, 0], neg[:, 1], neg[:, 2]).view(len(pos), k)
    weight = torch.softmax(alpha * sn, dim=1).detach()       # no gradient through the weights
    positive = -torch.nn.functional.logsigmoid(sp + margin).mean()
    negative = -(weight * torch.nn.functional.logsigmoid(-(sn + margin))).sum(1).mean()
    return positive + negative`}</CodeBlock>
<Prose>This works because <Id>{"corrupt"}</Id> repeats each true triple 16 times in a row. With every weight set to 1/16 it gives back the plain averaged loss.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. Your own evaluation report — deeper"}</H3>
<Prose>Change the split seed in <Id>{"split_triples"}</Id> from 3 to another number, run <Id>{"kg_embeddings.py"}</Id> and <Id>{"rgcn_encoder.py"}</Id>, and write a short report comparing two of the link predictors. Then find one test query that a relation pattern explains, and one that it does not.</Prose>
<details><summary>Hint</summary><Prose>The report should let a reader repeat your run. Look at the borders queries first.</Prose></details>
<details><summary>Solution</summary><Prose>Your numbers depend on your seed, so judge the report by these points. It states the split (seed, sizes, every entity in training) and that no test triple was ever a message. It says how negatives were drawn and that they can be false. It reports filtered MRR and Hits@K over head and tail queries, names the tie rule, and gives raw MRR beside it. It shows per-relation results with every seed, and compares differences with the spread between seeds. A good pattern example: TransE ranking a country first among its own neighbours. A good counterexample: a city_in query that fails for all models because the city’s other facts are in the test.</Prose></details></div></section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="https://www.cs.mcgill.ca/~wlh/grl_book/">William L. Hamilton, Graph Representation Learning</a>, free draft chapters. Chapter 4 covers multi-relational decoders, their losses, negative sampling and the relation patterns of sections 4 and 5.</li><li><a href="https://web.stanford.edu/class/cs224w/">Stanford CS224W: Machine Learning with Graphs</a> (schedule viewed for Fall 2026): the lectures “Heterogeneous graphs” and “Knowledge graphs” cover R‑GCN, TransE and RotatE with other examples, and a later lecture turns to inductive link prediction.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul><li><a href="https://papers.nips.cc/paper/5071-translating-embeddings-for-modeling-multi-relational-data">Bordes et al. (2013), TransE</a>: section 2 for the score and margin loss; section 4.2 for raw and filtered ranking.</li><li><a href="https://arxiv.org/abs/1902.10197">Sun et al. (2019), RotatE</a>: section 3 for rotations, the pattern lemmas and self-adversarial sampling; Table 2 compares which patterns each model expresses.</li><li><a href="https://arxiv.org/abs/1703.06103">Schlichtkrull et al. (2018), R‑GCN</a>: equations 2 to 4 for the layer and the basis decomposition; section 4 for the DistMult decoder.</li><li><a href="https://arxiv.org/abs/1802.09691">Zhang and Chen (2018), SEAL</a>: subgraph link prediction and why the target link must be removed.</li><li><a href="https://arxiv.org/abs/1911.06962">Teru, Denis and Hamilton (2020), GraIL</a>: inductive relation prediction.</li><li><a href="https://arxiv.org/abs/1911.03903">Sun et al. (2020), a re-evaluation of knowledge-graph completion</a>: tie handling in ranking.</li><li>PyG documentation: <a href="https://pytorch-geometric.readthedocs.io/en/latest/generated/torch_geometric.transforms.RandomLinkSplit.html">RandomLinkSplit</a>, <a href="https://pytorch-geometric.readthedocs.io/en/latest/generated/torch_geometric.nn.kge.KGEModel.html">KGEModel</a> and <a href="https://pytorch-geometric.readthedocs.io/en/latest/generated/torch_geometric.nn.conv.RGCNConv.html">RGCNConv</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>You can now split a graph’s edges so that no test edge reaches the model, rank candidates with filtered MRR and Hits@K, and explain from the geometry why TransE cannot hold a symmetric relation while RotatE can. You can add one weight per relation to message passing and test whether it helps over a shallow model on the same split.</Prose>
<Prose>A natural continuation is <a href={lesson('temporal-dynamic-graph-networks-tgn-tgat')}>Temporal & Dynamic Graph Networks (TGN, TGAT)</a>. There edges arrive over time, and the rule of section 2 becomes stricter: a prediction may read only the edges that already existed when it was made.</Prose></section>
</div> };
