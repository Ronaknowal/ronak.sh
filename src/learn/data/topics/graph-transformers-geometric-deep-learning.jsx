import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { Table } from '../../components/lesson-labs/graph-transformer-reading-flow/GtShared.jsx';
import { ReachFigure, ProjectionFigure, BlockFigure, GpsFigure, TwoGraphsFigure, OutAndBackFigure, AverageFigure, PaddingFigure } from '../../components/lesson-labs/graph-transformer-reading-flow/GtGraphFigures.jsx';
import { RowsLab, TablesLab, AtomLab, MatchLab, DistanceLab, ValuesLab, AccessLab, DiamondLab, ReturnLab, WalkGraphLab, AloneLab, ModeLab, BasisLab, EqualLab, SensorLab } from '../../components/lesson-labs/graph-transformer-reading-flow/GtGraphLabs.jsx';
import { SymmetryFigure, PixelFigure, MessageFigure } from '../../components/lesson-labs/graph-transformer-reading-flow/GtSpaceFigures.jsx';
import { KindLab, DipoleLab, GateLab, PushLab, RuleLab, RepeatLab, HandLab, SpringLab, SlopeLab, TensorLab, TypedLab, FilterLab, FrameLab, GravityLab, SpreadLab, BudgetLab } from '../../components/lesson-labs/graph-transformer-reading-flow/GtSpaceLabs.jsx';
import { NetworkFigure, PipelineFigure, ResultsFigure, RunsTable, LossLab, MemberLab, AttentionLab, LearnedBiasFigure, ScoreLab, MapLab, FeatureLab, TieLab, PackLab, SumLab } from '../../components/lesson-labs/graph-transformer-reading-flow/GtStudy.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/graph-transformers-geometric-deep-learning/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const lesson = id => `/learn/path/full-curriculum/${id}`;

export const sections = [["1-three-things-a-graph-drawing-can-conceal","1. Three things a graph drawing can conceal"],["2-give-an-attention-read-structural-information","2. Give an attention read structural information"],["3-structural-encodings-are-measurements-of-a-graph","3. Structural encodings are measurements of a graph"],["4-more-global-access-has-limits","4. More global access has limits"],["5-state-the-symmetry-contract-before-choosing-a-network","5. State the symmetry contract before choosing a network"],["6-move-from-node-permutations-to-physical-rotations","6. Move from node permutations to physical rotations"],["7-build-an-equivariant-coordinate-update","7. Build an equivariant coordinate update"],["8-run-a-complete-experiment-with-real-graph-data","8. Run a complete experiment with real graph data"],["9-deeper-choose-outputs-that-match-geometry-and-physics","9. Deeper: choose outputs that match geometry and physics"],["10-applications-and-engineering-decisions","10. Applications and engineering decisions"],["11-practice-with-new-inputs","11. Practice with new inputs"],["further-learning","Further learning"],["technical-references","Technical references"],["readiness-and-next-study","Readiness and next study"]];

export default { title: 'Graph Transformers & Geometric Deep Learning', readTime: '~110 min read + experiments and practice', hasIntegratedGuide: true, content: () => <div className="gt-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Weighted sums, a shared neural layer, attention weights and message passing on graphs. Rotations are explained here.">Let every node of a graph read every other node, and build predictions that turn when the world turns.</LessonIntro>
<Prose opening="exploration">Each lab starts from the example in the text above it. Change one thing, and the drawing answers at once. In section 8 you can look inside small models trained on a real social network.</Prose>

<Prose>A diagram of a molecule tells you which atoms are bonded. A set of three-dimensional coordinates tells you where the atoms are. One molecule can take several shapes with the same bonds. And turning the whole molecule changes every coordinate, but none of its inner distances.</Prose>
<Prose>This lesson asks two connected questions. <strong>How can a node use information from distant parts of a graph and still know how the graph is connected? And how should a prediction change when we rename the nodes or turn the object?</strong> Graph transformers answer the first. Geometric deep learning answers the second.</Prose>
<Prose>In the <a href={lesson('message-passing-graph-convolutions-gcn-gat-graphsage?module=deep-learning-fundamentals')}>message-passing lesson</a>, information travelled along edges, one step per layer. Compare that with attention over the whole graph. Both drawings show what node 0 receives in one layer.</Prose>
<ReachFigure />
<Prose>With local messages, node 0 hears only its neighbours, 1 and 5. News from node 4 would need four layers. With graph-wide attention every node sends at once. The arrows get thinner with distance, because this attention prefers near nodes. Without any such preference, the model would not know which nodes are connected.</Prose>
<Prose opening="route">Sections 1–4 cover attention on graphs, sections 5–7 cover rotations and other movements, and section 8 tests small models on real data. Sections 9 and 10 go deeper into physics and engineering. On a first pass, skip the part on mixed patterns in section 3. The <a href={lesson('abstract-algebra-groups-symmetry-actions?module=math-foundations')}>groups and symmetry lesson</a> has more on the algebra.</Prose>

<H2>{"1. Three things a graph drawing can conceal"}</H2>
<Prose>A graph model starts with a table <M>{"H"}</M>: one row per node, one column per feature. An ordinary layer uses the same weights <M>{"W"}</M> and bias <M>{"b"}</M> for every row. Change the features of one node and see which outputs react.</Prose>
<RowsLab />
<Prose>Only one row reacts. A shared layer alone never passes information between nodes; that needs edges or attention. Here the layer multiplies by <M>{"W"}</M>, adds <M>{"b"}</M> and replaces negative numbers by 0 (ReLU), with</Prose>
<Equation>{"W=\\begin{bmatrix}0.5&-1\\\\1&0.5\\end{bmatrix},\\quad b=\\begin{bmatrix}1\\\\-1\\end{bmatrix}."}</Equation>
<Prose>These are four weights and two biases, however many nodes there are.</Prose>
<Prose>Edges are a second table, <M>{"A"}</M>. Row <M>{"i"}</M>, column <M>{"j"}</M> holds 1 if node <M>{"i"}</M> receives from node <M>{"j"}</M>. <strong>Which changes to a picture are real changes of the graph?</strong> Try three. Thick outlines show which cells changed.</Prose>
<TablesLab />
<Prose>Moving the drawing changes nothing a model can see. Storing the nodes in another order moves whole rows and columns, so the answer for each node must move with it. Only the swapped edge makes a different graph.</Prose>
<Prose>Some graphs also have measured positions: the atoms of a molecule, or sensors in a room. Move atom 1 and watch the distance.</Prose>
<AtomLab />
<Prose>This is a third kind of change. The bond stays, but the distance is a physical fact, and a prediction may depend on it. So keep three things apart: <strong>how a graph is drawn</strong>, <strong>how it is connected</strong>, and <strong>where its nodes are in space</strong>. Positions go into a table <M>{"X"}</M> with three columns: x, y and z.</Prose>
<Prose>The rule about storage order has a short form. Let <M>{"P"}</M> be a matrix that reorders rows. For a model <M>{"F"}</M> that gives one answer per node, we want</Prose>
<Equation>{"F(PH,\\,PAP^T)=P\\,F(H,A)."}</Equation>
<Prose>In words: reorder the input, and the same answers come out in the new order. If the model gives one number for the whole graph, such as an energy, that number should not change at all. Adding up or averaging over the nodes achieves this. A sum grows with the number of nodes, as an energy does. A mean does not.</Prose>
<H3>{"A transformer cannot use information it never receives"}</H3>
<Prose>Attention on <M>{"H"}</M> alone compares every node with every other node. If <M>{"A"}</M> is not used anywhere, changing the edges cannot change the result. Such a model sees a set of nodes, not a graph. Features can still carry some structure. If a column of <M>{"H"}</M> holds each node’s number of neighbours, the model knows a little about the graph. A fair test “without the graph” has to remove that column too.</Prose>

<H2>{"2. Give an attention read structural information"}</H2>
<Prose>In attention, each node produces three short lists of numbers. Here is one node with three features. The amber tables are learned.</Prose>
<ProjectionFigure />
<Prose>The <strong>query</strong> says what the node looks for, the <strong>key</strong> what it offers, and the <strong>value</strong> what it sends. To decide how much node <M>{"i"}</M> should read from node <M>{"j"}</M>, multiply the query of <M>{"i"}</M> with the key of <M>{"j"}</M> and add up. A graph transformer then adds a <strong>bias</strong> that depends on how the two nodes are connected. Choose who reads, and follow each row from match to weight.</Prose>
<MatchLab />
<Prose>Match plus bias gives a score. Softmax turns the scores into weights that add up to 1, and the result is the weighted sum of the values. Where the weight is “none”, reading is not allowed. As formulas, with <M>{"d_k"}</M> numbers per key:</Prose>
<Equation>{"s_{ij}=\\frac{q_i^Tk_j}{\\sqrt{d_k}}+b_{ij},"}</Equation>
<Equation>{"\\alpha_{ij}=\\frac{e^{s_{ij}}}{\\sum_{u}e^{s_{iu}}},\\quad y_i=\\sum_j\\alpha_{ij}v_j."}</Equation>
<Prose>The sums run over the nodes that <M>{"i"}</M> may read.</Prose>
<Prose><strong>Where does the bias come from?</strong> A common choice is the number of steps between two nodes. Switch edges on and off. To keep it simple, all matches are 0 from here on, so only distance matters, and each extra step halves the weight.</Prose>
<DistanceLab />
<Prose>On the path 0–1–2, node 0 is 0, 1 and 2 steps from the three nodes. Their shares are 1, 1/2 and 1/4, which become 4/7, 2/7 and 1/7 after dividing by the total. If there is no path at all, the pair gets its own category.</Prose>
<Prose>Now add values. Node 2 is two steps away from node 0. <strong>Can its value still reach node 0 in a single layer?</strong></Prose>
<ValuesLab />
<Prose>It can. At the start the result is</Prose>
<Equation>{"\\tfrac47\\cdot1+\\tfrac27\\cdot2+\\tfrac17\\cdot4=\\tfrac{12}{7}\\approx1.714."}</Equation>
<Prose>Raise the value of node 2 and the first result follows, while “neighbours only” stays at 4/3. The penalty λ sets how fast the weights fall with distance. With λ = 0 all three nodes count equally.</Prose>
<Prose>There are two ways to keep a node quiet: give it a low score, or forbid it. Here node 2 has no path to node 0. Compare the two.</Prose>
<AccessLab />
<Prose>A low score never reaches zero weight. A <strong>mask</strong> does: it removes the node before the weights are shared out. If everything is masked, nothing is left to average, and a program has to mark that row as empty. Two details matter in PyTorch. A mask of decimal numbers is added to the scores. In a mask of True and False, True means “may read” for <code>scaled_dot_product_attention</code>.</Prose>
<Prose>The program writes this read out by hand, with the matches switched on, and compares it with PyTorch. Its learned numbers are the ones you saw at the start of this section.</Prose>
<Program file="structural_attention_bridge.py" />
<Output file="attention-output.txt">{`output: [[-0.4189, -0.3534], [-0.3112, -0.324], [-0.3297, -0.6036]]
largest gradient difference below 1e-11: True
one SGD step: matched
has anything to read: [True, False, True] placeholder row: [0.0, 0.0]`}</Output>
<Prose>Both versions agree in output, gradients and one training step. This output, like the one in section 7 and the one of the force program in section 9, comes from a run with Python 3.12.8 and PyTorch 2.6.0 on a CPU.</Prose>
<H3>{"Graphormer and GPS make different design choices"}</H3>
<Prose>A full transformer block adds a second step and two bypasses. Read the drawing from top to bottom. Layer normalization is left out.</Prose>
<BlockFigure />
<Prose>Structure enters twice. Measurements of each node, such as its number of neighbours, join its features. Measurements of each pair, such as the distance, are added to the scores. Attention lets nodes exchange information. The feed-forward network then works on each node alone. The skip paths carry the previous features around both steps and add them back.</Prose>
<Prose><a href="https://arxiv.org/pdf/2106.05234">Graphormer</a> follows this plan. It uses the number of neighbours, a learned bias for every distance, and a bias from the edges along a shortest path. The learned biases can favour any distance, not only short ones. One extra node, linked to every other node only inside attention, collects a summary of the whole graph.</Prose>
<Prose>The edge bias has a trap. Two nodes can have several shortest paths. Here both paths from node 0 to node 3 have two steps, but their edges carry different numbers. Swap the names of the two middle nodes.</Prose>
<DiamondLab />
<Prose>If the program takes the path with the lowest number first, a mere change of names changes the bias from 1 to 3. Averaging over both paths gives 2 either way. So preparing the data is part of the symmetry question, not only the network.</Prose>
<Prose><a href="https://arxiv.org/pdf/2205.12454">GPS</a> takes another route. It runs local messages and graph-wide attention side by side.</Prose>
<GpsFigure />
<Prose>Both branches read the same features, and their results are added. This helps when edges matter and distant nodes matter too. Section 8 builds this block in code.</Prose>

<H2>{"3. Structural encodings are measurements of a graph"}</H2>
<H3>{"Random-walk return probabilities"}</H3>
<Prose>The number of neighbours says little about the wider surroundings of a node. A better measurement: start at the node, go to a random neighbour again and again, and ask <strong>how likely you are to be back after 1, 2, 3, 4 or 5 steps</strong>. The bars give the answer for node 0.</Prose>
<ReturnLab />
<Prose>In a ring, every step has two choices, so each walk of three steps has probability 1/8. In a ring of six nodes, no such walk ends at the start. In a ring of three, two of the eight do, and the probability is 2/8 = 1/4.</Prose>
<Prose>That makes a useful test. In both graphs below, every node has exactly two neighbours. The numbers give the chance of being back after three steps.</Prose>
<TwoGraphsFigure />
<Prose>If all nodes start with the same features, plain message passing gives every node in both graphs the same result, because every neighbourhood looks alike. The return chance separates the graphs at once. A small model can use this number as well as a transformer can.</Prose>
<Prose>Build your own graph. Which nodes get the same five numbers?</Prose>
<WalkGraphLab />
<Prose>A node without edges, like node 3 here, needs a rule of its own.</Prose>
<AloneLab />
<Prose>Either the walker is lost and never counts as back, or it stays and is always back. Our programs use the first rule. Either works, as long as it is used everywhere.</Prose>
<Prose><strong>Counting walks is not the same as their probability.</strong> Look at the middle node of a path.</Prose>
<OutAndBackFigure />
<Prose>Two walks of two steps lead back to node 1, so the count is 2. Each has probability 1/2 · 1, so the total probability is 1. With <M>{"D"}</M> holding the numbers of neighbours on its diagonal, the two calculations for <M>{"k"}</M> steps are</Prose>
<Equation>{"\\text{count}=(A^k)_{ii},"}</Equation>
<Equation>{"\\text{probability}=\\big((D^{-1}A)^k\\big)_{ii}."}</Equation>
<H3>{"Laplacian modes"}</H3>
<Prose>A second family of measurements comes from patterns on the nodes. Take the <strong>Laplacian</strong> <M>{"L=D-A"}</M>. It replaces the number at each node by the sum of its differences from the neighbours. On a ring of four nodes, some patterns are only stretched. Amber bars are positive and blue bars are negative.</Prose>
<ModeLab />
<Prose>These are eigenvectors, and the stretching factors 0, 2, 2 and 4 are their eigenvalues. Small eigenvalues belong to patterns that change little along edges. The number of zeros equals the number of separate pieces of the graph. On a connected graph, the pattern for 0 is constant. Many programs use a normalized Laplacian, which is scaled by the numbers of neighbours. Its pattern for 0 is constant only if all nodes have equally many neighbours. The <a href={lesson('spectral-graph-theory?module=math-foundations')}>spectral graph theory lesson</a> explains why. The values of a few patterns at a node can then serve as its position in the graph.</Prose>
<Prose><strong>There is a catch.</strong> If <M>{"u"}</M> is an eigenvector, so is <M>{"-u"}</M>. And patterns 2 and 3 share the eigenvalue 2, so any mixture of them is just as valid. Two programs can return different features for the same graph. Mix the patterns yourself.</Prose>
<BasisLab />
<Prose>The features change with every angle. The pair table does not, as long as it uses both patterns. Its entry for nodes <M>{"i"}</M> and <M>{"j"}</M> is <M>{"u_iu_j+v_iv_j"}</M>. With both patterns as the columns of <M>{"U"}</M> and a turned version <M>{"UQ"}</M>,</Prose>
<Equation>{"(UQ)(UQ)^T=UQQ^TU^T=UU^T."}</Equation>
<Prose>Keep only one of the two patterns and the table changes too. Remove edge 0–1 and the eigenvalues become different, so a mixture is no longer an eigenvector. Making the first nonzero number of each pattern positive fixes the sign but not the mixing, and “first” depends on how the nodes are stored. <a href="https://arxiv.org/html/2202.13013v4">SignNet and BasisNet</a> are networks built to ignore both kinds of freedom. A full pair table can be large, so it is a way to see the idea and not always the cheapest feature.</Prose>

<H2>{"4. More global access has limits"}</H2>
<Prose>If a node can read the whole graph, has every problem gone? Start with three equal values. One read uses all nodes, the other only the neighbours. The boxes show the share of each value.</Prose>
<EqualLab />
<Prose>The shares differ, yet both reads return 7. An average of equal numbers is that number. The difference appears only once a value changes. So being able to read a node does not guarantee that its information survives.</Prose>
<Prose>It helps to ask four separate questions. Can the information arrive? Does the average preserve it? Can the model tell two different graphs apart? And does it predict well on data it has not seen? The word “transformer” settles only the first. Even the full list of eigenvalues is no fingerprint: two different graphs can share it.</Prose>
<FlowCheck prompt="Two nodes read the values 4, 1 and 4. One uses the weights 0.5, 0.3 and 0.2; the other uses 0.2, 0.3 and 0.5. Do they get the same answer? Which single change separates them?"><Prose>Yes, both get 3.1, because the first and last values are equal. Changing either of those two values separates the answers. Changing the middle one does not, since both give it 0.3.</Prose></FlowCheck>

<H2>{"5. State the symmetry contract before choosing a network"}</H2>
<Prose>A symmetry contract says how the output must change when the input is moved. In the first square below, go from the top left to the bottom right in two ways: rotate and then predict, or predict and then rotate.</Prose>
<SymmetryFigure />
<Prose>A predicted direction has to turn with the molecule, so both ways must meet at the same arrow. This is called <strong>equivariance</strong>. A predicted energy must be the same for both molecules. This is called <strong>invariance</strong>. Neither is better; the quantity decides. With <M>{"P_g"}</M> for the movement of the input and <M>{"Q_g"}</M> for the matching movement of the output, the contract reads</Prose>
<Equation>{"F(P_g\\,x)=Q_g\\,F(x)."}</Equation>
<Prose>Invariance is the case in which <M>{"Q_g"}</M> changes nothing. The <a href="https://geometricdeeplearning.com/book/algebraicpriors.html">geometric deep learning book</a> develops this view.</Prose>
<H3>{"Start with four sensors on a square"}</H3>
<Prose>Four sensors sit at the corners of a square plate that can be turned or flipped. A filter should not care how the plate lies. Compare “move first, then filter” with “filter first, then move”.</Prose>
<SensorLab />
<Prose>The first filter gives each corner the reading of the previous corner, going clockwise. It survives turns but not a mirror image, because mirroring reverses “previous”. The mean of both neighbours survives everything. Now press “Four equal readings” with the first filter. Both orders agree, though the filter is still wrong. One passing example proves little.</Prose>
<Prose>For a filter that is a matrix <M>{"W"}</M> there is a proof for all readings at once: check that <M>{"WP_g=Q_gW"}</M> for every movement. There is also a recipe that repairs a broken filter. Move the input, filter, move back, and average the results over all eight movements of the square.</Prose>
<AverageFigure />
<Prose>Each small table has one row per corner. The filled cell in a row shows where that corner takes its reading from. The four turns leave the filter as it was. The four mirrored moves reverse it. The average is the filter that takes half from each neighbour. Averaging over all movements always gives a filter that passes, because one more movement only changes the order of the sum. This covers the eight movements of a square, not every angle.</Prose>

<H2>{"6. Move from node permutations to physical rotations"}</H2>
<Prose>Renaming nodes moves whole rows. A rotation in space does something else: it mixes the x, y and z of one arrow. Different quantities also follow a movement differently. Try all four.</Prose>
<KindLab />
<Prose>A rotation is a matrix <M>{"R"}</M> that keeps all lengths and angles. In the table, <M>{"Q"}</M> may be a rotation or a mirror image, and <M>{"t"}</M> is a shift.</Prose>
<Table caption="How a quantity follows a movement of the whole system" headings={['Quantity', 'After the movement']} rows={[['Position', <M>{"Qx+t"}</M>], ['Displacement, velocity, force', <M>{"Qv"}</M>], ['Energy of an isolated system', 'unchanged'], ['Axial vector, such as a spin axis', <M>{"\\det(Q)\\,Qv"}</M>], ['Node order', 'rows move with the nodes']]} />
<Prose>The determinant <M>{"\\det(Q)"}</M> is 1 for a rotation and −1 for a mirror image. Rotations and shifts together are called SE(3). With mirror images they are called E(3). A list of three features is not automatically an arrow in space: a node’s age, colour and weight do not mix when the room turns.</Prose>
<Prose>One quantity needs extra care. The <strong>dipole</strong> adds up each charge times its position. Shift both charges.</Prose>
<DipoleLab />
<Prose>With charges 1 and −1 the shift cancels. With any other total charge the dipole depends on where the origin is. Check that the physical setting has the symmetry you build in.</Prose>
<H3>{"Scalar channels and vector channels need different nonlinearities"}</H3>
<Prose>ReLU works well on ordinary features. <strong>What does it do to an arrow?</strong> Compare turning before and after the nonlinearity.</Prose>
<GateLab />
<Prose>ReLU cuts off the negative coordinates, and which coordinates are negative depends on how the arrow lies. For (1, −2) and a quarter turn, the two orders give (2, 1) and (0, 1). Scaling the whole arrow by a number that depends only on its length works for every angle, because a rotation keeps the length. Here the arrow is multiplied by <M>{"1/(1+\\lVert v\\rVert)"}</M>.</Prose>
<Prose>Images add one more limit. Pixels sit on a fixed grid.</Prose>
<PixelFigure />
<Prose>A quarter turn puts every pixel exactly on another. After 17° the pixels land in between, so their colours have to be estimated. Exact symmetry for points does not carry over to images at every angle.</Prose>

<H2>{"7. Build an equivariant coordinate update"}</H2>
<Prose>We can now build a graph layer that moves points in space. The trick is to let the network see only numbers that ignore rotation, and to use its answer to scale an arrow. Follow one message from top to bottom.</Prose>
<MessageFigure />
<Prose>The network receives the features of both nodes, their squared distance and a feature of the edge. None of these changes when the room turns. It returns one number, which stretches or shrinks the arrow between the nodes. The x, y and z of the arrow never enter the network separately. The network in this drawing is still untrained.</Prose>
<Prose>For working by hand, replace the network by a fixed rule: the number is <M>{"1/(1+d^2)"}</M> for distance <M>{"d"}</M>. Each point is pushed away from the other two. Move a point.</Prose>
<PushLab />
<Prose>For point 0, the arrows from the two other points are (−1, 0) and (0, −2), and their numbers are 1/2 and 1/5. The pushes (−0.5, 0) and (0, −0.4) add up to (−0.5, −0.4). With <M>{"c=0.1"}</M> the point moves to (−0.05, −0.04). All points move at the same time, based on the old positions:</Prose>
<Equation>{"x'_i=x_i+c\\sum_{j\\ne i}\\frac{x_i-x_j}{1+\\lVert x_i-x_j\\rVert^2}."}</Equation>
<H3>{"The proof is a sequence of simple checks"}</H3>
<Prose>Does the rule keep its contract? Here the triangle is turned and shifted, either before the update or after it. Try the two other rules as well.</Prose>
<RuleLab />
<Prose>With whole arrows, the two results always lie on top of each other. The reason takes four steps:</Prose>
<ol start={1}><li>A shift cancels in <M>{"x_i-x_j"}</M>.</li><li>A rotation or mirror image keeps the length, so the network sees the same numbers and returns the same answer.</li><li>Every arrow turns with the points, so the sum turns too.</li><li>Adding the moved starting point gives the moved result.</li></ol>
<Prose>The other rules break this chain. One cuts off negative coordinates, so its arrows do not turn with the points. The other listens only to points further right, and “right” changes when the room turns.</Prose>
<Prose>Two more choices can break it. If a point listens only to some neighbours, the rule that picks them must ignore rotation too. “Everyone within a radius of 2” does. And do not normalize x, y and z separately: that stretches the directions by different amounts, so the result no longer turns with the points.</Prose>
<Prose>Following rotations does not make a rule well behaved. Apply the update 14 times.</Prose>
<RepeatLab />
<Prose>At −0.5 the points collapse into one place. At −2 they keep jumping past each other, and with positive <M>{"c"}</M> they drift apart. Every one of these runs follows rotations perfectly. Stability is a separate question, and so is accuracy.</Prose>
<H3>{"Implement the learned scalar-message layer"}</H3>
<Prose>In the trainable version, three small networks replace the fixed rule. They compute the message <M>{"m_{ij}"}</M>, its one number <M>{"s_{ij}"}</M> and the new features <M>{"h'_i"}</M>:</Prose>
<Equation>{"m_{ij}=\\phi_e\\big(h_i,h_j,\\lVert x_i-x_j\\rVert^2,a_{ij}\\big),"}</Equation>
<Equation>{"s_{ij}=\\phi_x(m_{ij}),"}</Equation>
<Equation>{"x'_i=x_i+c\\sum_j(x_i-x_j)\\,s_{ij},"}</Equation>
<Equation>{"h'_i=\\phi_h\\Big(h_i,\\sum_jm_{ij}\\Big)."}</Equation>
<Prose>This is the design of the <a href="https://proceedings.mlr.press/v139/satorras21a/satorras21a.pdf">EGNN paper</a>, which sets <M>{"c=1/(N-1)"}</M> for <M>{"N"}</M> points. Our program also adds the old features to the new ones. It computes each edge once, then checks the result against a slower version that looks at all pairs. The line “hand rule” differs from the numbers above, because the program’s third point is (0, 1, 0.5) and not (0, 2, 0). The function <code>frame_mix</code> belongs to section 10.</Prose>
<Program file="geometric_layer_bridge.py" />
<Output file="layer-output.txt">{`input shapes: (3, 2) (3, 3) (2, 6)
hand rule, new points: [[-0.05, -0.0444, -0.0222], [1.0808, -0.0308, -0.0154], [-0.0308, 1.0752, 0.5376]]
layer, new features: [[0.7734, 0.3641], [-0.737, 0.7593], [-0.0369, -0.4512]]
layer, new points: [[-0.0461, -0.0445, -0.0223], [1.0872, -0.0448, -0.0224], [-0.0476, 1.092, 0.546]]
pair-grid version: same output, gradients and training step
rotation and mirror image: the output follows
point A: [2.0, 1.0, 0.0]
point B: [1.0, 2.0, 0.0]
squared distance: 2.0
mixture: [1.25, 1.75, 0.0]
mixture seen from frame A: [1.75, 0.75, 0.0]`}</Output>
<Prose>Many of the small calculations in this lesson are collected in one more program. It needs only NumPy.</Prose>
<Program file="geometry-calculations.py" />

<H2>{"8. Run a complete experiment with real graph data"}</H2>
<Prose>A symmetric model can still predict badly, so the next step is real data. In the 1970s a karate club split in two after a conflict between its instructor, Mr. Hi, and an officer. Each circle is a member, and each line joins two members who met outside the club.</Prose>
<NetworkFigure />
<Prose>There are 34 members and 78 ties. The task is to predict which side each member joined. The models see the sides of ten members (thick rings). Six more serve for validation and 18 for the test. As in the <a href={lesson('message-passing-graph-convolutions-gcn-gat-graphsage?module=deep-learning-fundamentals')}>previous lesson</a>, all ties are known during training. Each member has three features: the constant 1, the number of ties divided by 33, and how often two of their contacts also know each other (clustering). <a href={files + 'data-provenance.md'}>About the data</a> explains the source.</Prose>
<Prose>We compare four small models:</Prose>
<ol start={1}><li><strong>GCN:</strong> two layers of local messages.</li><li><strong>No graph:</strong> a transformer that reads the features but no ties.</li><li><strong>Distances:</strong> the same transformer with a learned bias for every distance.</li><li><strong>Walks:</strong> the transformer with four return probabilities as extra features.</li></ol>
<Prose>The name “no graph” needs a warning. Like the other three, this model still gets the number of ties and the clustering, and both are computed from the graph. A fair test without the graph, as described in section 1, would remove them.</Prose>
<Prose>This is the shape of the second and third model. Widths are drawn to scale, with one row per member. The fourth starts with seven features.</Prose>
<PipelineFigure />
<Prose>Each block is the one from section 2, with two attention heads of width 8 and a feed-forward network of width 32. The GCN is much smaller: 98 learned numbers, against about 4,600. This is an experiment to learn from, not a fair contest between designs. Every model is trained for 300 steps with three different random starts (seeds).</Prose>
<H3>{"Complete offline program"}</H3>
<Prose>Save the program next to <a href={files + 'karate-club.json'}>karate-club.json</a>. It needs NumPy and PyTorch, and it downloads nothing. The results below come from a run with PyTorch 2.14.0. A second run with PyTorch 2.6.0 gave identical numbers.</Prose>
<Program file="graph-transformer-study.py" />
<H3>{"Read the result"}</H3>
<Prose>Did the extra information help? The line “guess” marks always naming the same side. The line “ties” marks the simple method from the previous lesson, which passes known sides along the ties.</Prose>
<ResultsFigure />
<RunsTable />
<Prose>No. The transformers fit all ten training labels, yet they get 9 or 10 of 18 test members right, about as many as a guess. The simple method gets 16. More learned numbers, more reach and more features did not help with ten labels.</Prose>
<Prose>Fitting was not the problem. The training loss shows it.</Prose>
<LossLab />
<Prose>The lines only join five measured values. Both axes are logarithmic. The transformers end far below the GCN, which learned less but tests just as well.</Prose>
<Prose>Look at one test member. <strong>Do the twelve runs agree?</strong></Prose>
<MemberLab />
<Prose>Almost all transformer runs are completely sure that member 2 joined the officer, and they are wrong. For member 8, different random starts even give opposite answers. A probability close to 0 or 1 is no sign of a correct prediction here.</Prose>
<Prose><strong>Now look inside.</strong> The next labs use the models trained with seed 11. Start with the transformer that knows distances. A thicker line means that the member listens more.</Prose>
<AttentionLab />
<Prose>In this head, member 19 gives most weight to members 33 and 0, the officer and Mr. Hi. Most other weights are almost equal, so a single line rarely explains a prediction.</Prose>
<Prose>What did the model learn about distance? These are its biases. A positive bias makes a pair more likely to listen to each other.</Prose>
<LearnedBiasFigure />
<Prose>The two heads disagree: head 0 avoids members two steps away, and head 1 prefers them. Neither simply favours the nearest. Both blocks share these numbers.</Prose>
<Prose>One weight can be taken apart completely. Here are the eight products behind it in the second block.</Prose>
<ScoreLab />
<Prose>This is the calculation of section 2 with trained numbers. All weights together form a table with 34 rows and 34 columns.</Prose>
<MapLab />
<Prose><strong>How sensitive is the model?</strong> Change one feature of one member. Each dot is a member, coloured by the side they really joined. A line shows how far a prediction moved.</Prose>
<FeatureLab />
<Prose>Then remove a tie instead.</Prose>
<TieLab />
<Prose>Removing tie 0–1 hardly moves the model with distances, but removing 1–2 turns a prediction around. The model without a graph does not react at all while the features are kept. Recompute the features and it reacts too, because the number of ties is one of them. Having access to the graph does not mean that every edge matters.</Prose>
<H3>{"Build the local/global composition, then use GPSConv"}</H3>
<Prose>The GPS block from section 2 combines local messages with attention. <strong>What exactly does it add up?</strong> Follow one number.</Prose>
<SumLab />
<Prose>Each branch has its own skip path, so the sum contains the input twice:</Prose>
<Equation>{"h=\\big(x+\\mathrm{GCN}(x)\\big)+\\big(x+\\mathrm{Att}(x)\\big),"}</Equation>
<Equation>{"y=h+\\mathrm{MLP}(h)."}</Equation>
<Prose>Writing <code>x + local + attention</code> would be a different function. The <a href="https://pytorch-geometric.readthedocs.io/en/2.8.0/_modules/torch_geometric/nn/conv/gps_conv.html">source of PyG’s GPSConv</a> shows this sum.</Prose>
<Prose>Graphs are usually processed in batches. Three graphs, with nodes 0–2, 3–4 and 5, are stored as one long table. Edges stay inside their graph, but attention reads everything unless it is told where each graph ends. Change node 3 and see who reacts.</Prose>
<PackLab />
<Prose>With graph numbers, the change stays inside the second graph. Without them, even the lone node 5 reacts, though it has no edges. Nothing crashes, so this mistake is easy to miss.</Prose>
<Prose>The program builds the block by hand and compares it with <code>GPSConv</code>. It reuses the message-passing layer of the <a href={lesson('message-passing-graph-convolutions-gcn-gat-graphsage?module=deep-learning-fundamentals#6-a-complete-experiment-on-an-observed-network')}>previous lesson</a> and the attention of the <a href={lesson('self-attention-multi-head-attention?module=deep-learning-fundamentals#5-implement-the-operation-you-just-traced')}>self-attention lesson</a>. Keep both files in one folder. They were run with PyTorch 2.14.0 and PyG 2.8.0.post1 on a CPU. Outputs, gradients and one training step matched.</Prose>
<Program file="gps_library_bridge.py" />
<Program file="graph_library_bridge.py" />
<Prose>The program switches normalization off. Batch normalization, the default, shares averages between the graphs of a training batch, so a graph then gives slightly different results alone and in a batch. Layer normalization on each node avoids this.</Prose>
<Prose>You can also download the numbers used in this section: <a href={files + 'calculated-inputs.json'}>all measurements of the twelve runs</a>, the <a href={files + 'geometry-results.json'}>results of the small calculations</a> and the <a href={files + 'NETWORKX-LICENSE.txt'}>NetworkX licence</a>.</Prose>

<H2>{"9. Deeper: choose outputs that match geometry and physics"}</H2>
<H3>{"Chirality and reflection"}</H3>
<Prose>Your left and right hands have the same inner distances, but they are not the same shape. <strong>Can a model that sees only distances tell them apart?</strong> Mirror these four points.</Prose>
<HandLab />
<Prose>The six distances never change under the mirror, so no model built on them can tell the two shapes apart. The signed number χ can. It is the determinant of the three edges that start at point 0:</Prose>
<Equation>{"\\chi=\\det[\\,x_1-x_0,\\;x_2-x_0,\\;x_3-x_0\\,]."}</Equation>
<Prose>Its size is six times the volume. A rotation keeps its sign and a mirror image flips it. Swapping two points flips it as well, so the order of the points must mean something, for example four different atoms. Some drugs work only in one of the two forms. For such a target, do not build in mirror symmetry.</Prose>
<H3>{"An energy-derived force adds another contract"}</H3>
<Prose>A model can predict forces directly, or predict an energy and take the forces from it. Here springs join three points. Their energy is half the sum of the squared distances, times the spring strength. Move a point.</Prose>
<SpringLab />
<Prose>At the start the squared distances are 1, 4 and 5, so the energy is 5. The force on a point is the direction in which the energy falls fastest:</Prose>
<Equation>{"F_i=-\\nabla_{x_i}E."}</Equation>
<Prose>Forces found this way turn with the points, because the energy does not change under rotation. They add up to 0, because the energy does not change under a shift. Their turning effects (torques) cancel too, because it does not change under a rotation. The unit of a force is energy divided by length. Forces predicted directly may turn correctly and still not belong to any energy. A simulation with them can then gain or lose energy. Energy-based forces avoid that, though a simulation with large time steps still drifts.</Prose>
<Prose><strong>How do you check a force?</strong> Move the point a little to both sides and compare the energies.</Prose>
<SlopeLab />
<Prose>The slope of the amber line is an estimate of the gradient, and the force is its negative. For this energy the estimate is exact, whatever the distance <M>{"h"}</M>. For other energies a small <M>{"h"}</M> is better, but if it is too small, rounding errors take over. The program compares the formula, this estimate and PyTorch’s own gradient.</Prose>
<Program file="energy_force_bridge.py" />
<Output file="force-output.txt">{`energy: 5.0
force: [[1.0, 2.0, -0.0], [-2.0, 2.0, -0.0], [1.0, -4.0, -0.0]]
net force: [0.0, 0.0, 0.0]
central difference agrees to 1e-8: True
force loss and spring gradient: 15.0 30.0
force with spring strength 0.4: [[0.4, 0.8, -0.0], [-0.8, 0.8, -0.0], [0.4, -1.6, -0.0]]`}</Output>
<H3>{"Beyond scalar and vector states"}</H3>
<Prose>Some properties are tables, such as how a material stretches in each direction. Multiply every coordinate of one arrow with every coordinate of another and you get such a table. It splits into three parts.</Prose>
<TensorLab />
<Prose>Each part keeps to itself when you move both arrows. The <strong>size</strong> part is the average of the diagonal, one number that never changes under rotation. The <strong>twist</strong> part changes sign across the diagonal and behaves like an axial vector, with three numbers. The <strong>stretch</strong> part is symmetric and its diagonal adds up to 0, which leaves five numbers. Together these are the nine entries: 9 = 1 + 3 + 5. In general, a feature of degree ℓ has 2ℓ + 1 numbers.</Prose>
<Prose>Attention can return such quantities too. The weights must ignore rotation, and the values may be arrows. Turn the query.</Prose>
<TypedLab />
<Prose>Node A has the key (1, 0) and node B the key (0, 1). The match of a query and a key is their dot product, which depends only on lengths and the angle between them. If query, keys and values all turn together, the weights stay the same and the result turns along.</Prose>
<Prose>The direction to a neighbour can carry information as well. A learned curve turns the distance into a length.</Prose>
<FilterLab />
<Prose>This example uses <M>{"\\sigma(0.5\\,r^2-1)"}</M> for the length, with σ the sigmoid and <M>{"r"}</M> the distance. <a href="https://arxiv.org/abs/2006.10503">SE(3)-Transformers</a> combine both ideas with features of higher degree. They describe the direction to a neighbour with <strong>spherical harmonics</strong>: fixed functions of the direction that give 2ℓ + 1 numbers for degree ℓ and turn like a feature of that degree. The <a href="https://docs.e3nn.org/en/stable/api/o3/o3_irreps.html">e3nn library</a> keeps track of degrees and mirror behaviour. Its own order of the nine numbers differs from a plain table, so the program first computes how to translate between them.</Prose>
<Program file="typed_geometric_bridge.py" />
<Output file="e3nn-output.txt">{"e3nn: 0.6.0 output: 1x0e+1x1e+1x2e weights: 0\nouter product: [[0.0, 1.0, 3.0], [0.0, 2.0, 6.0], [0.0, 0.0, 0.0]]\nscalar/antisymmetric/ST: [[[0.6666666666666666, 0.0, 0.0], [0.0, 0.6666666666666666, 0.0], [0.0, 0.0, 0.6666666666666666]], [[0.0, 0.5, 1.5], [-0.5, 0.0, 3.0], [-1.5, -3.0, 0.0]], [[-0.6666666666666666, 0.5, 1.5], [0.5, 1.3333333333333335, 3.0], [1.5, 3.0, -0.6666666666666666]]]\nsymmetric coordinates: 6 ST coordinates: 5\nconversion matrix: [[0.5773502691896258, 0.0, 0.0, 0.0, 0.5773502691896257, 0.0, 0.0, 0.0, 0.5773502691896258], [0.0, 0.0, 0.0, 0.0, 0.0, 0.7071067811865476, 0.0, -0.7071067811865476, 0.0], [-0.0, -0.0, -0.7071067811865476, -0.0, -0.0, -0.0, 0.7071067811865476, -0.0, -0.0], [-0.0, 0.7071067811865476, -0.0, -0.7071067811865476, -0.0, -0.0, -0.0, -0.0, -0.0], [0.0, 0.0, 0.7071067811865476, 0.0, 0.0, 0.0, 0.7071067811865476, 0.0, 0.0], [0.0, 0.7071067811865475, 0.0, 0.7071067811865475, 0.0, 0.0, 0.0, 0.0, 0.0], [-0.4082482904638631, -0.0, -0.0, -0.0, 0.8164965809277259, -0.0, -0.0, -0.0, -0.4082482904638631], [0.0, 0.0, 0.0, 0.0, 0.0, 0.7071067811865475, 0.0, 0.7071067811865475, 0.0], [-0.7071067811865476, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.7071067811865476]]\nboth input gradients: [[0.19999999999999996, 0.19999999999999996, -1.4], [0.9999999999999999, 0.9000000000000002, -0.10000000000000009]]\nreconstruction and proper/reflected actions: matched\ntyped attention weights/vector/tensor: [0.7310585786300049, 0.2689414213699951] [0.7310585786300049, 0.5378828427399902, 0.0] [[0.7310585786300049, 0.0, 0.0], [0.0, -0.4621171572600098, 0.0], [0.0, 0.0, -0.2689414213699951]]"}</Output>
<Prose>This output comes from e3nn 0.6.0 with PyTorch 2.14.0 on a CPU. “ST” stands for symmetric and traceless, the stretch part.</Prose>
<Prose>In the first line, <code>1x0e+1x1e+1x2e</code> means one part each of degree 0, 1 and 2: the size, the twist and the stretch. The letter <code>e</code> (even) says that a part stays the same when every coordinate changes its sign. The line “symmetric coordinates: 6” counts the numbers in a symmetric table. It has a size and a stretch but no twist, so 6 = 1 + 5.</Prose>

<H2>{"10. Applications and engineering decisions"}</H2>
<Prose><strong>Proteins.</strong> A protein is a chain of residues, and each residue can carry its own small coordinate frame. Two residues below each know a point in their own frame. The points are mixed in the room, and frame A looks at the result. Turn and shift everything.</Prose>
<FrameLab />
<Prose>The positions in the room change, but frame A always sees the mixture in the same place, because its frame moved along. The structure module of AlphaFold 2 uses this principle in its <strong>invariant point attention</strong>, as the <a href="https://geometricdeeplearning.com/book/geometricgraphs.html">chapter on geometric graphs</a> explains. There, each residue places points in the room, and the attention weights depend partly on the distances between them. These distances stay the same when the protein moves. In the lab you set the mixture by hand; it is not learned. The function <code>frame_mix</code> in section 7 does this calculation.</Prose>
<Prose><strong>Robots.</strong> Is a turned scene always the same problem?</Prose>
<GravityLab />
<Prose>Not if gravity stays where it is. A horizontal arm feels no pull along its length, and a hanging arm does. Either give gravity to the model as an input that turns with the scene, or do not demand that symmetry. Walls and fixed cameras raise the same question.</Prose>
<Prose><strong>Measurement errors</strong> can be arrows or tables too. This ellipse shows how uncertain a measured position is in each direction.</Prose>
<SpreadLab />
<Prose>The four numbers in the table change with the angle, while the shape of the ellipse does not. Such a table <M>{"\\Sigma"}</M> becomes <M>{"Q\\Sigma Q^T"}</M>. In three dimensions it has nine entries, but only six can differ, because it is symmetric.</Prose>
<Prose><strong>Molecular properties.</strong> Test on molecules, or whole families of molecules, that the model has not seen. Near-identical shapes of one molecule in both training and test data make a model look better than it is. Also ask whether 3D coordinates will exist when you use the model. Computing them can cost more than the prediction.</Prose>
<H3>{"Count the resource, not a universal node cutoff"}</H3>
<Prose>Attention compares all pairs of nodes. <strong>How large does one table of scores get?</strong></Prose>
<BudgetLab />
<Prose>Ten times as many nodes need 100 times the memory. With 8 heads and 4 bytes per score, 1,000 nodes take 32 MB and 10,000 nodes take 3.2 GB. Training keeps further tables as well. Methods that compute the table piece by piece save memory, but not the work.</Prose>
<Prose>Even then, the table of distance biases still has an entry for every pair, and the shortest paths must be found for all pairs first. Sparse attention skips pairs, and approximate attention estimates the result. Both compute a different function, so test them as new models.</Prose>
<Prose>Batches add a hidden cost. Graphs of different sizes are filled up to the largest one.</Prose>
<PaddingFigure />
<Prose>Three graphs with 3, 2 and 1 nodes have 9 + 4 + 1 = 14 real pairs, but the padded tables have 27 places. Putting graphs of similar size in one batch avoids most of this.</Prose>
<FlowCheck prompt="A batch holds 63 graphs with 10 nodes and one graph with 1,000 nodes. How many pairs are real, and how many places do the padded tables have?"><Prose>Real pairs: 63 · 100 + 1,000,000 = 1,006,300. Places: 64 · 1,000,000 = 64,000,000. Padding makes the tables about 64 times as large as they need to be.</Prose></FlowCheck>
<Prose>Geometric layers that use only edges are cheaper in large graphs. Their cost grows with the number of edges and the size of their networks. There is no fixed number of nodes at which one design becomes better. The <a href="https://pytorch-geometric.readthedocs.io/en/latest/generated/torch_geometric.nn.conv.GPSConv.html">GPSConv documentation</a> lists the available kinds of attention, some of which avoid the full table.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"11. Practice with new inputs"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. A distant depot — core"}</H3>
<Prose>A delivery hub reads three depots but not itself. They are 1, 2 and 2 steps away, and each extra step halves the weight. Their values are 6, 10 and −2. What does the hub get when it reads all three? What does it get when it may read only the depot one step away?</Prose>
<details><summary>Hint</summary><Prose>Start with the shares 1/2, 1/4 and 1/4. Do they already add up to 1?</Prose></details>
<details><summary>Solution</summary><Prose>They do. Reading all three gives 3 + 2.5 − 0.5 = 5. With only the first depot left, its weight becomes 1, and the hub gets 6.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Back in the same room — core"}</H3>
<Prose>A corridor connects nine rooms. Rooms have no doors to each other. You leave one room and take two random steps. How many two-step walks lead back to it, and how likely is that?</Prose>
<details><summary>Hint</summary><Prose>The corridor is a node as well. How many ways lead on from it?</Prose></details>
<details><summary>Solution</summary><Prose>One walk leads back: room, corridor, room. Its probability is 1 · 1/9 = 1/9. The count ignores the eight other doors, and the probability does not.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. A row that can be turned around — core"}</H3>
<Prose>Three sensors stand in a row that may be mounted backwards. A filter gives each sensor the reading of the next one, and the last sensor gets 0. Test it on the readings (5, 1, 4). Then find readings, not all 0, that would have hidden the fault.</Prose>
<details><summary>Hint</summary><Prose>Reverse and then filter. Filter and then reverse. For the second part, write both results with letters.</Prose></details>
<details><summary>Solution</summary><Prose>Reverse first: (4, 1, 5) becomes (1, 5, 0). Filter first: (1, 4, 0) becomes (0, 4, 1). The results differ. For (a, b, c) they are (b, a, 0) and (0, c, b). They agree when b = 0 and a = c, for example for (7, 0, 7).</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. A drone in a turned hall — core"}</H3>
<Prose>A drone’s map is turned by half a turn around the vertical axis and then raised by 5. Before that, the model predicted the landing point (2, −1, 3), the wind (2, −1, 3) and a battery level of 80%. What should it predict now?</Prose>
<details><summary>Hint</summary><Prose>Half a turn changes the sign of x and y. Which of the three quantities can be raised?</Prose></details>
<details><summary>Solution</summary><Prose>The landing point becomes (−2, 1, 8). The wind becomes (−2, 1, 3), because a velocity is not shifted. The battery level stays at 80%.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Two bus networks — core"}</H3>
<Prose>A team predicts which bus stops will be crowded. With distances, its transformer gets 41 of 60 test stops right. Without them it gets 43. Repeating either model with new random starts gives anything from 38 to 45. A rule that copies the nearest labelled stop gets 52. Should the team drop the distances?</Prose>
<details><summary>Hint</summary><Prose>Compare the difference between the two models with the difference between two runs of one model.</Prose></details>
<details><summary>Solution</summary><Prose>These results cannot decide that. A difference of 2 is smaller than the spread between runs, which is 7. The useful finding is the third number: both models lose clearly to a simple rule. Find out why, using the validation stops, and measure a new version on test stops that have not guided any choice.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Everyone knows everyone — deeper"}</H3>
<Prose>In a team of five, everyone is connected to everyone. The Laplacian has the eigenvalue 0 once and the eigenvalue 5 four times. Two programs return completely different eigenvectors for 5. Find the 5 × 5 pair table on which they must still agree.</Prose>
<details><summary>Hint</summary><Prose>The pair table of all five eigenvectors together has 1 on the diagonal and 0 elsewhere. The eigenvector for 0 is constant.</Prose></details>
<details><summary>Solution</summary><Prose>Any turned set of four eigenvectors is valid, and all of them give the same pair table. The constant eigenvector has the entries 1/√5, so its pair table holds 1/5 everywhere. Subtract it from the full table: the diagonal becomes 4/5 and every other entry −1/5.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. A spring with a resting length — deeper"}</H3>
<Prose>A spring of strength 3 rests at length 2. At length <M>{"d"}</M> its energy is <M>{"E=\\tfrac32(d-2)^2"}</M>. It joins the points (0, 0, 0) and (5, 0, 0). Find the energy and both forces. A second model predicts the forces (9, 0, 0) and (−8, 0, 0) directly. Can these two forces come from an energy that ignores shifts?</Prose>
<details><summary>Hint</summary><Prose>The spring is stretched by 3. Which way does it pull each end?</Prose></details>
<details><summary>Solution</summary><Prose>E = 1.5 · 9 = 13.5. The pull is 3 · 3 = 9, so the forces are (9, 0, 0) and (−9, 0, 0). The second model’s forces cannot come from such an energy. They add up to (1, 0, 0), not to 0, so the pair would speed up on its own.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. A test that always passes — deeper"}</H3>
<Prose>A model predicts a movement arrow for every atom. A colleague tests it on a perfectly round molecule at rest, where all correct arrows are zero, and turns the molecule by 0° and by 360°. All tests pass. What is wrong with them? Propose three better ones.</Prose>
<details><summary>Hint</summary><Prose>Which faulty models would pass as well?</Prose></details>
<details><summary>Solution</summary><Prose>A model that always answers zero passes, and so does one that ignores rotation, because the molecule was never really turned. Better tests: turn a lopsided molecule by an odd angle and check that the arrows turn too. Shift it, and check that they stay the same. Store the atoms in another order, and check that each arrow follows its atom. To see that the test can fail, run it on a model that applies ReLU to the coordinates. Accuracy needs its own test on new molecules.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"9. Split a measured table — deeper"}</H3>
<Prose>A sensor measures the table with the rows (4, 1, 0), (3, −2, 5) and (0, 1, 1). Split it into size, twist and stretch. A cheaper sensor reports only the average of the table and its mirror image across the diagonal. What gets lost?</Prose>
<details><summary>Hint</summary><Prose>Begin with the diagonal. Then take half the difference between each entry and its mirror partner.</Prose></details>
<details><summary>Solution</summary><Prose>The diagonal adds up to 3, so the size part has 1 on the diagonal. The twist part has the rows (0, −1, 0), (1, 0, 2) and (0, −2, 0). The stretch part has the rows (3, 2, 0), (2, −3, 3) and (0, 3, 0). The cheaper sensor loses the twist part, which is three numbers.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"10. Two cameras, one marker — deeper"}</H3>
<Prose>Camera A stands at (1, 3), turned by 180°. It sees a marker at (2, 1) in its own frame. Where is the marker in the room? Camera B stands at (1, 0), turned by 90° anticlockwise. Where does it see the marker? Then cameras and marker are moved together to another hall. What do the cameras see now?</Prose>
<details><summary>Hint</summary><Prose>From camera to room: turn, then add the camera’s position. From room to camera: subtract, then turn back.</Prose></details>
<details><summary>Solution</summary><Prose>Turning (2, 1) by 180° gives (−2, −1). Adding (1, 3) gives (−1, 2) in the room. From camera B the difference is (−2, 2), and turning it back by 90° gives (2, 2). After the move both cameras see the same as before: (2, 1) and (2, 2). If the marker had been left behind, their views would change.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"11. A forgotten list — deeper"}</H3>
<Prose>A batch holds three molecules with 5, 3 and 3 atoms. Per attention head, how many pairs may be read, how many places do the padded tables have, and how many pairs are read if someone forgets the list of graph numbers? One atom of the second molecule changes. How many outputs can react with and without the list?</Prose>
<details><summary>Hint</summary><Prose>Without the list, the batch looks like one graph with 11 nodes.</Prose></details>
<details><summary>Solution</summary><Prose>Allowed pairs: 25 + 9 + 9 = 43. Padded places: 3 · 25 = 75. Without the list: 11 · 11 = 121 pairs. With the list, only the 3 atoms of the second molecule can react. Without it, all 11 can.</Prose></details></div></section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="https://geometricdeeplearning.com/book/">Geometric Deep Learning book and free draft chapters</a>: chapters 3, 5 and 8 cover symmetry, graphs and graphs in space.</li><li><a href="https://geometricdeeplearning.com/lectures/">The authors’ lectures and exercises</a>: Geometric Priors I and II and Graphs & Sets I and II explain the same ideas with pictures.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/pdf/2106.05234">Graphormer</a>, §3: the three ways in which structure enters attention.</li><li><a href="https://arxiv.org/pdf/2205.12454">GPS</a>, §3 and Figure 1: the local and global branches.</li><li><a href="https://arxiv.org/html/2202.13013v4">SignNet and BasisNet</a>, §2: the freedom in signs and in mixed patterns.</li><li><a href="https://proceedings.mlr.press/v139/satorras21a/satorras21a.pdf">EGNN</a>, §3 and Appendix A: the point update and its proof.</li><li><a href="https://arxiv.org/abs/2006.10503">SE(3)-Transformers</a>: attention with arrows and tables as features.</li><li><a href="https://www.nature.com/articles/s41586-021-03819-2">AlphaFold 2</a>: frames for protein structure.</li><li>e3nn documentation: <a href="https://docs.e3nn.org/en/stable/api/o3/o3_tp.html">tensor products</a> and <a href="https://docs.e3nn.org/en/stable/api/io/cartesian_tensor.html">Cartesian tensors</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>You can now trace what a node reads from a whole graph and add structure to its scores. You can tell a real change of a graph from a change of names, and say how a predicted point, arrow or energy must follow a movement. You have also seen that a model can have all of this and still predict no better than a guess.</Prose>
<Prose>Next in this module is <a href={lesson('boltzmann-machines-restricted-boltzmann-machines-rbm?module=deep-learning-fundamentals')}>Boltzmann Machines & Restricted Boltzmann Machines (RBM)</a>. There, an energy decides how probable each configuration is.</Prose></section>
</div> };
