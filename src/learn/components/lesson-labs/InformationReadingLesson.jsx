// Mutual Information & Information Bottleneck, revision 5 reading flow.
import {Prose,H2,H3} from '../content';
import {Math as InlineMath,MathBlock} from '../content/Math.jsx';
import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import Drawing from './InformationReadingDrawings.jsx';
import {InformationProvider} from './InformationReadingState.jsx';
import './information-reading.css';

function Payload({file,output}){return <section data-payload={file}><RemoteCodeBlock source={'/learn-assets/mutual-information/'+file} filename={file} language={output?'output':'python'}/></section>;}
function Equation({children}){return <div className="neural-equation" role="region" tabIndex={0} aria-label="Mathematical expression; scroll horizontally when needed"><MathBlock>{children}</MathBlock></div>;}
const entropyLesson='/learn/path/full-curriculum/entropy-cross-entropy-kl-divergence';

export default function InformationReadingLesson(){return <InformationProvider><div className="lesson-pilot lesson-flow information-reading">
<Prose opening="summary">{"Two sensors can produce equally long streams while answering very different questions. One may reveal a fault; another may mostly record an irrelevant lighting change. This lesson measures how much an observation tells us about a variable we care about, then designs representations that keep the useful part and discard the rest."}</Prose>

<Prose opening="prerequisites">{"Joint and conditional probability, weighted averages and logarithms, and conditional entropy with its chain rule from Entropy, Cross-Entropy & KL Divergence, section 6. Section 6 here uses a derivative under a normalization constraint; section 7 reuses the Gaussian pathwise derivative from Variational Inference."}</Prose>

<Prose opening="route">{"First pass: sections 1–5, with the labs in sections 1, 3 and 4 and practice 1–8. They build mutual information, its three equivalent forms, conditional information, data processing and the bottleneck objective. Return for sections 6–9: computing a bottleneck, variational training bounds, continuous variables and estimating information from samples. Blocks marked Deeper can wait."}</Prose>

<Prose opening="exploration">{"Every lab opens on the worked example in the text. Its readout states the live numbers; Reset returns to that example."}</Prose>

<H2>{"1. Measure the value of an observation"}</H2>

<Prose>{"Entropy section 6 measured how uncertain a label Y remains once a context X is known: H(Y|X), each row's remaining entropy weighted by how often that row occurs. The next question is how much knowing X helped. Take a binary observation X that agrees with a fair label Y 80% of the time, noisier than Entropy's 90% context. The drawing shows the complete declared probability law, not four collected samples."}</Prose>

<Drawing id="M01"/>

<Prose>{"Read the square as one unit of probability. The top row is X0 and the bottom row X1; each has height .5 because both observations are equally likely. Inside a row, the cut shows how Y is distributed when that row occurs: X0 is split .8 to Y0 (amber) and .2 to Y1 (blue), X1 the other way round. Each cell's area is a joint probability: .5 × .8 = .4 for (X0, Y0), .5 × .2 = .1 for (X0, Y1), and .1 and .4 in the bottom row. Adding the amber areas gives P(Y0) = .4 + .1 = .5, so before X is seen the label is a fair bit with H(Y) = 1 bit."}</Prose>

<Prose>{"Observing X keeps one row. To read that row as a probability law, stretch it to total width one by dividing its cells by the row's probability."}</Prose>

<Drawing id="M02"/>

<Prose>{"The kept X0 row has masses .4 and .1 with total .5; dividing gives P(Y0 | X0) = .8 and P(Y1 | X0) = .2. The vertical bar reads “given”: the selected row has become the whole population. Its remaining uncertainty is the binary entropy H₂(.2) = .721928 bits, where H₂(p) = −p log₂ p − (1 − p) log₂(1 − p) as in Entropy section 2. The X1 row gives the same value. A row with zero probability has no conditional law, so the drawings leave such a row as an empty dotted line rather than inventing one."}</Prose>

<Prose>{"Each row's remaining entropy must be weighted by how often the row occurs. The lab draws that weighting as area, next to the joint law it comes from."}</Prose>

<Drawing id="M03"/>

<Prose>{"Beside the joint law (below it on a narrow screen), each row's remaining entropy is a bar with the same height as its row, so the bar's area is p(x) H(Y | X = x). Here both bars have width .721928 and height .5, giving .360964 bits each and a total H(Y | X) = .721928 bits. The dashed rectangle has width H(Y) = 1 and the full height, so its area is H(Y). The lavender part it covers beyond the bars, 1 − .721928 = .278072 bits, is the average reduction in uncertainty about Y from seeing X. This is "}<strong>{"mutual information"}</strong>{", abbreviated MI:"}</Prose>

<Equation>{"I(X;Y)=H(Y)-H(Y\\mid X),\\qquad\nH(Y\\mid X)=\\sum_x p(x)\\,H(Y\\mid X=x)."}</Equation>

<Prose>{"MI belongs to the whole joint law. It is not the accuracy of a classifier and not evidence that X causes Y: .278 bits is uncertainty removed on average, not 27.8% of labels made correct."}</Prose>

<Prose>{"Try the controls one at a time. Moving P(X=1) changes the row heights while each bar keeps its width: the weights change, the row entropies do not. Now set P(X=1) = .25, P(Y=1 | X=0) = .1 and P(Y=1 | X=1) = .5. These are Entropy's unequal rows, joint (.675, .075) and (.125, .125). Their entropies are .468996 and 1 bit; weighted by .75 and .25 they give H(Y|X) = .601747 bits. The label is no longer fair: H(Y) = H₂(.2) = .721928, so MI = .120181 bits. Now the X1 bar sticks out past the dashed rectangle, coloured coral: seeing X1 leaves Y more uncertain than it was before. The area rule still holds once both parts count. The lavender gap left by X0 is .75 × (.721928 − .468996) = .189699, the coral excess from X1 is .25 × (1 − .721928) = .069518, and MI is their difference, .189699 − .069518 = .120181 bits. Finally set the two label probabilities equal. Both rows are then cut at the same place, the bars reach the dashed rectangle, and MI is zero."}</Prose>

<Prose>{"That coral excess is the case Entropy also met. In its "}<a href={entropyLesson+'#6-predict-with-the-information-you-have'}>{"A OR B example"}</a>{", seeing A = 0 raised the label's uncertainty from .811278 to 1 bit, while A = 1 removed it. Weighted, H(Y | A) = .5 and I(A;Y) = .311278 bits: positive on average although one observation made things worse. Decision trees use this same quantity: a split's information gain is the label entropy at a node minus the weighted entropy of its branches, which is the MI between the split outcome and the label under that node's training law ("}<a href={'/learn/topic/decision-trees-random-forests'}>{"Decision Trees & Random Forests"}</a>{")."}</Prose>

<Prose>{"A feature can also be perfectly informative while a particular decision rule is always wrong. In the lab, set P(Y=1 | X=0) = 1 and P(Y=1 | X=1) = 0, then look at the channel drawn as edges."}</Prose>

<Drawing id="M05"/>

<Prose>{"Every edge crosses: X0 always produces Y1 and X1 always produces Y0. Each row is pure, so H(Y | X) = 0 and MI is one full bit. Copying X as the guess is always wrong; inverting it is always right. MI measures the distinctions a suitable decoder could exploit, not whether a chosen decoder uses the right correspondence."}</Prose>

<H2>{"2. Compare the pairing with independence"}</H2>

<Prose>{"Section 1 worked row by row. A second view compares the whole table with the law X and Y would have if they were independent but kept the same totals: the product of the marginals."}</Prose>

<Drawing id="M06"/>

<Prose>{"In the product law every cell is row total × column total = .5 × .5 = .25, so every row is cut at the same place, the dashed line at P(Y0) = .5. The actual rows are cut at .8 and .2. Both tables have identical row and column totals; the dependence lives entirely in which values occur together."}</Prose>

<Prose>{"Compare each cell with its product-law probability. A logarithm puts the ratio on the same additive scale as information. For two words that occur near each other, this score of one cell is called pointwise mutual information, and "}<a href={'/learn/topic/word-embeddings-word2vec-glove-fasttext#3-count-surprise-not-frequency'}>{"Word Embeddings"}</a>{" builds word vectors from it."}</Prose>

<Drawing id="M07"/>

<Prose>{"An agreement cell has .4 / .25 = 1.6, and log₂ 1.6 = .678072 bits. A disagreement cell has .1 / .25 = .4, and log₂ .4 = −1.321928 bits. This signed value for one pair of outcomes is "}<strong>{"pointwise mutual information"}</strong>{":"}</Prose>

<Equation>{"\\imath(x;y)=\\log_2 p(x,y)-\\log_2 p(x)-\\log_2 p(y)."}</Equation>

<Prose>{"A negative value means the pair occurs less often than independence would predict. Weighting each value by its joint probability and adding gives 2 × .4 × .678072 + 2 × .1 × (−1.321928) = .278072 bits, the same MI as section 1."}</Prose>

<Prose>{"The two routes agree because the same terms regroup. Write p(x,y) = p(x) p(y|x) inside the first logarithm: the pointwise value becomes log₂ p(y|x) − log₂ p(y). Averaging −log₂ p(y) over the joint law gives H(Y); averaging −log₂ p(y|x) gives H(Y|X). So"}</Prose>

<Equation>{"\\begin{aligned}\nI(X;Y)\n&=\\sum_{x,y}p(x,y)\\log_2\\frac{p(x,y)}{p(x)p(y)}\\\\\n&=H(Y)-H(Y\\mid X)\\\\\n&=D_{\\rm KL}(P_{XY}\\Vert P_XP_Y).\n\\end{aligned}"}</Equation>

<Prose>{"The last line is KL divergence from the product law. "}<a href={entropyLesson+'#5-prove-the-bound-and-respect-the-direction'}>{"Gibbs' inequality"}</a>{" then gives MI ≥ 0, with equality exactly when the joint law equals the product law, which is independence. The same line says MI is the improvement in expected log loss from predicting with the true p(y|x) instead of the true p(y)."}</Prose>

<Prose>{"Entropy's chain rule, H(X,Y) = H(X) + H(Y|X), gives a third form. Substituting H(Y|X) = H(X,Y) − H(X) yields I(X;Y) = H(X) + H(Y) − H(X,Y). The information diagram draws all three forms at once."}</Prose>

<Drawing id="M53"/>

<Prose>{"H(X) = 1 bit is drawn from the left and H(Y) = 1 bit from the right, inside the joint entropy H(X,Y) = 1.721928 bits. They overlap by 1 + 1 − 1.721928 = .278072 bits: the MI. The part of H(X) outside the overlap is H(X|Y) = .721928 bits, what remains unknown about X once Y is seen; the part of H(Y) outside it is H(Y|X). Every identity in this section is a statement about these lengths, and for two variables every region is nonnegative. Section 3 shows why the picture does not extend to three."}</Prose>

<Prose>{"To implement the sum, skip zero cells before taking logarithms; they contribute zero. A positive cell always has positive marginals, but their product can underflow when both are tiny, so subtract three logarithms rather than divide by the product. Do not add an epsilon to a valid tiny probability: that changes the law being measured."}</Prose>

<Prose>{"Renaming categories or swapping the table's axes moves cells around without changing any ratio."}</Prose>

<Drawing id="M09"/>

<Prose>{"Transposing gives I(X;Y) = I(Y;X): the overlap in the information diagram does not depend on which bar is called X. Symmetry of MI does not make predicting X from Y as easy as predicting Y from X for a particular model or loss. Because conditional entropies are nonnegative, 0 ≤ I(X;Y) ≤ min(H(X), H(Y)). An exact copy (right panel) leaves no remaining uncertainty, so I(X;X) = H(X); if Y = f(X), then I(X;Y) = H(Y), even though X may distinguish many inputs with the same Y. Continuous variables need a different treatment, in section 8."}</Prose>

<Prose>{"This programme computes the section's numbers from the declared table: both marginals, each occupied cell's log contribution, MI and H(Y)."}</Prose>

<Payload file="mi_original.py" output={false}/>
<Payload file="mi_original.stdout.txt" output={true}/>

<Prose>{"It prints MI, H(Y) and their difference, rounded to three decimals: .278, 1.0 and .722, the last being H(Y|X) by the identity just derived. This short file forms the ratio p/(p(x)p(y)) directly, which is safe for these moderate probabilities; the validated helper in practice 3 uses log differences and computes the weighted row entropies directly, an independent check of the same number. The work is proportional to the number of cells. Bits use log₂; natural logarithms give nats, and one bit is ln 2 nats. To try another law, change the table as a whole valid law and recompute both marginals: reusing old marginals would compare the new joint with the wrong reference."}</Prose>

<H3>{"Deeper: what MI means for a channel"}</H3>

<Prose>{"Read the 80% observation as a communication channel: an input X is sent, and the receiver sees Y, flipped with probability .2. The flip probability belongs to the channel; the input law is ours to choose. Hold the channel fixed and vary the input law."}</Prose>

<Drawing id="M54"/>

<Prose>{"MI is .104818 bits at P(X=1) = .1, .236114 at .3 and largest, .278072, at .5. The largest MI over all input laws is the "}<strong>{"channel capacity"}</strong>{", C = max over p(x) of I(X;Y). For this binary symmetric channel it is 1 − H₂(.2) = .278072 bits per use, reached by a fair input. Shannon's noisy-channel coding theorem gives the number its meaning: by coding long blocks of inputs, messages can be sent at any rate below C bits per channel use with error probability as small as desired, and at no rate above C. The proof needs long blocks and typical sequences; "}<a href={'/learn/path/full-curriculum/rate-distortion-theory'}>{"Rate–Distortion Theory"}</a>{" develops that coding side for compression. Here the point is that MI is the quantity measured both by the channel-coding theorem and by the rate–distortion theorem developed there."}</Prose>

<H2>{"3. Find information that single features miss"}</H2>

<Prose>{"Mutual information compares complete probability laws, so it can detect dependence that a linear summary misses. Take X equally likely to be −1, 0 or 1, and Y = X². The picture places each possible outcome at its coordinates."}</Prose>

<Drawing id="M10"/>

<Prose>{"The points are (−1, 1), (0, 0) and (1, 1), each with probability 1/3. Their symmetry gives E[X] = 0 and E[XY] = (−1 + 0 + 1)/3 = 0, so the covariance is zero. Yet X determines Y exactly. Y is 0 with probability 1/3 and 1 with probability 2/3, so I(X;Y) = H(Y) = H₂(1/3) = .918296 bits. Zero covariance has not made the variables independent."}</Prose>

<Prose>{"Now compress X in two different ways and follow which inputs each output group receives."}</Prose>

<Drawing id="M11"/>

<Prose>{"The magnitude map Z₁ = |X| merges −1 and 1, which both have Y = 1; its other group holds only 0, with Y = 0. Each group carries a single label, so Z₁ keeps all the label information. The sign threshold Z₂ = 1[X > 0] instead merges −1 with 0. That group has probability 2/3 and a fair label, while Z₂ = 1 fixes Y = 1. Its remaining label entropy is 2/3 bit and its MI is .918296 − 2/3 = .251629 bits. A grouping preserves the task when it merges inputs with the same conditional label law, not merely when it has few output values."}</Prose>

<Payload file="mi_nonlinear.py" output={false}/>
<Payload file="mi_nonlinear.stdout.txt" output={true}/>

<Prose>{"The code enumerates the three equally likely states rather than estimating a curve from samples. Its moments confirm the covariance cancellation; its joint tables compare the full observation with the sign threshold through the same MI function. Changing the map means moving each state's probability to its new group and recomputing the marginals."}</Prose>

<Prose>{"A useful combination can also have individually useless parts. Let independent fair bits A and B determine Y = A XOR B, which is 1 when the bits differ. Choose which feature is revealed and see which groups an observer can tell apart."}</Prose>

<Drawing id="M12"/>

<Prose>{"Revealing A outlines the two rows. Each row holds one Y0 cell and one Y1 cell with equal probability, so I(A;Y) = 0. Revealing B outlines the columns, with the same result: I(B;Y) = 0. Revealing both outlines single cells, each of one colour: I((A,B);Y) = 1 bit. Rejecting every feature with zero individual MI would discard both ingredients."}</Prose>

<Prose>{"To measure what A adds once B is known, work inside each B slice, then weight the slices by their probability."}</Prose>

<Drawing id="M13"/>

<Prose>{"When B = 0, Y = A; when B = 1, Y is A inverted. Inside each slice the normalized table is a pure diagonal, far from the dashed independence cut, and carries 1 bit. The slices have weight .5 each, so the average is 1 bit. This is "}<strong>{"conditional mutual information"}</strong>{":"}</Prose>

<Equation>{"I(A;Y\\mid B)=\\sum_b p(b)\\,D_{\\rm KL}\\bigl(P_{AY\\mid b}\\Vert P_{A\\mid b}P_{Y\\mid b}\\bigr)."}</Equation>

<Prose>{"Each KL uses the table normalized within its slice; a zero-probability slice contributes nothing. Adding and subtracting H(Y|B) gives the chain rule for information:"}</Prose>

<Equation>{"I((A,B);Y)=I(B;Y)+I(A;Y\\mid B)."}</Equation>

<Prose>{"The stacked bars show it: revealing B first gives 0 bits, then A adds 1, the same total as revealing the pair. The added amount need not equal A's information on its own; for XOR it is larger. Conditioning can also do the opposite. Take X = Y = C, all the same fair bit."}</Prose>

<Drawing id="M14"/>

<Prose>{"Before C is known, X and Y share one bit. Inside C = 0 both are fixed at 0; inside C = 1 both are fixed at 1. Each slice has a single occupied cell, so I(X;Y | C) = 0."}</Prose>

<Prose>{""}<strong>{"Interaction information"}</strong>{" compares the two cases: I(A;Y|B) − I(A;Y). XOR gives 1 − 0 = +1 bit, synergy: the pair says more than its parts. The common bit gives 0 − 1 = −1 bit, redundancy: C already carries what X and Y share. Sources use both sign conventions; the other one, called co-information, is I(A;Y) − I(A;Y|B), so check which a paper uses. Co-information is what the centre of a three-circle Venn diagram would have to show, and for XOR it is −1 bit, a negative area. That is why the two-variable picture of section 2 does not extend to three variables. Splitting joint information into unique, redundant and synergistic parts, partial information decomposition (Williams and Beer, 2010), is an active research area without one agreed definition."}</Prose>

<Payload file="mi_conditional.py" output={false}/>
<Payload file="mi_conditional.stdout.txt" output={true}/>

<Prose>{"The programme changes the XOR law to P(B=1) = .25 while keeping A fair and independent. Y stays fair, but A alone now carries 1 − H₂(.25) = .188722 bits about it; B alone still carries zero, and the pair one bit. For the conditional calculation it builds the normalized table inside each B value, computes its MI and weights it by .75 or .25, the same weighting as conditional entropy in section 1."}</Prose>

<Prose>{"For sensor pairs, genetic markers or image channels, the practical question is often what another feature adds to the current set. Conditional information answers it for a specified probability law. Selecting features by estimating it from data adds validation requirements, covered in section 9. Observational dependence alone does not identify the effect of an intervention."}</Prose>

<H2>{"4. Follow information through a processing step"}</H2>

<Prose>{"So far each representation was a deterministic grouping. A representation can also be random. An "}<strong>{"encoder"}</strong>{" q(z|x) assigns probabilities to output states Z for each input X. The picture shows the label law and the encoder side by side, both leaving X."}</Prose>

<Drawing id="M15"/>

<Prose>{"From each input, the edges to the left carry the label law p(y|x) and the edges to the right carry the encoder q(z|x); each fan of edges sums to one. The encoder's random draw does not consult Y once X is known, so"}</Prose>

<Equation>{"p(x,y,z)=p(x,y)\\,q(z\\mid x)=p(x)\\,p(y\\mid x)\\,q(z\\mid x)."}</Equation>

<Prose>{"This is the Markov condition Y–X–Z: Y and Z are connected only through X. The edges describe conditional probability structure, not causal directions established from data. A deterministic encoder has one edge of probability 1 per input; a randomized one may send the same input to several outputs."}</Prose>

<Prose>{"In the drawn example X is fair, Y flips X with probability .1 and Z independently flips X with probability .2. The lab asks how much of the label information survives the second channel."}</Prose>

<Drawing id="M16"/>

<Prose>{"Y and Z disagree exactly when one of the two flips happens: label flip without encoder flip, .1 × .8 = .08, or encoder flip without label flip, .9 × .2 = .18, together .26. The original label information is 1 − H₂(.1) = .531004 bits; after encoding it is 1 − H₂(.26) = .173254 bits, a loss of .357751 bits. Set the encoder flip to 0 and nothing is lost; set it to .5 and Z becomes independent of everything. Label flip .5 leaves no information to keep in the first place."}</Prose>

<Prose>{"The general statement is the "}<strong>{"data-processing inequality"}</strong>{", I(Y;Z) ≤ I(Y;X). The chain rule from section 3 locates the exact gap by revealing the same pair in two orders."}</Prose>

<Drawing id="M17"/>

<Prose>{"Reveal X first, then Z. The Markov condition makes the second step useless for Y: I(Y;Z | X) = 0. Reveal Z first, then X; the extra amount is I(Y;X | Z). Both orders reach the same total:"}</Prose>

<Equation>{"\\begin{aligned}\nI(Y;X,Z)&=I(Y;X)+I(Y;Z\\mid X)=I(Y;X),\\\\\nI(Y;X,Z)&=I(Y;Z)+I(Y;X\\mid Z),\\\\\nI(Y;X)-I(Y;Z)&=I(Y;X\\mid Z)\\geq0.\n\\end{aligned}"}</Equation>

<Prose>{"The lost .357751 bits is therefore a real conditional dependence: knowing X still helps once Z is known. Processing can make a pattern easier for a limited classifier to use, but under this factorization it cannot increase the information about Y."}</Prose>

<Prose>{"Equality asks whether X can still help after Z is known. Return to the two groupings of the squared sensor and compare the labels written on the inputs merged into each group."}</Prose>

<Drawing id="M18"/>

<Prose>{"If every input merged into a group has the same label distribution, the original input adds nothing within that group. In general equality holds exactly when I(Y;X | Z) = 0. Such a representation is "}<strong>{"sufficient"}</strong>{" for predicting Y under the specified law; it need not reconstruct X. The magnitude map is sufficient for Y = X² although it discards the sign."}</Prose>

<Prose>{"Now change the construction by appending the true label to the representation."}</Prose>

<Drawing id="M19"/>

<Prose>{"The new edge lets Z depend on Y beyond X, so p(x,y) q(z|x) no longer describes the experiment. Measuring more information than the earlier bound would not refute data processing; its premise has gone. With a learned encoder, evaluate fresh pairs with the fitted parameters held fixed, or include the training data and fitting randomness in the joint model. Treating an encoder fitted on the same labelled observations as an independent fresh experiment can hide this kind of leakage."}</Prose>

<Payload file="mi_processing.py" output={false}/>
<Payload file="mi_processing.stdout.txt" output={true}/>

<Prose>{"The programme enumerates all eight (X, Y, Z) combinations from the two independent flip factors, sums over X to obtain the Y–Z table, and computes the original, processed and lost information from that one full law. Direct enumeration costs time proportional to |X| |Y| |Z|."}</Prose>

<H3>{"Connect remaining information to a decision error"}</H3>

<Prose>{"Information describes distributions; classification makes a decision. A useful bridge is to choose, for every observed Z, the most probable label. This is the Bayes decoder for zero–one error under a known law. In the mosaic each Z row is cut by its label law, and the guessed cell is outlined."}</Prose>

<Drawing id="M20"/>

<Prose>{"For the fair binary table (.4, .1; .1, .4), the decoder guesses Y0 in row Z0 and Y1 in row Z1. The cells outside the outlines add up to the error probability Pₑ = .2. For the three-label law with rows (.30, .10, .10) and (.05, .25, .20), the guesses are Y0 and Y1; correct mass .30 + .25 = .55 and Pₑ = .45. Ties go to the lowest label index, and a decision at a zero-probability observation does not affect the error."}</Prose>

<Prose>{"Introduce the error flag E, equal to 1 when the guess is wrong. Knowing Z and E = 0 identifies Y; knowing Z and E = 1 leaves one of the K − 1 other labels, where K ≥ 2 is the number of labels. The trees separate the flag from the remaining choice."}</Prose>

<Drawing id="M21"/>

<Prose>{"Because E is determined by (Y, Z), the chain rule gives H(Y|Z) = H(E|Z) + H(Y | E, Z). The first term is at most H(E) = H₂(Pₑ); the second is at most Pₑ log₂(K − 1), since only the error branch leaves choices. This is "}<strong>{"Fano's inequality"}</strong>{":"}</Prose>

<Equation>{"H(Y\\mid Z)\\leq H_2(P_e)+P_e\\log_2(K-1)."}</Equation>

<Prose>{"It holds for any decoder; the Bayes choice gives the smallest error. The binary example reaches equality: both sides are H₂(.2) = .721928 bits. In the three-label example the remaining entropy 1.365957 bits sits below the bound H₂(.45) + .45 log₂ 2 = 1.442774 bits. The last term is log₂(K − 1), not log₂ K, because an error already excludes the guessed label. Read the other way round, high remaining uncertainty forces errors. This is a relation for a given distribution, not an identity between MI and accuracy."}</Prose>

<Payload file="finite_fano.py" output={false}/>
<Payload file="finite_fano.stdout.txt" output={true}/>

<Prose>{"The scalar route validates a normalized joint table, picks each row's maximum, sums the error mass and computes the conditional entropy with the actual row weights; the NumPy route does the same on active rows, taking logarithms only of positive probabilities. Both cost O(|Z| K). The extra perfect and tied cases exercise the zero-error and tie conventions. Learning those conditional probabilities from data is a separate statistical problem."}</Prose>

<H2>{"5. Keep the signal without the nuisance"}</H2>

<Prose>{"Data processing describes what an encoder loses. Now we choose what it should keep. Take an input X = (S, N) made of two independent fair bits, and a target Y that copies S except for a flip with probability .1. The grid lays out the four inputs by their two coordinates."}</Prose>

<Drawing id="M22"/>

<Prose>{"Each input has probability .25. The label law depends only on the row: (.9, .1) when S = 0 and (.1, .9) when S = 1. S is useful for this task; N could be an irrelevant acquisition setting. Signal and nuisance are roles relative to the task: if the target were N, the roles would swap."}</Prose>

<Prose>{"Compare five encoders acting on these same four inputs."}</Prose>

<Drawing id="M23"/>

<Prose>{"The constant encoder sends everything to one codeword. Keep S merges 00 with 01 and 10 with 11. Keep N groups by the second coordinate instead. Keep both gives each input its own codeword. Noisy S flips S with probability .2, so each input splits .8 and .2 between two codewords; where edges are drawn, the .2 share is dashed. The strips under each encoder show the label mixture inside each codeword: what a decoder could still predict there."}</Prose>

<Prose>{"Two numbers summarize each encoder: how many input distinctions survive, and how many task distinctions survive. In the next three figures colours and shapes name the five encoders, repeated in their written names; they are not label or codeword colours."}</Prose>

<Drawing id="M24"/>

<Prose>{"Call R = I(X;Z) the "}<strong>{"rate"}</strong>{" and T = I(Y;Z) the "}<strong>{"relevance"}</strong>{". The constant has (R, T) = (0, 0). Keep S gives (1, .531004); keep N gives (1, 0); keep both gives (2, .531004). Noisy S gives (.278072, .173254). Its codeword has one bit of entropy, but part of that is encoder randomness: R = H(Z) − H(Z|X) = 1 − H₂(.2). For a deterministic encoder H(Z|X) = 0 and R = H(Z)."}</Prose>

<Prose>{"The "}<strong>{"information bottleneck"}</strong>{" trades the two by minimizing"}</Prose>

<Equation>{"J(q)=I(X;Z)-\\beta\\,I(Y;Z),\\qquad \\beta\\geq0,\n\\qquad p(x,y,z)=p(x,y)\\,q(z\\mid x)."}</Equation>

<Prose>{"β is the relevance weight: increasing it makes task information worth more relative to retained input information. Some papers put the coefficient on the rate term instead, so check the actual objective before comparing numbers. Plot the candidates with R across and T up; lines of equal objective then rise with slope 1/β."}</Prose>

<Drawing id="M25"/>

<Prose>{"Rearranging J = R − βT gives T = R/β − J/β for β > 0: every line of slope 1/β is a set of equal objective, and lines further up and to the left are better. At β = 3, keep S has J = 1 − 3 × .531004 = −.593013, keep both .406987 and the constant 0. The extra nuisance bit costs one unit of rate without adding relevance. Changing β turns the dashed line but never moves the points; the noisy-S slider moves only that encoder along its dashed coral family. These five are candidates to compare, not a certified frontier over every possible encoder."}</Prose>

<Payload file="mi_representations.py" output={false}/>
<Payload file="mi_representations.stdout.txt" output={true}/>

<Prose>{"The code builds each encoder as rows of conditional probabilities, forms p(x,z) and p(y,z), and applies the same finite MI function to both. To make N the target, change the label law and recompute relevance; the rate stays put because p(x) and q(z|x) are unchanged."}</Prose>

<Prose>{"Data processing limits where any encoder can sit."}</Prose>

<Drawing id="M26"/>

<Prose>{"The Markov condition gives T ≤ R, the shaded region. So for 0 ≤ β ≤ 1,"}</Prose>

<Equation>{"J=R-\\beta T\\geq(1-\\beta)R\\geq0."}</Equation>

<Prose>{"An input-independent encoder reaches J = 0 and is optimal throughout this range; at β = 1 encoders on the line T = R tie with it. For larger β an informative encoder can do better. Even a very large β need not keep all of X: among equally relevant encoders the rate term still favours the one that keeps less irrelevant detail."}</Prose>

<Prose>{"Neither a latent dimension nor an MI value equals a file's size in bytes or the length of a single message. Turning rate into compressed bits needs extra assumptions about repeated source draws, coding and allowed error; Rate–Distortion, the next lesson, makes those precise. Here the goal is an encoder with useful information under a chosen law and objective."}</Prose>

<H2>{"6. Compute a finite bottleneck"}</H2>

<Prose>{"Section 5 compared candidates; now we construct an encoder. Keep the four equally likely inputs and their label laws, and allow two codewords. An encoder is then a four-by-two table q(z|x) whose rows each sum to one. Start from rows (.8, .2), (.6, .4), (.3, .7) and (.2, .8). The drawing carries each input's probability into the codewords. From here on the codewords are named and drawn the same way in every figure: Z0 light grey with a circle, Z1 dark grey with a diamond."}</Prose>

<Drawing id="M27"/>

<Prose>{"Each input sends p(x) q(z|x) to each codeword: input 00 sends .25 × .8 = .2 to Z0 and .25 × .2 = .05 to Z1. Adding everything that reaches Z0 gives p(Z0) = .2 + .15 + .075 + .05 = .475, and Z1 receives .525. In general p(z) = Σₓ p(x) q(z|x). These codeword probabilities are implied by the encoder, not new free parameters."}</Prose>

<Prose>{"To predict the label from a codeword, keep track of which inputs reached it, split each arriving fragment by that input's label law, regroup by label and divide by the codeword's probability."}</Prose>

<Drawing id="M28"/>

<Prose>{"For Z0 the fragments from inputs 00, 01, 10 and 11 are .2, .15, .075 and .05. Splitting each by its label law, (.9, .1) for the first two and (.1, .9) for the last two, and regrouping gives joint masses p(Y0, Z0) = .3275 and p(Y1, Z0) = .1475. Dividing both by .475 gives the decoder p(Y | Z0) = (.689474, .310526). For Z1 the joint masses are (.1725, .3525), and dividing by .525 gives (.328571, .671429). In symbols:"}</Prose>

<Equation>{"p(x\\mid z)=\\frac{p(x)\\,q(z\\mid x)}{p(z)},\\qquad\np(y\\mid z)=\\sum_x p(x\\mid z)\\,p(y\\mid x)."}</Equation>

<Prose>{"Without the division the regrouped masses are joint probabilities, not a label law within the codeword. A codeword with zero probability has no decoder; the starting rows here are all positive so every codeword stays in use."}</Prose>

<Prose>{"Next, compare an input's own label law with the label law each codeword currently represents."}</Prose>

<Drawing id="M29"/>

<Prose>{"Their KL divergence, "}<InlineMath>{"d(x,z)=D_{\\rm KL}(p(y\\mid x)\\Vert p(y\\mid z))"}</InlineMath>{", is the "}<strong>{"predictive distortion"}</strong>{". Input 00 has label law (.9, .1); measured in nats, it sits .126510 from Z0's mixture (.689474, .310526) and .716453 from Z1's (.328571, .671429). Sending an input to a codeword whose label law differs from its own discards task detail. Codewords that are used often are also cheap to describe. The update balances these two pressures."}</Prose>

<Prose>{"First see the update on one small row. Take reference probabilities r = (.25, .75), β = 2 and distortions (0, ln 2) nats."}</Prose>

<Drawing id="M30"/>

<Prose>{"Multiply each reference probability by exp(−βd): .25 × exp(0) = .25 and .75 × exp(−2 ln 2) = .1875. Their sum is .4375; dividing by it gives the new row (4/7, 3/7). In the full update, r is the current codeword probability p(z):"}</Prose>

<Equation>{"a_z(x)=p(z)\\exp[-\\beta\\,d(x,z)],\\qquad\nq_{\\rm new}(z\\mid x)=\\frac{a_z(x)}{\\sum_j a_j(x)}."}</Equation>

<Prose>{"The exponential needs d in nats; with distortions in bits use "}<InlineMath>{"2^{-\\beta d}"}</InlineMath>{" instead. Feeding a one-bit distortion into exp(−βd) changes the encoder, not just the units. For numerical stability form the log weights log p(z) − βd, subtract the row's largest log weight, then exponentiate: a common constant multiplies every weight by the same factor and leaves the normalized row unchanged."}</Prose>

<Prose>{"The lab applies complete updates to the four-input example. One update prices every input with the current decoder, builds all four new rows at once, and then recomputes the codeword probabilities and decoder from the new encoder."}</Prose>

<Drawing id="M31"/>

<Prose>{"Left is the state at update t; right is the state after one more update. The table prices the transition using the decoder at t. Step t forward and watch the rows for 00 and 01 move towards Z0 and those for 10 and 11 towards Z1, while J falls. Changing β restarts the sequence from the same initial rows."}</Prose>

<H3>{"Derive the update and its guarantee"}</H3>

<Prose>{"Introduce an auxiliary codeword law r(z) and an auxiliary label decoder w(y|z), which temporarily stand apart from the distributions the encoder implies. In nats, define"}</Prose>

<Equation>{"D_w(x,z)=D_{\\rm KL}(p(y\\mid x)\\Vert w(y\\mid z)),\\qquad\nF(q,r,w)=\\mathbb E_{p(x)q(z\\mid x)}\\left[\\log\\frac{q(z\\mid x)}{r(z)}+\\beta D_w(x,z)\\right]."}</Equation>

<Prose>{"The bar decomposes this auxiliary objective into the bottleneck objective, a constant fixed by the source law and two nonnegative mismatches."}</Prose>

<Drawing id="M32"/>

<Prose>{"Add and subtract log p(z) in the first term: it becomes "}<InlineMath>{"I(X;Z)+D_{\\rm KL}(p(z)\\Vert r(z))"}</InlineMath>{". In the distortion term add and subtract log p(y|z): using the Markov condition, the average difference between input-level and codeword-level label laws is I(X;Y) − I(Z;Y). Therefore"}</Prose>

<Equation>{"\\begin{aligned}\nF(q,r,w)={}&J(q)+\\beta I(X;Y)\\\\\n&+D_{\\rm KL}(p(z)\\Vert r(z))\\\\\n&+\\beta\\sum_zp(z)\\,D_{\\rm KL}(p(y\\mid z)\\Vert w(y\\mid z)).\n\\end{aligned}"}</Equation>

<Prose>{"In the drawn state, with β = 3, r = (.2, .8) and a decoder that flips with probability .4, J = −.113492 bits, the fixed term is 3 × .531004 = 1.593013, and the two mismatches add .273732 and .060124, so F = 1.813378 bits. For a fixed encoder, choosing r = p(z) and w = p(y|z) removes both mismatches. At β = 0 the decoder term disappears and its minimizer is not unique."}</Prose>

<Prose>{"For fixed r and w, each input's row minimizes "}<InlineMath>{"\\sum_z q_z[\\log q_z-\\log r_z+\\beta D_w(x,z)]"}</InlineMath>{" subject to "}<InlineMath>{"\\sum_z q_z=1"}</InlineMath>{". Setting the derivative "}<InlineMath>{"\\log q_z-\\log r_z+1+\\beta D_w(x,z)+\\lambda_x"}</InlineMath>{" to zero and normalizing gives the exponential row update. It is an exact minimization over the whole row, not a rule that picks the nearest codeword."}</Prose>

<Prose>{"Each exact block minimization cannot increase F. After r and w are recomputed from q, both mismatches vanish and F = J + β I(X;Y), whose last term never changes. So complete updates cannot increase J, apart from roundoff. The blocks are not jointly convex, however, and a decreasing sequence can settle at a poor stationary encoder."}</Prose>

<Prose>{"Compare two starting encoders on the same objective axis."}</Prose>

<Drawing id="M33"/>

<Prose>{"At β = 3 the informative start reaches J = −.600835 after 40 updates, slightly better than keep S at −.593013. Its rate .948951 is below one and its relevance .516595 below .531004: at this β the rate saved outweighs the relevance lost. A perfectly symmetric start keeps both codewords identical and stays at R = T = J = 0. An unchanged objective is therefore not evidence that no better encoder exists, and 40 updates are a finite run, not a proof of global optimality."}</Prose>

<Prose>{"One run answers one β. Run the update to convergence from the informative start for every β up to 12 and mark where each run ends, on the rate–relevance axes of section 5."}</Prose>

<Drawing id="M56"/>

<Prose>{"Every run with β up to 1.56 ends at the origin, the constant encoder; the runs switch to an informative encoder between β = 1.56 and 1.57. Near the origin the curve rises with slope about .64, so J = R − βT ≈ R(1 − .64β) turns negative only once β passes 1/.64 = 1.5625. Above that the converged points climb steeply and bend over: the outlined β = 3 run sits at (.948951, .516595), and by β = 10 the run is within 10⁻⁶ bits of keep S at (1, .531004). This is the bottleneck's "}<strong>{"information curve"}</strong>{": for each rate, the relevance the update reaches. All five encoders of section 5 lie on or below it. Noisy S at flip .2 lies on it, because the converged encoders also flip S and ignore N. No encoder can keep more than I(Y;X) = .531004 bits of relevance, so beyond R = 1 the boundary is flat (dotted), and keep both pays a whole extra bit for nothing. The curve records what this update found from one start, like section 5's candidates, not a certificate over every encoder."}</Prose>

<Payload file="mi_iteration.py" output={false}/>
<Payload file="mi_iteration.stdout.txt" output={true}/>

<Prose>{"The from-scratch programme makes every quantity in one update explicit: assigned mass, codeword label mixture, KL distortions, shifted log weights and normalized rows. Its assertions check descent for this positive example. Rate–Distortion's problem is convex and has stronger guarantees; they do not carry over to this nonconvex objective."}</Prose>

<Prose>{"The same calculation is shorter with array operations. Keep the axes in view before reading the broadcasting code."}</Prose>

<Drawing id="M34"/>

<Prose>{"Let A be the number of inputs, K the number of codewords and B the number of labels. p(x) has shape (A, 1) after expansion; multiplying by q of shape (A, K) gives the assigned mass, shape (A, K). Transposing it and multiplying by the label table of shape (A, B) gives p(z, y) of shape (K, B), whose traced entry is .2 × .9 + .15 × .9 + .075 × .1 + .05 × .1 = .3275. Its row sums give p(z), and dividing each row gives the decoder. For distortions, an (A, 1, B) view of the input label laws and a (1, K, B) view of the decoder broadcast to (A, K, B); summing the KL terms over the label axis leaves (A, K). The dense update costs O(ABK) arithmetic, and the broadcast temporary O(ABK) memory; a loop can avoid storing it."}</Prose>

<Payload file="finite_ib_reference.py" output={false}/>

<Prose>{"This helper holds the scalar functions and constants from the from-scratch programme without its demonstration loop, so importing it runs nothing. The array programme below uses it as the reference route."}</Prose>

<Payload file="finite_ib_numpy.py" output={false}/>
<Payload file="finite_ib_numpy.stdout.txt" output={true}/>

<Prose>{"At steps 0, 1, 4 and 40 the code compares the whole encoder, codeword probabilities and decoder, together with R, T and J, against the scalar route. It also evaluates F with matched auxiliaries and checks F − J = β I(X;Y). Distortions in nats drive the update; dividing by ln 2 reports information in bits."}</Prose>

<Prose>{"The final SciPy call solves only the two-entry row with fixed r = (.25, .75), distortions (0, ln 2) and β = 2. SLSQP enforces the unit sum with positive bounds and returns (.571428570, .428571430), which agrees with the exact row (4/7, 3/7) within tolerance. This checks an ordinary constrained-optimizer route for that fixed convex row problem; the whole bottleneck problem remains nonconvex, and a solver's success flag refers only to the objective and constraints it was given."}</Prose>

<Prose>{"For large input alphabets even storing p(z) and p(y|z) is hard. The next section replaces them with tractable distributions and keeps track of what that replacement costs."}</Prose>

<H2>{"7. Distinguish a training bound from information"}</H2>

<Prose>{"A high-dimensional encoder may be easy to sample from but hard to average over all inputs, so its marginal p(z) = Eₓ q(z|x) and its decoder p(y|z) are out of reach. A variational method substitutes tractable distributions and tracks how the substitutions change the objective. Keep three objects apart: the encoder q(z|x), a reference r(z) standing in for p(z), and a predictive decoder s(y|z) standing in for p(y|z)."}</Prose>

<Prose>{"On the rate side, take the cost "}<InlineMath>{"U=\\mathbb E_x D_{\\rm KL}(q(z\\mid x)\\Vert r(z))"}</InlineMath>{". Adding and subtracting log p(z) splits it into the true input information and a marginal mismatch:"}</Prose>

<Equation>{"U=I(X;Z)+D_{\\rm KL}(p(z)\\Vert r(z))\\geq I(X;Z)."}</Equation>

<Prose>{"On the relevance side, let C = E[−log s(Y|Z)] be the decoder's cross-entropy. Subtracting the conditional entropy leaves "}<InlineMath>{"G_s=\\mathbb E_z D_{\\rm KL}(p(y\\mid z)\\Vert s(y\\mid z))"}</InlineMath>{", so"}</Prose>

<Equation>{"L=H(Y)-C=I(Y;Z)-G_s\\leq I(Y;Z)."}</Equation>

<Prose>{"U is an upper bound on rate and L a lower bound on relevance. The lab holds the noisy-S encoder of section 5 fixed, so its true point never moves, and changes only the two auxiliary choices."}</Prose>

<Drawing id="M35"/>

<Prose>{"The true point is (R, T) = (.278072, .173254). At reset the reference equals the true marginal (.5, .5) and the decoder's flip probability equals the true .26, so both gaps are zero and the bound point sits on the true point. Move the reference away from .5: the lavender gap opens and U moves right. Move the decoder away from .26: the coral gap opens and L moves down, below zero if the decoder is poor enough, although true MI is never negative. A decoder that gives probability zero to an event that occurs makes the cross-entropy infinite; support compatibility is a requirement, not a plotting detail."}</Prose>

<Prose>{"Combining the two bounds gives an upper objective. With "}<InlineMath>{"G_r=D_{\\rm KL}(p(z)\\Vert r(z))"}</InlineMath>{":"}</Prose>

<Equation>{"\\begin{aligned}\nJ&=R-\\beta T,\\\\\n\\widetilde J&=U-\\beta L=U+\\beta C-\\beta H(Y),\\\\\n\\widetilde J-J&=G_r+\\beta G_s\\geq0.\n\\end{aligned}"}</Equation>

<Drawing id="M36"/>

<Prose>{"With r = (.2, .8), a decoder flip of .4 and β = 3, the true objective is −.241689 bits and the upper objective .267168: the gap is .321928 from the reference plus 3 × .062309 = .186928 from the decoder. For a fixed data law H(Y) is constant, so minimizing U + βC minimizes the upper objective. For β > 0, dividing by β gives the common training form C + λU with λ = 1/β: a larger compression weight λ means a smaller relevance weight β. At β = 0 the division is undefined and the original objective is rate only. Tightening an auxiliary lowers the upper objective while both true information values stay where they were."}</Prose>

<Payload file="mi_bounds.py" output={false}/>
<Payload file="mi_bounds.stdout.txt" output={true}/>

<Prose>{"The finite programme computes the true encoder laws first, then evaluates the reference and decoder replacements separately, and checks both gap identities. With matched auxiliaries the upper objective equals the true one; with mismatched auxiliaries their difference is the sum of the two gaps. A large neural model rarely lets us evaluate these quantities exactly, which is why the finite case is worth seeing once."}</Prose>

<H3>{"Compute a small Gaussian bottleneck step"}</H3>

<Prose>{"A neural encoder can output a mean μ(x) and a positive standard deviation σ(x), defining a Gaussian q(z|x). Draw standard-normal noise ε and set z = μ(x) + σ(x) ε. The graph shows the whole computation from inputs to training objective."}</Prose>

<Drawing id="M37"/>

<Prose>{"The mean sets the centre of the code; σ = exp(d) scales the random displacement ε. The code feeds a logistic decoder ℓ = uz + v, whose cross-entropy with the observed label is the prediction term. Separately, μ and σ give the KL to the standard-normal reference, weighted by λ. This is the pathwise derivative from "}<a href={'/learn/path/full-curriculum/variational-inference#6-differentiate-an-expectation'}>{"Variational Inference"}</a>{": hold the sampled ε fixed and differentiate through z, under the usual conditions for exchanging derivative and expectation. There it served an ELBO; here the task is supervised prediction."}</Prose>

<Prose>{"For a standard-normal reference and variance "}<InlineMath>{"v_j=\\sigma_j^2"}</InlineMath>{", the per-input KL in nats is"}</Prose>

<Equation>{"D_{\\rm KL}(q(z\\mid x)\\Vert\\mathcal N(0,I))\n=\\tfrac12\\sum_j\\left(\\mu_j^2+v_j-1-\\log v_j\\right)."}</Equation>

<Prose>{"Use the decoder cross-entropy in nats as well. Using this exact KL removes sampling noise from that term, but the result is still the upper bound U, not I(X;Z): the marginal gap remains."}</Prose>

<Prose>{"To see every step, use a scalar encoder μ = aS + bN + c with a shared σ = exp(d), and the logistic decoder above. The batch has inputs (S, N) = 00, 01, 10, 11, targets 0, 0, 1, 0 and fixed noise values −1, .5, .5, −1, chosen to check arithmetic rather than to reproduce section 5's population. Start from (a, b, c) = (.8, .3, −.4), d = ln .7 and (u, v) = (1.1, −.2), with λ = .2 and one gradient step of size .01."}</Prose>

<Drawing id="M38"/>

<Prose>{"In the first row μ = −.4, z = −.4 + .7 × (−1) = −1.1 and ℓ = 1.1 × (−1.1) − .2 = −1.41. For target 0 its stable logistic cross-entropy is .218447 nats, and its KL is .5[(−.4)² + .7² − 1 − 2 ln .7] = .181675 nats. The objective is the batch mean of CE + λ KL; a sum would silently multiply the step by the batch size."}</Prose>

<Prose>{"For one row the cross-entropy's derivative with respect to its logit is g = sigmoid(ℓ) − y. Following the dashed backward edges, the prediction path gives ∂CE/∂μ = ug and ∂CE/∂d = ugσε; the KL path adds λμ and λ(σ² − 1). Before averaging over rows, the contributions are"}</Prose>

<Equation>{"\\begin{aligned}\ng_\\mu&=ug+\\lambda\\mu,\\\\\n(g_a,g_b,g_c)&=(Sg_\\mu,\\;Ng_\\mu,\\;g_\\mu),\\\\\ng_d&=ug\\sigma\\epsilon+\\lambda(\\sigma^2-1),\\\\\n(g_u,g_v)&=(gz,\\;g).\n\\end{aligned}"}</Equation>

<Payload file="gaussian_vib_step.py" output={false}/>
<Payload file="gaussian_vib_step.stdout.txt" output={true}/>

<Prose>{"The standard-library route evaluates the stable softplus max(ℓ, 0) + log1p(exp(−|ℓ|)) and differentiates it by hand. The PyTorch route uses CPU float64 tensors, "}<code>{"binary_cross_entropy_with_logits"}</code>{" with mean reduction, the same analytic KL and "}<code>{"autograd.grad"}</code>{", without applying sigmoid before the logits loss. All six gradients agree within the asserted tolerance. The initial batch objective is .534994 nats and one step lowers it to .532473 on the same fixed noise. That is one optimization step, not a value of MI or a generalization result: real training draws fresh noise, averages over data and evaluates accuracy, calibration and the surrogate on held-out examples."}</Prose>

<Prose>{"A variational autoencoder reconstructs X under a generative model; this supervised bottleneck predicts Y. Similar Gaussian and KL operations serve different objectives. One more distinction matters when a representation might reveal a sensitive attribute A."}</Prose>

<Drawing id="M39"/>

<Prose>{"Reuse XOR: if fair independent A and B produce Z = A XOR B, then both A rows split Z evenly, so I(Z;A) = 0. But each (B, Z) pair holds a single A, so knowing B and Z recovers A exactly: I(Z;A | B) = 1 bit. Exact population independence from A therefore does not imply independence once another variable is known, and an estimated MI near zero is weaker still. An information-plane plot alone does not establish fairness, privacy, causality or robustness; those questions need their own variables, threat or decision model and evaluation."}</Prose>

<H2>{"8. Handle continuous values and measurement noise"}</H2>

<Prose>{"The definition through the product law carries over beyond tables: "}<InlineMath>{"I(X;Z)=D_{\\rm KL}(P_{XZ}\\Vert P_XP_Z)"}</InlineMath>{", with probability measures in place of finite masses. It stays nonnegative and can be infinite. Draw a continuous joint law before subtracting any entropy formulas."}</Prose>

<Drawing id="M40"/>

<Prose>{"Let X and E be independent standard normals and Z = X + σE with σ > 0. The joint law has mean zero and covariance matrix [[1, 1], [1, 1 + σ²]]; the lavender ellipse is one contour of its density for σ = .5. At a fixed X = x, the conditional law of Z is normal with mean x and standard deviation σ, drawn as the coral segment at x = 1. Narrower conditional spreads make Z more precise about X."}</Prose>

<Prose>{"When joint densities exist and the differential entropies are finite, I(X;Z) = h(Z) − h(Z|X) = h(X) + h(Z) − h(X,Z). Differential entropy can be negative and depends on coordinate units, so never subtract undefined or infinite ones. For jointly Gaussian scalars with correlation ρ, |ρ| < 1, the result is −½ log(1 − ρ²) in the chosen log base."}</Prose>

<Prose>{"The noise enters at one addition. The lab connects its size to the information that survives."}</Prose>

<Drawing id="M41"/>

<Prose>{"Write h₂ for differential entropy in bits, as in Entropy section 8. Using h₂(N(0, v)) = ½ log₂(2πev), the observation has variance 1 + σ² and the conditional variance is σ², and the constants cancel:"}</Prose>

<Equation>{"I(X;Z)=\\tfrac12\\log_2\\left(1+\\frac1{\\sigma^2}\\right)."}</Equation>

<Prose>{"At σ = .5 this is ½ log₂ 5 = 1.160964 bits; at σ = 1 it is .5 bit and at σ = 2, .160964 bit. Halving a standard deviation quarters the variance, which is why the curve rises so steeply as σ shrinks. Any positive σ, however small, still gives a finite value; σ = 0 is a different case, taken up below."}</Prose>

<Prose>{"Now multiply the whole observation by 10 and follow one event through both coordinate systems."}</Prose>

<Drawing id="M42"/>

<Prose>{"Z′ = 10Z is invertible. The event 0 ≤ Z ≤ 1 becomes 0 ≤ Z′ ≤ 10: the density is stretched ten times wider and divided by 10 in height, so the shaded probability is unchanged. Both h₂(Z) and h₂(Z|X) grow by log₂ 10, and their difference does not move. Rescaling is a change of units. Adding fresh noise or rounding into bins is different: under the processing assumption it cannot increase the information."}</Prose>

<Payload file="mi_continuous.py" output={false}/>
<Payload file="mi_continuous.stdout.txt" output={true}/>

<Prose>{"The loop computes the Gaussian answer from covariance determinants, then repeats it after rescaling; the equal results confirm the positive-noise cases. It is a closed-form calculation, not an estimator for continuous data."}</Prose>

<Prose>{"At σ = 0 the joint law collapses onto the line Z = X. Compare that line with what independent draws would put there."}</Prose>

<Drawing id="M43"/>

<Prose>{"The joint law puts probability one on the diagonal; independent continuous draws put probability zero on it. The joint is not absolutely continuous with respect to the product law, so the KL, and the MI, is infinite. More generally, a deterministic output Z = f(X) with a continuous output law has infinite MI with X: an exact real number preserves arbitrarily fine distinctions. A finite-valued output is different. The sign of a standard-normal X is a fair bit, so its MI with X is one bit. A one-dimensional output can therefore carry finite or infinite information depending on noise and precision."}</Prose>

<H3>{"Deeper: the information-plane debate"}</H3>

<Prose>{"This matters for a well-known claim about deep networks. Shwartz-Ziv and Tishby (2017, a preprint) plotted each layer's estimated I(X;T) and I(Y;T) during training and reported a late “compression phase” linked to generalization. Saxe and colleagues (ICLR 2018) found that compression appeared with saturating tanh activations but not with ReLU, depended on how activations were binned, and did not track generalization; the original authors disputed some of these conclusions in the public review discussion. Goldfeld and colleagues (ICML 2019) showed that for a deterministic network with continuous inputs the true MI is infinite or constant, so the plotted values measured the binning: in effect, how tightly same-class inputs cluster. Adding explicit noise makes the quantity finite and estimable. Any reported “MI of a layer” therefore needs its quantization, injected noise or estimator stated before it can be interpreted."}</Prose>

<H2>{"9. Check what a sample can support"}</H2>

<Prose>{"Until now the probability law was known. With data, the simplest "}<strong>{"plug-in estimator"}</strong>{" counts paired values, divides by the sample size and computes the MI of that empirical table. The lab draws samples from a law where X and Y are independent, so the true MI is exactly zero."}</Prose>

<Drawing id="M44"/>

<Prose>{"Each mosaic row is cut by its own empirical label proportions; the dashed lines show where every row would be cut if the sample happened to be exactly independent. Random counts rarely fall exactly there, so the plug-in MI is positive: .068262 bits for the first 4 × 4 sample of 100 draws. Switch to 8 categories: 64 cells now share the same 100 draws, the cuts scatter and this sample gives .460927 bits. Raise N to 2000 and the estimate shrinks towards zero. Draw new samples to see that an individual estimate can move either way when settings change; the tendency is what persists."}</Prose>

<Prose>{"Shuffling gives a reference built from the data itself. Keep each row's X, but hand out the Y values in a random order."}</Prose>

<Drawing id="M45"/>

<Prose>{"Every original Y value is used exactly once, so the Y totals are unchanged, and the X totals are unchanged because X stayed in place. Only the pairing changes. Twenty shuffles show how large the plug-in MI is when the pairing carries no information but the marginals are exactly these. A single shuffled table need not have MI zero. Twenty values illustrate variability; they are not a calibrated significance test, which needs an exchangeability argument, a statistic and a decision rule. Grouped, repeated or time-ordered observations may not allow unrestricted shuffling."}</Prose>

<Payload file="mi_estimation.py" output={false}/>
<Payload file="mi_estimation.stdout.txt" output={true}/>

<Prose>{"The programme draws count tables from a declared independent law with a fixed seed and evaluates their empirical MI: for a 2 × 2 table with 40 draws, an 8 × 8 table with 40 draws and an 8 × 8 table with 4000. Counting costs O(N + AB) for N records and an A-by-B table; twenty complete shuffles add O(20N)."}</Prose>

<Prose>{"The extreme case gives every observed row a unique ID."}</Prose>

<Drawing id="M46"/>

<Prose>{"Each training ID determines its single recorded label, so the empirical H(Y | ID) is zero and the empirical MI equals the one-bit label entropy. Nothing follows for the new ID 9. Very fine measurement bins create the same effect. Storing a continuous measurement as an integer does not make it categorical: choose an estimator for what the variable means and how it was sampled, not for its array type."}</Prose>

<Prose>{"Fit feature selection, binning and estimator tuning inside the training part of each evaluation fold. For deployment to new participants, keep whole participants out of training. Choosing features with all the labels and splitting afterwards leaks evaluation information. "}<a href={'/learn/topic/feature-selection-importance-shap-permutation-mutual-info'}>{"Feature Selection & Importance"}</a>{" covers the full workflow; an information statistic is not itself a validation procedure."}</Prose>

<H3>{"Use the same counts in the ordinary API"}</H3>

<Prose>{"Carry one integer table into a manual sum and into two library routes, keeping units explicit."}</Prose>

<Drawing id="M47"/>

<Prose>{"The table [[30, 10], [10, 30]] has 80 observations. Its agreement fraction is .75, deliberately different from section 1's .8, and its MI is .130812 nats, or .188722 bits. "}<code>{"mutual_"}<wbr />{"info_"}<wbr />{"score("}<wbr />{"None, None, contingency="}<wbr />{"counts)"}</code>{" takes the count table itself, not normalized probabilities. "}<code>{"mutual_info_classif"}</code>{" on the 80 expanded rows needs "}<code>{"discrete_features=True"}</code>{" because these values are categories. Both return nats; divide by ln 2 for bits."}</Prose>

<Payload file="mutual-information-library-bridge.py" output={false}/>
<Payload file="mutual-information-library-bridge.stdout.txt" output={true}/>

<Prose>{"The bridge validates nonnegative integer counts and skips empty cells before taking logarithms. Doubling every count or consistently relabelling categories leaves the plug-in MI unchanged. The table [[2, 4], [3, 6]] factors exactly into its marginals and gives zero up to roundoff, and an extra all-zero category changes nothing. The dense table costs O(rc) time and storage for r-by-c categories; a large sparse table should stay sparse."}</Prose>

<Prose>{"Counting cells needs categories. For continuous values the estimator behind scikit-learn's continuous routes counts neighbours instead. Take one point of a 24-point standardized sample drawn from a correlated normal law, and look at the points around it; the drawing shows only that neighbourhood."}</Prose>

<Drawing id="M57"/>

<Prose>{"The amber square is centred on point i and just reaches its third-nearest neighbour, measured by the larger of the two coordinate distances: its half-width is ε = .203993 in standardized units. Keep the same ε but look along one coordinate at a time. The blue strip holds the "}<InlineMath>{"n_x=4"}</InlineMath>{" other points whose X lies within ε of point i's; the lavender strip holds the "}<InlineMath>{"n_y=7"}</InlineMath>{" whose Y does. If X and Y were independent, a square holding three neighbours would sit in strips holding many points; dependence packs the neighbours together, so the strips hold fewer. Point i contributes"}</Prose>

<Equation>{"\\psi(N)+\\psi(k)-\\psi(n_x+1)-\\psi(n_y+1)=\\psi(24)+\\psi(3)-\\psi(5)-\\psi(8)\\approx.558101\\text{ nats},"}</Equation>

<Prose>{"where ψ is the digamma function; for a whole number n, ψ(n) = −γ + 1 + 1/2 + … + 1/(n − 1), with γ ≈ .577216 the Euler–Mascheroni constant. Averaging this over all 24 points gives .446409 nats, the value "}<code>{"mutual_info_regression"}</code>{" returns for this sample with "}<code>{"n_neighbors=3"}</code>{". The population law has correlation .8 and MI −½ ln(1 − .64) ≈ .510826 nats; 24 points give a rough, biased estimate, not that value."}</Prose>

<Prose>{"For continuous features, "}<code>{"mutual_info_classif"}</code>{" and "}<code>{"mutual_info_regression"}</code>{" use k-nearest-neighbour estimators (Kraskov, Stögbauer and Grassberger, 2004; Ross, 2014) with "}<code>{"n_neighbors=3"}</code>{" by default. They add a little noise to continuous columns to break ties, controlled by "}<code>{"random_state"}</code>{", and replace negative estimates by zero, so a returned zero does not show independence. With the default "}<code>{"discrete_"}<wbr />{"features="}<wbr />{"'auto'"}</code>{", dense inputs are treated as continuous; treating a categorical column as continuous, or the reverse, gives wrong answers. For comparing clusterings, raw MI grows with the number of clusters; normalized MI rescales it and adjusted MI also corrects for chance agreement ("}<a href={'/learn/topic/clustering-evaluation-validation-silhouette-ari-nmi'}>{"Clustering Evaluation"}</a>{"). An MI feature score is also not an information-bottleneck optimizer, which needs the encoder and iteration of section 6."}</Prose>

<H3>{"Deeper: calibrate a plug-in estimate with the G test"}</H3>

<Prose>{"The plug-in estimate has an exact link to a classical test. Its value in nats, multiplied by 2N, is the "}<strong>{"G statistic"}</strong>{" of the log-likelihood-ratio test for independence. For [[30, 10], [10, 30]], 2 × 80 × .130812 = 20.929926. When the variables are independent and the expected count in every cell is not small, G approximately follows a chi-square distribution with (A − 1)(B − 1) degrees of freedom. Since a chi-square variable's mean is its degrees of freedom, the plug-in MI under independence averages about (A − 1)(B − 1)/(2N) nats."}</Prose>

<Drawing id="M55"/>

<Prose>{"Over 4000 independent tables each, the simulated mean matches the approximation closely for 2 × 2 and 4 × 4 tables with 100 draws and for 8 × 8 with 2000 draws. For 8 × 8 with only 100 draws, about 1.6 per cell, the mean is .294 nats against the approximate .245: the chi-square reference itself needs adequate counts. For the 80-observation table, the chi-square reference with one degree of freedom gives p ≈ 4.8 × 10⁻⁶. That is evidence against independence under the sampling assumptions, not a measure of how much information there is."}</Prose>

<Payload file="mi_gtest.py" output={false}/>
<Payload file="mi_gtest.stdout.txt" output={true}/>

<Prose>{"The programme computes the plug-in MI, compares 2N × MI with SciPy's "}<code>{"chi2_"}<wbr />{"contingency(..., lambda_=\"log-likelihood\")"}</code>{", and simulates the bias with a fixed seed. Pass "}<code>{"correction=False"}</code>{": SciPy otherwise applies Yates' continuity correction to 2 × 2 tables, and G is no longer exactly 2N × MI."}</Prose>

<H3>{"Inspect an observed law and a deliberate coarsening"}</H3>

<Prose>{"Return to the Palmer penguins records used in Entropy. Here the question is descriptive association, not held-out prediction. Species, island and year are recorded for all 344 penguins; missing body measurements do not remove rows from this calculation."}</Prose>

<Drawing id="M48"/>

<Prose>{"With species rows Adelie, Chinstrap and Gentoo and island columns Biscoe, Dream and Torgersen, the counts are [[44, 56, 52], [0, 68, 0], [124, 0, 0]], and the MI of this empirical law is .750428 bits: Chinstrap and Gentoo each live on one island, Adelie on all three. Merging Dream and Torgersen into “other” gives [[44, 108], [0, 68], [124, 0]], with MI .616057 bits. The .134371-bit loss is a deterministic coarsening of the same empirical law, so it obeys data processing exactly. None of this says that island causes species or that the study is a random census of Antarctic penguins."}</Prose>

<Prose>{"Choosing a year asks a different question: it changes which records define the law. There are 110 records from 2007, 114 from 2008 and 120 from 2009. The conditional information I(species; island | year) weights the within-year values by these frequencies and is .744684 bits; an unweighted average of the three years, .745618, answers a different question. Switching years is not an encoder applied to one fixed law; the coarsening comparison within a chosen year compares like with like."}</Prose>

<Payload file="penguins_information.py" output={false}/>
<Payload file="penguins_information.stdout.txt" output={true}/>

<Prose>{"The reader validates the categorical fields and checks the file's hash. The scalar sum uses integer counts and log differences, and scikit-learn receives the same contingency table. Assertions compare units, confirm that coarsening does not increase the empirical MI and that merging every island gives zero. There is no fitted model or train/test estimate in this descriptive experiment. The data are CC0: the "}<a href={'https://allisonhorst.github.io/palmerpenguins/'}>{"Palmer penguins documentation"}</a>{" describes the dataset and "}<a href={'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0090081'}>{"Gorman, Williams and Fraser"}</a>{" the field study."}</Prose>

<H3>{"Distinguish a critic objective from exact information"}</H3>

<Prose>{"Some training objectives use information without estimating any density, but they still depend on a precise sampling experiment. InfoNCE asks which of several candidates belongs with a context. Draw how the candidates are made before interpreting a score."}</Prose>

<Drawing id="M49"/>

<Prose>{"For a context X, one candidate Y⁺ is drawn from the conditional law p(y|X); the other K − 1 candidates are drawn independently from the marginal p(y). A positive critic f(x, y) scores every candidate, and the positive's normalized score is f(X, Y⁺) / Σⱼ f(X, Yⱼ). In the drawn example with K = 4 and scores 6, 1, 2, 1, that is 6/10 = .6, and its loss is −log₂ .6 = .736966 bits. Averaging the loss over this whole experiment gives the population loss "}<InlineMath>{"L_K"}</InlineMath>{". Negatives drawn from a different law, chosen depending on the positive, or scored by a critic adapted to them, need the argument redone."}</Prose>

<Prose>{"Under the stated experiment, "}<InlineMath>{"I(X;Y)\\ge\\log K-L_K"}</InlineMath>{" in the same log units. The scale shows what that bound can and cannot say."}</Prose>

<Drawing id="M50"/>

<Prose>{"If the population loss were .736966 bits, the bound would be 2 − .736966 = 1.263034 bits. Because "}<InlineMath>{"L_K\\ge0"}</InlineMath>{", the bound can never exceed log₂ 4 = 2 bits, however informative the pair is; the true MI lies somewhere from the bound upward, possibly above 2. A minibatch loss is a random estimate of "}<InlineMath>{"L_K"}</InlineMath>{", and training the critic on the same samples adds selection. A good classification loss is therefore not automatically a measurement of MI."}</Prose>

<Prose>{"Another family, used by MINE, takes a real-valued critic T and the population quantity "}<InlineMath>{"\\mathbb E_{\\rm joint}[T]-\\log\\mathbb E_{\\rm product}[e^T]"}</InlineMath>{", which is at most the KL from the product law under conditions making these expectations finite. The exponential average is sensitive to rare events."}</Prose>

<Drawing id="M51"/>

<Prose>{"In this declared example the product law gives the critic T = 0 with probability .99 and T = 5 in a rare region of probability .01. The population average of exp T is .99 + .01 e⁵ = 2.474132, whose log is .905889 nats. A sample of 50 product-law draws misses the rare region with probability .99⁵⁰ = .605006, and then averages exactly 1, whose log is 0. Such a sample understates the subtracted term by .905889 nats and makes the empirical value look larger than the population one. MINE optimizes a neural critic on objectives of this kind, with its own gradient corrections. Separately, McAllester and Stratos showed that any distribution-free high-confidence lower bound on MI from N samples cannot exceed order log N; estimators that assume more structure, and exact calculations from a known law, are not limited this way."}</Prose>

<Prose>{"Contrastive representation learning builds on these objectives with augmentations, negative sampling and full training loops. The outcome here is narrower: identify the sampling experiment, tell the population bound from a batch score, and say what a reported number measures. For deeper derivations see "}<a href={'https://proceedings.mlr.press/v97/poole19a/poole19a.pdf'}>{"Poole and colleagues"}</a>{" on variational bounds, "}<a href={'https://proceedings.mlr.press/v80/belghazi18a/belghazi18a.pdf'}>{"MINE"}</a>{" on neural critics, and "}<a href={'https://proceedings.mlr.press/v108/mcallester20a/mcallester20a.pdf'}>{"McAllester and Stratos"}</a>{" for the limitation."}</Prose>

<Prose>{"Before trusting any information claim, identify the variables and the population; whether the number is an exact value, a bound or an estimate; its log units and measurement resolution; the assumed factorization and support; and how fitting was separated from evaluation."}</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"10. Practise and connect the next question"}</H2>

<Prose>{"Try each prompt before opening its hint or solution. The tasks ask for calculations, implementations and changed cases. The code files are complete and runnable; the repair file collects reusable exercise functions."}</Prose>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Weight the contexts"}</H3>

<Prose>{"A three-mode sensor reports X = 0, 1 or 2 about a binary alarm Y, with joint rows (.35, .15), (.045, .255) and (.09, .11). Compute both marginals, H(Y|X), I(X;Y) and the most negative pointwise information value with its weighted contribution. A helper averages the three row entropies uniformly: what does it return here, and for which context masses is it right? Keep the three conditional rows and test it with equal masses, then with masses (0, .5, .5)."}</Prose>

<details><summary>Hint</summary><Prose>{"The row totals are (.5, .3, .2) and the column totals (.485, .515). Normalize each row, compute its entropy and weight it by the original row mass. A row with zero mass has no conditional law: skip it rather than averaging it in."}</Prose></details>

<details><summary>Explained solution</summary>
<Prose>{"H(Y) = H₂(.485) ≈ .999351 bits. The conditional rows are (.7, .3), (.15, .85) and (.45, .55), with entropies .881291, .609840 and .992774. Weighted by (.5, .3, .2) they give H(Y|X) ≈ .822152, so MI ≈ .177198 bits. The most negative pointwise value is in cell (1, 0): log₂(.045 / (.3 × .485)) ≈ −1.693022 bits, with weighted contribution about −.076186. Negative local terms do not make the total negative."}</Prose>
<Prose>{"The uniform helper gives each row weight 1/3 and returns .827969, which is wrong for these masses. With equal masses the joint rows become (.233333, .1), (.05, .283333) and (.15, .183333); now .827969 is the correct H(Y|X), and MI is .159169 bits. With masses (0, .5, .5) the first row is empty and has no conditional law. The weighted total is .5 × .609840 + .5 × .992774 = .801307 and MI is .079984 bits, while a uniform mean over the listed rows would still count a row that no longer occurs. "}<code>{"checked_information"}</code>{" returns the weighted total as its second result."}</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. Separate average information from a decision"}</H3>

<Prose>{"A machine runs (Y = 1) only when two independent parts both work: Y = A AND B, with P(A=1) = .6 and P(B=1) = 1/8. Which observation of A increases the uncertainty about Y? Compute H(Y|A), I(A;Y), I(B;Y), I((A,B);Y) and I(A;Y|B). Then find the Bayes decoder that guesses Y from A alone, and its error."}</Prose>

<details><summary>Hint</summary><Prose>{"P(Y=1) = .6 × 1/8 = .075. A = 0 fixes Y; A = 1 leaves Y equal to B. Keep the entropy after each observation separate from their average, and use the chain rule I((A,B);Y) = I(B;Y) + I(A;Y|B)."}</Prose></details>

<details><summary>Explained solution</summary>
<Prose>{"H(Y) = H₂(.075) ≈ .384312 bits. A = 0 fixes Y = 0, entropy 0; A = 1 leaves Y = B with entropy H₂(1/8) ≈ .543564, more than before the observation. Weighted, H(Y|A) = .6 × .543564 ≈ .326139 and I(A;Y) ≈ .058173 bits. In the same way B = 1 leaves Y = A with entropy H₂(.6), so I(B;Y) = .384312 − .125 × H₂(.6) ≈ .262943 bits. The pair determines Y, so I((A,B);Y) = H(Y) ≈ .384312 and I(A;Y|B) ≈ .121369, about twice what A carries alone."}</Prose>
<Prose>{"Even after A = 1 the machine runs only with probability 1/8, so the Bayes decoder guesses Y = 0 for both values of A. Its error is .075, exactly the error of ignoring A. The positive MI is real: a decoder scored by log loss gains from A. It does not promise that the zero–one decision changes."}</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Repair a finite-law implementation"}</H3>

<Prose>{"Write a validated rectangular-joint helper. Diagnose "}<code>{"p*log2(p/(px*py))"}</code>{" on [[1−2e−200, 1e−200], [1e−200, 1e−200], [0, 0]], and diagnose a uniform row-entropy mean. Reject negative, nonfinite and unnormalized inputs. Check transposition, relabelling and splitting one row into two proportional rows."}</Prose>

<details><summary>Hint</summary><Prose>{"Skip zero cells and zero rows before logarithms. Use a difference of logs to avoid an underflowed product. A proportional row split adds an independent refinement inside that row."}</Prose></details>

<details><summary>Explained solution</summary>
<Prose>{"The tiny positive bottom-right cell has positive joint mass while its marginal product underflows to zero, so the ratio form fails; log differences stay finite. In float64, 1 − 2e−200 rounds to 1, and the helper accepts the total within its stated tolerance. Transposition and relabelling preserve MI. Splitting a row into proportional copies keeps its conditional law and leaves MI unchanged. The repair file below supplies the validated calculation and the smaller exercise helpers; it defines functions without running a demonstration."}</Prose>
<Payload file="practice-solutions.py" output={false}/>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Build the preimage groups"}</H3>

<Prose>{"For X uniform on {−2, −1, 0, 1, 2} and Y = X², draw every input-to-group edge for Z₁ = |X| and Z₂ = 1[X > 0]. Compute the covariance of X and Y, each group's label mixture and MI, identify the sufficient representation, and calculate the conditional information lost by Z₂."}</Prose>

<details><summary>Hint</summary><Prose>{"Y takes the values 0, 1 and 4 with probabilities 1/5, 2/5 and 2/5. Z₂ = 0 collects −2, −1 and 0, three different labels; Z₂ = 1 collects 1 and 2."}</Prose></details>

<details><summary>Explained solution</summary>
<Prose>{"E[X] = 0 and E[XY] = E[X³] = 0, so the covariance is zero although Y is a function of X. H(Y) ≈ 1.521928 bits. The magnitude groups {−2, 2}, {−1, 1} and {0} are each label-pure, so Z₁ is sufficient and I(Y;Z₁) = H(Y). The threshold group Z₂ = 0 has mass 3/5 and three equally likely labels, entropy log₂ 3 ≈ 1.584963; the group Z₂ = 1 has mass 2/5 with labels 1 and 4 equally likely, entropy 1. So H(Y|Z₂) ≈ 1.350978 and I(Y;Z₂) ≈ .170951 bits. Because Y is determined by X, the conditional information lost is I(Y;X|Z₂) = H(Y|Z₂) ≈ 1.350978 bits."}</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Compute conditional information"}</H3>

<Prose>{"Implement conditional MI from joint context layers. Use context 0 table (.375, 0; 0, .375), context 1 table (.0625, .0625; .0625, .0625) and an optional zero layer. Compare with an unweighted mean and with the common-bit example X = Y = C. Then apply the chain rule to a new law: A is fair, B is independent with P(B=1) = .1, and Y = A XOR B. Find I(A;Y), I(B;Y), I((A,B);Y) and I(A;Y|B), and explain why adding the first two misses information."}</Prose>

<details><summary>Hint</summary><Prose>{"Normalize each positive-mass layer, compute its MI, then weight by the layer's original mass. In the XOR law Y is fair, B is the uncertainty that remains after A, and A determines Y once B is known."}</Prose></details>

<details><summary>Explained solution</summary>
<Prose>{"The context masses are .75 and .25 and their conditional MIs 1 and 0, giving .75 bit; a uniform mean wrongly gives .5. A zero layer contributes nothing. "}<code>{"conditional_information"}</code>{" implements these steps. For X = Y = C the unconditional MI is 1, but every slice is constant, so the conditional MI is 0."}</Prose>
<Prose>{"The answers are 1 − H₂(.1) ≈ .531004, 0, 1 and 1 bit. Adding the individual values gives only .531004. The chain rule decomposes the pair correctly: I(B;Y) + I(A;Y|B) = 0 + 1. What A adds once B is known differs from what A carries alone; the interaction information here is 1 − .531004 = .468996 bit."}</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. Audit a processing claim"}</H3>

<Prose>{"X is a fair bit and the label Y flips it with probability .05. An encoder never changes X = 0 but reports X = 1 as Z = 0 with probability .3, a one-sided channel. Write the eight-cell law from its conditional factors, compute I(Y;X), I(Y;Z) and I(Y;X|Z), and check the loss. Then suppose the encoder also outputs a second reading of the label, flipped independently with probability .2. Compute what that output carries about Y and explain the comparison."}</Prose>

<details><summary>Hint</summary><Prose>{"p(x, y, z) = .5 p(y|x) q(z|x). P(Z = 0) = .5 + .5 × .3, and inside Z = 1 the input must be 1. For the second reading the output is (X, Y₂), where Y₂ depends on Y itself."}</Prose></details>

<details><summary>Explained solution</summary>
<Prose>{"I(Y;X) = 1 − H₂(.05) ≈ .713603 bits. Z = 0 has probability .65 and P(Y=1 | Z=0) = (.025 + .1425)/.65 ≈ .257692; Z = 1 has probability .35 and fixes X = 1, so P(Y=1 | Z=1) = .95. This gives I(Y;Z) ≈ .364652 bits, a loss of .348951 bits, and the same value for I(Y;X|Z): inside Z = 0, the original input still helps."}</Prose>
<Prose>{"With the second reading, I(Y; X, Y₂) ≈ .769686 bits, above I(Y;X). Data processing is not refuted: the output depends on Y beyond X, so p(x,y) q(z|x) no longer describes the experiment and the inequality's premise is gone. A fitted encoder must be evaluated on fresh observations with its fitting randomness handled explicitly."}</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Implement the error partition"}</H3>

<Prose>{"For Z rows (.06, .26, .08) and (.33, .09, .18), implement a Bayes decoder with lowest-index ties and build the wrong-label mass table. Compute Pₑ, H(Y|Z) and the Fano bound. Replace the second row by (.24, .12, .24) and state what changes."}</Prose>

<details><summary>Hint</summary><Prose>{"The rows have masses .4 and .6; normalize each before taking its entropy. The changed row has a tie between labels 0 and 2."}</Prose></details>

<details><summary>Explained solution</summary>
<Prose>{""}<code>{"bayes_error"}</code>{" returns decisions [1, 0], wrong-mass rows (.06, 0, .08) and (0, .09, .18), and Pₑ = .41. H(Y|Z) ≈ 1.355164 bits, below the bound H₂(.41) + .41 log₂ 2 ≈ 1.386500 bits. In the changed row labels 0 and 2 tie at .24, so the lowest-index rule keeps decision 0, the correct mass falls to .26 + .24 = .5 and Pₑ = .5. Then H(Y|Z) ≈ 1.424716 and the bound is H₂(.5) + .5 = 1.5 bits. Using log₂ 3 instead of log₂ 2 in the first case gives 1.626335, a weaker statement, not Fano's. For a binary Bayes decoder Pₑ ≤ .5, which matters before inverting binary entropy on its increasing branch."}</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. Change the task before choosing the encoder"}</H3>

<Prose>{"Keep the four signal/nuisance inputs but change the target first: Y copies S with flip probability .05. Compute the relevance of each deterministic encoder, then the objectives of constant, keep S, keep N and keep both at β = 1 and β = 1.5. At which β does keep S overtake the constant? Finally corrupt keep S with an independent flip of .15 and compare its rate, relevance and objective with keep S at β = 1.5 and β = 4."}</Prose>

<details><summary>Hint</summary><Prose>{"The rates do not depend on the target: 0, 1, 1 and 2 bits. Relevance must be recomputed under the new label law. For the corrupted encoder, rate is H(Z) − H(Z|X), and Y and Z disagree when exactly one of the two flips happens."}</Prose></details>

<details><summary>Explained solution</summary>
<Prose>{"Keep S and keep both have relevance 1 − H₂(.05) ≈ .713603 bits; constant and keep N have 0. At β = 1 the objectives are 0, .286397, 1 and 1.286397, so the constant is best. At β = 1.5 they are 0, −.070405, 1 and .929595, and keep S is best of the four. Keep S overtakes the constant at β = 1/.713603 ≈ 1.401339."}</Prose>
<Prose>{"The corrupted encoder has rate 1 − H₂(.15) ≈ .390160, disagreement .05 × .85 + .95 × .15 = .185 and relevance 1 − H₂(.185) ≈ .309106. At β = 1.5 its objective ≈ −.073499 is lower than keep S's −.070405: a stochastic encoder beats every deterministic candidate listed. At β = 4 keep S wins, −1.854412 against −.846265. Nuisance status and the best encoder both depend on the task and on β, so changing the label means recomputing the joint law before comparing encoders."}</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"9. Repair an update"}</H3>

<Prose>{"Implement a two-codeword Gibbs update for r = (.4, .6), β = 1.5 and distortions (.2, .9) nats. Compute the row, compare common log-weight offsets 0 and −1000, and diagnose a version that uses powers of 2 instead of exp with these nat distortions. Explain why zero reference probability needs an explicit policy."}</Prose>

<details><summary>Hint</summary><Prose>{"Form r(z) exp(−βd), then subtract the largest log weight before exponentiating. A common additive offset changes no normalized ratio; changing the exponential base changes the weights themselves."}</Prose></details>

<details><summary>Explained solution</summary>
<Prose>{"The weights are .4 exp(−.3) ≈ .296327 and .6 exp(−1.35) ≈ .155544, with total .451871, so the row is ≈ (.655778, .344222). "}<code>{"gibbs_row([.4, .6], [.2, .9], 1.5)"}</code>{" produces it, and an offset of −1000 preserves it within roundoff, whereas unshifted exponentials of very negative log weights can both underflow and give 0/0. Base-2 weights with nat distortions give (.579894, .420106): a different, less selective encoder, not merely a change of units. A codeword with zero reference probability is excluded by this formula. The helper rejects it explicitly; adding an epsilon would change the optimization problem."}</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"10. Diagnose an optimization result"}</H3>

<Prose>{"For a fixed nonuniform source and encoder, verify the free-energy identity with mismatched r and w and identify each block-minimizing update. Then build the changed-task experiment with fair independent X = (S, N), label flip .2 and β = 4: compare constant, keep S and keep both, and run 40 updates from informative and symmetric starts. Explain why an unchanged constant encoder need not be optimal."}</Prose>

<details><summary>Hint</summary><Prose>{"Compute every term from the same joint law and log base. Use label rows (.8, .2) twice, then (.2, .8) twice; validate encoder row sums and check that the objective never increases. Compare explicit candidates before interpreting the optimizer."}</Prose></details>

<details><summary>Explained solution</summary>
<Prose>{"Form p(z), p(y|z), R, T and I(X;Y) from p(x,y) q(z|x). Evaluate F directly and compare it with "}<InlineMath>{"J+\\beta I(X;Y)+D_{\\rm KL}(p(z)\\Vert r)+\\beta\\sum_z p(z)\\,D_{\\rm KL}(p(y\\mid z)\\Vert w)"}</InlineMath>{". Matching r and w removes their terms; holding them fixed gives the Gibbs row update. These are block minimizations, not a proof of joint convexity, and identical codeword decoders keep symmetric rows unchanged."}</Prose>
<Prose>{"The constant, keep S and keep both objectives are 0, −.112288 and .887712. The informative start after 40 updates reaches rate .698380, relevance .218212 and J = −.174466, with P(Z=1 | X) ≈ .053630 for the first two inputs and ≈ .946370 for the last two. The symmetric start stays at rate = relevance = J = 0. These are checked results for the stated starts and a finite run (to about 10⁻⁵, row sums within 10⁻¹², no objective increase beyond roundoff): an improved stochastic encoder and an inferior stationary start, not the global optimum over every encoder."}</Prose>
<Prose>{"The complete solution runs both starts."}</Prose>
<Payload file="mi_changed_task.py" output={false}/>
<Payload file="mi_changed_task.stdout.txt" output={true}/>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"11. Interpret a variational improvement"}</H3>

<Prose>{"Suppose the true rate is .6 bits, relevance .4 bits, reference mismatch .2 bits and decoder mismatch .1 bits. Find the variational bounds and the objective gap at β = 3. Hold the encoder and decoder fixed while moving only the reference towards the true marginal: what can change, and does a lower upper objective prove lower true MI? Rewrite U + βC in prediction-plus-penalty form and handle β = 0."}</Prose>

<details><summary>Hint</summary><Prose>{"Reference mismatch adds to rate; decoder mismatch subtracts from relevance. The true joint law does not change when only an auxiliary does. Dividing by β needs β > 0."}</Prose></details>

<details><summary>Explained solution</summary>
<Prose>{"The upper rate is .8 and the lower relevance .3. The true J = .6 − 3 × .4 = −.6, while the upper objective is .8 − 3 × .3 = −.1; the gap is .5 = .2 + 3 × .1. Moving only the reference changes the rate gap and U, but leaves R, T and the decoder gap fixed, so a tighter objective need not mean any change in true MI. For β > 0, dividing U + βC by β gives C + (1/β)U; comparing with J also accounts for the constant H(Y). At β = 0 the division is undefined and the objective is rate only."}</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"12. Differentiate one VIB row"}</H3>

<Prose>{"Implement row 0's contribution to the six-parameter gradient using the declared batch, then average all four rows. Diagnose using σ where σ² belongs in the Gaussian KL, a negative KL penalty, and a sum instead of a mean. Recompute row 0 at λ = 0 and at λ = .4; then change its signal input from 0 to 1 while keeping its label and noise."}</Prose>

<details><summary>Hint</summary><Prose>{"Use "}<InlineMath>{"g=\\sigma(\\ell)-y"}</InlineMath>{" (the sigmoid of the logit minus the label), "}<InlineMath>{"g_\\mu=ug+\\lambda\\mu"}</InlineMath>{", and the separate noise path through d = log σ. Recompute μ, z and ℓ after changing an input."}</Prose></details>

<details><summary>Explained solution</summary>
<Prose>{"The "}<code>{"hand"}</code>{" function in "}<code>{"gaussian_vib_step.py"}</code>{" is the executable solution: call it with a one-row list for that row's contribution, or with all rows for the mean. For row 0, μ = −.4, z = −1.1, ℓ = −1.41 and g = sigmoid(−1.41). At λ = 0 the μ derivative is 1.1g; at λ = .4 it is 1.1g − .16, while the d-derivative's KL part changes from 0 to .4 × (.49 − 1) = −.204. The a and b gradients are zero for this row because both inputs are 0. With S = 1, recompute μ = .4, z = −.3 and ℓ = −.53; the a derivative then equals the μ derivative. A negative penalty rewards moving away from the reference; replacing variance by standard deviation is simply a different, wrong formula. Summing instead of averaging multiplies every contribution by 4 and changes the effective step size."}</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"13. State the random variables and resolution"}</H3>

<Prose>{"Let X and E be independent standard normals and Z = 3X + E. Compute I(X;Z), then compare Z with Z′ = Z/1000, tracing the event −1 ≤ Z ≤ 2 into the new units. Next remove the noise and compare the exact X with Q, the index of the standard-normal quartile that contains X. Finally let A be fair, B independent with P(B=1) = .3, and Z = A XOR B: compare I(Z;A) with I(Z;A|B)."}</Prose>

<details><summary>Hint</summary><Prose>{"Dividing Z by 3 gives X + E/3, a noise standard deviation of 1/3 relative to the signal. The event becomes −.001 ≤ Z′ ≤ .002. Q is a function of X with four equally likely values. In the XOR law, Z is A passed through a flip with probability .3."}</Prose></details>

<details><summary>Explained solution</summary>
<Prose>{"I(X;Z) = ½ log₂(1 + 9) = ½ log₂ 10 ≈ 1.660964 bits, for Z′ as well. Dividing by 1000 makes the density 1000 times narrower and 1000 times taller, so the event keeps its probability, and both finite differential entropies fall by log₂ 1000 ≈ 9.965784 bits, leaving their difference unchanged. The exact X has infinite MI with itself. Q takes four equally likely values and is determined by X, so I(X;Q) = H(Q) = 2 bits: a finite quantizer gives finite information, whatever the dimension. In the XOR law I(Z;A) = 1 − H₂(.3) ≈ .118709 bits, but knowing B makes Z reveal A exactly: I(Z;A|B) = 1 bit. A small marginal value does not bound what is revealed once another variable is known, and an estimated near-zero value is weaker still."}</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"14. Keep counting and validation distinct"}</H3>

<Prose>{"Write a paired-row count helper, shuffle Y with an explicit permutation, and verify both marginals. For categorical integer features, choose the estimator flag and convert units; repeat the relabelling, duplicated-count and zero-category checks, and explain the independent replacement [[2, 4], [3, 6]]. Compare the declared independent eight-category experiment at 20 and 2000 observations, recording the experiment rather than assuming the estimates fall steadily. Compute the G statistic for one of your tables and say what it adds. Finally design feature selection for a neural sensor model with repeated recordings per participant, identifying the leakage and the split required for deployment to new participants."}</Prose>

<details><summary>Hint</summary><Prose>{"A permutation uses every donor exactly once; integer storage does not decide whether a variable is categorical. Record the population, seed, table, estimator and sample size. G is 2N times the plug-in MI in nats. Repeated rows from one participant are not independent evidence about a new participant, and feature selection uses labels."}</Prose></details>

<details><summary>Explained solution</summary>
<Prose>{""}<code>{"paired_counts"}</code>{" builds the count table. A donor permutation keeps row and column totals but can change the joint table and its MI. Use "}<code>{"discrete_features=True"}</code>{" for categorical inputs and divide the nat result by ln 2 for bits. Relabelling, doubling every count and appending an empty category leave the empirical MI unchanged; the replacement table factors into its marginals and has zero MI up to roundoff."}</Prose>
<Prose>{"Record both sample sizes, their tables and MI values, the seed, population, estimator and any shuffle results. The known independent population has MI zero at both sizes; sparse tables can give clearly positive estimates, and a particular larger sample can still fluctuate. G = 2N × MI(nats) turns the estimate into a test statistic with a chi-square reference when the expected counts are adequate; it addresses evidence against independence, not the amount of information or causality."}</Prose>
<Prose>{"Participant or session identity may correlate with training labels, and selecting channels globally can leak held-out labels. Split by participant first. Within each fold, fit preprocessing, binning and MI selection on the training participants only, then evaluate on the held-out participants. Report task performance with its uncertainty and check changed acquisition conditions. Neither a small representation nor a low estimated identity MI replaces this validation."}</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"15. Coarsen the observed table"}</H3>

<Prose>{"From the penguin records, build the species-by-year counts and compute their MI and G statistic. Merge 2008 with 2009 and compute the discarded information with the same denominator. Then compute I(species; year | island) with island weights and compare it with an unweighted average over islands."}</Prose>

<details><summary>Hint</summary><Prose>{"Rows are Adelie, Chinstrap and Gentoo; columns 2007, 2008 and 2009. G is 2N times the plug-in MI in nats, with (3 − 1)(3 − 1) = 4 degrees of freedom. Within each island, normalize its own species-by-year table before weighting by the island's record count."}</Prose></details>

<details><summary>Explained solution</summary>
<Prose>{"The counts are [[50, 50, 52], [26, 18, 24], [34, 46, 44]] for 344 records, with MI ≈ .006822 bits. G = 2 × 344 × .006822 × ln 2 ≈ 3.253108; with 4 degrees of freedom p ≈ .516, so these counts give no evidence against independence of species and study year, although the plug-in MI is positive. Merging 2008 and 2009 gives [[50, 102], [26, 42], [34, 90]] with MI ≈ .005165, discarding .001656 bits of the same empirical law."}</Prose>
<Prose>{"Biscoe has 168 records with within-island MI ≈ .001762 and Dream 124 with ≈ .000603; Torgersen's 52 records are all Adelie, so its MI is exactly zero. Weighted by 168/344, 124/344 and 52/344 these give I(species; year | island) ≈ .001078 bits; the unweighted mean .000788 answers a differently weighted question. The programme's "}<code>{"information"}</code>{" function applies unchanged; "}<code>{"count_table"}</code>{" needs year columns in place of island columns, with the labels and data provenance kept."}</Prose>
</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"16. Audit a critic-based claim"}</H3>

<Prose>{"Draw an InfoNCE candidate set with K = 4. Identify the positive and the three negative sampling laws. Explain what can be concluded from a population loss L₄ and from one trained minibatch score. Diagnose replacing marginal negatives with deliberately easy alternatives."}</Prose>

<details><summary>Hint</summary><Prose>{"The inequality concerns an expectation under one specified candidate-generation experiment."}</Prose></details>

<details><summary>Explained solution</summary>
<Prose>{"The positive is drawn given the context; the other three are independent marginal draws. In base-2 units the population lower bound is 2 − L₄ and cannot exceed 2 bits, while the true MI can. A minibatch score is a random estimate, and fitting the critic on those same samples adds selection. Easy negatives change the experiment, so the old bound's interpretation no longer follows. The distribution-free limitation does not prevent exact calculations or estimation under additional assumptions."}</Prose>
</details></div>

<Prose>{"Before moving on, you should be able to explain one joint-to-conditional calculation, read MI from an information diagram, draw a task-preserving grouping, implement a stable finite update, and tell an exact information value from an auxiliary bound and from an empirical estimate. Then change the question from preserving a label to reconstructing the observation itself."}</Prose>

<Drawing id="M52"/>

<Prose>{"In the squared-sensor example, inputs −1 and 1 have the same label Y = X² and can be merged without losing label information. A decoder asked to reconstruct the signed input cannot recover both from that one group. The next topic, "}<a href={'/learn/path/full-curriculum/rate-distortion-theory'}>{"Rate–Distortion Theory"}</a>{", fixes a reconstruction cost d(x, x̂) and asks what rate supports an acceptable expected distortion. Here the distortion came from conditional label laws; there it is chosen directly, and the coding assumptions that turn rate into bits become part of the question."}</Prose></section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning" data-lesson-resource-list=""><H2>{"Further learning"}</H2>

<ul><li><a href={'https://sites.stat.columbia.edu/liam/teaching/neurostat-spr11/papers/EM/Cover%26Thomas-Ch2.pdf'}>{"Cover and Thomas, chapter 2"}</a>{": the finite identities, the information diagram, data processing, sufficiency and Fano's argument. Work through the mosaics here before reading its compact proofs."}</li><li><a href={'https://www.inference.org.uk/itprnn/book.pdf'}>{"MacKay, Information Theory, Inference, and Learning Algorithms"}</a>{", chapters 8–10: dependent variables with the same bar diagram, a warning about three-variable Venn diagrams, and channel capacity with worked binary channels."}</li><li><a href={'https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/184197ca5d5418da2415d37e929860b9_MIT6_441S16_chapter_2.pdf'}>{"MIT 6.441, Mutual Information"}</a>{": a second treatment organized around channels and probability measures, useful for the Gaussian and singular examples."}</li><li><a href={'https://arxiv.org/html/physics/0004057'}>{"The Information Bottleneck Method"}</a>{", section 3: the predictive distortion and the alternating equations. Read its annealing discussion with section 6's distinction between block minimization and global optimality in mind."}</li><li><a href={'https://arxiv.org/html/1612.00410v7'}>{"Deep Variational Information Bottleneck"}</a>{", section 3: the two bounds and the Gaussian training objective. Translate its compression coefficient to this lesson's relevance weight before comparing formulas."}</li><li><a href={'https://proceedings.mlr.press/v97/poole19a/poole19a.pdf'}>{"On Variational Bounds of Mutual Information"}</a>{", sections 2.1–2.3: population and multisample bounds with their sampling assumptions. "}<a href={'https://arxiv.org/html/1807.03748'}>{"CPC"}</a>{" gives the candidate-classification motivation."}</li><li><a href={'https://arxiv.org/abs/cond-mat/0305641'}>{"Kraskov, Stögbauer and Grassberger, Estimating Mutual Information"}</a>{": the k-nearest-neighbour estimator behind scikit-learn's continuous routes."}</li><li><a href={'https://openreview.net/forum?id=ry_WPG-A-'}>{"Saxe and colleagues, On the Information Bottleneck Theory of Deep Learning"}</a>{" and "}<a href={'https://proceedings.mlr.press/v97/goldfeld19a.html'}>{"Goldfeld and colleagues, Estimating Information Flow in Deep Neural Networks"}</a>{": the evidence behind section 8's information-plane discussion."}</li></ul></section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references" data-lesson-resource-list=""><H2>{"Technical references"}</H2>

<ul><li><a href={'https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mutual_info_score.html'}>{"scikit-learn mutual_info_score"}</a>{" and "}<a href={'https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.mutual_info_classif.html'}>{"mutual_info_classif"}</a>{": count inputs, nat outputs, the discrete/continuous distinction, k-NN defaults and clipping at zero."}</li><li><a href={'https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.chi2_contingency.html'}>{"SciPy chi2_contingency"}</a>{": the log-likelihood option for the G statistic and the continuity correction."}</li><li><a href={'https://docs.pytorch.org/docs/2.14/generated/torch.nn.BCEWithLogitsLoss.html'}>{"PyTorch BCEWithLogitsLoss"}</a>{", "}<a href={'https://docs.pytorch.org/docs/2.14/generated/torch.autograd.grad.html'}>{"autograd.grad"}</a>{" and "}<a href={'https://docs.scipy.org/doc/scipy/reference/optimize.minimize-slsqp.html'}>{"SciPy SLSQP"}</a>{": the reduction, gradient and termination contracts used by the comparison programmes."}</li></ul>

<Prose>{"The small programmes use only Python's standard library. The array, observed-data and G-test programmes also use NumPy, SciPy and scikit-learn, and the Gaussian comparison uses PyTorch on CPU. Save each file under its shown name; keep finite_ib_reference.py beside finite_ib_numpy.py, and penguins.csv with its attribution beside penguins_information.py."}</Prose></section><Prose><a href="/learn-assets/mutual-information/penguins.csv" download>Download penguins.csv</a>{' · '}<a href="/learn-assets/mutual-information/DATA-PROVENANCE.md" download>Data source and attribution</a></Prose></div></InformationProvider>;}
