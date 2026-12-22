import { Code, H2, H3, Prose } from '../../components/content';
import { MathBlock } from '../../components/lesson-labs/RealAnalysisEquation.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import { Checkpoint, LessonIntro, LessonTable, Sources } from '../../components/lesson-labs/LessonElements';
import { RunnableExample } from '../../components/lesson-labs/RunnableExample';
import { BernsteinApproximationLab, CauchyBlockLab, CompletenessBracketLab, DerivativeConvergenceLab, MovingTriangleLab, PowerConvergenceLab, SequenceTailLab, SeriesEndpointLab, TypewriterConvergenceLab } from '../../components/lesson-labs/RealAnalysisLabs.jsx';
import { realAnalysisExamples } from '../real-analysis-examples.js';
import { SequenceAnatomyFigure, NegatedTailFigure, RationalMeshFigure, SupremumCutFigure, NestedIntervalsFigure, MonotoneBoundaryFigure, PairwiseTailFigure, TelescopingTailFigure, SubsequenceSelectionFigure, TailEnvelopeFigure, CauchyCompletenessFigure, PointContinuityFigure, UniformContinuityWitnessFigure, CompactContinuityFigure, IntervalTheoremsFigure, SeriesAnatomyFigure, GeometricTailFigure, AlternatingEnclosureFigure, SeriesIntegralBoundsFigure, AbsoluteTailReorderingFigure, ConvergenceQuantifiersFigure, UniformTubeFigure, MovingPowerWitnessFigure, UniformCauchyFigure, ContinuousLimitObstructionFigure, TriangleNormsFigure, MissedGridPeakFigure, JumpObstructionFigure, ThreeErrorSegmentsFigure, DarbouxGapFigure, FiniteIntervalErrorFigure, InfiniteEscapeFigure, DerivativeOffsetFigure, DerivativeAnchorFigure, SmoothCornerFigure, FunctionSeriesMajorantFigure, InteriorRadiusFigure, SmoothNonanalyticFigure, BernsteinMultiplyAddFigure, BernsteinMomentsFigure, LipschitzCertificateFigure, BernsteinNearFarFigure, PolynomialQuestionsFigure, ProbabilityMapsFigure, SameLawCouplingFigure, SummableBadEventsFigure, EscapingExpectationFigure, ExtraMomentFigure, TruncatedErrorFigure, DominatingEnvelopeFigure, ApproximationReportFigure, BPolyConstructionFigure, EvidenceKindsFigure } from '../../components/lesson-labs/RealAnalysisFigures.jsx';
import { realAnalysisBPolyExample } from '../real-analysis-bpoly-example.js';
function AnalysisExample({
  id,
  children
}) {
  const example = realAnalysisExamples.find(entry => entry.id === id);
  return <><Prose><strong>Before running:</strong> {example.question}</Prose><RunnableExample example={example}>{children}</RunnableExample></>;
}
function Practice({
  title,
  question,
  hint,
  children
}) {
  return <section className="analysis-practice"><H3>{title}</H3><Prose>{question}</Prose>
    <details><summary>Get a hint</summary><Prose>{hint}</Prose></details>
    <details><summary>Show explained solution</summary>{children}</details>
  </section>;
}
export default {
  title: 'Real Analysis, Sequences & Modes of Convergence',
  readTime: '~110 min read + 2–3 hours practice',
  hasIntegratedGuide: true,
  content: () => <div className="lesson-flow real-analysis-lesson">
    <LessonIntro prerequisites={<>Use functions and inequalities, the <a href="/learn/path/full-curriculum/sets-logic-relations-proof-techniques?module=math-foundations#4-follow-the-order-of-the-witnesses">quantifier order from Sets &amp; Logic</a>, and <a href="/learn/path/full-curriculum/single-variable-calculus-limits-derivatives-integrals?module=math-foundations">derivatives and integrals from Calculus</a>. Sequences, completeness and the proof tools are introduced here. Section 12 names its additional optional prerequisites.</>} sections={[['1-make-a-promise-about-every-later-estimate', 'An all-tail guarantee'], ['2-explain-why-a-real-limit-exists', 'Completeness and brackets'], ['3-test-convergence-without-knowing-the-limit', 'Subsequences and Cauchy tails'], ['4-turn-local-continuity-into-interval-theorems', 'Continuity and compact intervals'], ['5-treat-an-infinite-sum-as-a-limit', 'Series and tail bounds'], ['6-choose-one-bound-for-an-entire-domain', 'Pointwise versus uniform'], ['7-find-the-error-that-moves-away', 'Moving errors and missed peaks'], ['8-justify-continuity-and-integral-interchanges', 'Valid limit operations'], ['9-control-derivatives-as-well-as-values', 'Derivative convergence'], ['10-build-functions-from-controlled-series', 'Function and power series'], ['11-approximate-a-corner-with-positive-weights', 'A useful polynomial construction'], ['12-optional-bridge-to-probability-convergence', 'Probability modes and tail mass'], ['13-practise-with-changed-claims', 'Independent practice'], ['14-write-a-checkable-approximation-report', 'Capstone and further learning']]}>An approximation looks convincing on a screen. Does it remain accurate at every later step, at every input, or after you integrate or differentiate it? Real analysis turns those different promises into precise statements and explains when they are true. <strong>First pass:</strong> sections 1–3 (sequences, completeness, Cauchy tails), the extreme- and intermediate-value parts of section 4, sections 5–8 (series, pointwise versus uniform convergence, moving errors, limit interchanges) and section 11 (a polynomial approximation with a proved bound). <strong>Second pass:</strong> uniform continuity at the end of section 4, sections 9–10 on derivatives and power series, the blocks marked “Deeper”, and the optional probability bridge in section 12.</LessonIntro>

    <H2>1. Make a promise about every later estimate</H2>
    <Prose>A sequence assigns a value aₙ to each positive integer n. Start with the one-sided family aₙ=3+1/(n+1): n is the index, 3 is the proposed limiting value, and a tail contains every index from one chosen N onward. The arrow means the rule continues beyond the drawn terms.</Prose>
    <SequenceAnatomyFigure />
    <Prose>Read the picture from left to right. The dashed line is L=3, and the shaded band runs from 2.9 to 3.1 starting at N=10. The term a₉=3.1 sits exactly on the band's edge, and every term from index 10 on lies strictly inside it.</Prose>
    <Prose>The numerical question is sharper than “does it look close?” Choose a positive error tolerance ε, read “epsilon.” Can we name an index N after which <em>every</em> estimate stays within that tolerance? At ε=1/10, index 9 has error exactly 1/10, so it fails the strict requirement “less than 1/10.” Index 10 has error 1/11, and every later error is smaller still.</Prose>
    <MathBlock>{String.raw`\begin{gathered}a_n\longrightarrow L\quad\text{means}\\
      \text{for every }\varepsilon>0\text{ there is }N\in\mathbb N\\
      \text{such that every }n\ge N\text{ satisfies}\\
      |a_n-L|<\varepsilon.\end{gathered}`}</MathBlock>
    <Prose>The chosen N may depend on ε and the sequence. It must be fixed before the later index n is selected. This is the same witness-dependency habit used in Sets &amp; Logic: a promise for each requested accuracy must supply one starting point for its entire tail. “Eventually” means all indices from some N onward, not merely infinitely many favorable indices.</Prose>
    <Prose>A sign-changing variant, aₙ=3+(−1)ⁿ/(n+1), returns 2.5, then about 3.333, then 2.75, then 3.2. The alternating sign moves the estimates above and below 3, while the distance from 3 is still exactly 1/(n+1). In the lab below, where must the tail start for each tolerance, and why does the term on the edge of the band not count?</Prose>
    <SequenceTailLab />
    <Prose>At the default, N=9 puts its first term exactly on the edge; moving N to 10 certifies the tail. Then change ε and watch the smallest valid N move with it.</Prose>
    <H3>Prove the guarantee beyond the picture</H3>
    <Prose>Given ε&gt;0, choose N=max(1,⌊1/ε⌋), where ⌊r⌋ is the greatest integer at most r. Then N+1&gt;1/ε. For every n≥N, the error satisfies 1/(n+1)≤1/(N+1)&lt;ε. That one inequality controls an unlimited number of later terms.</Prose>
    <Prose>This division of labour holds throughout the lesson. A drawing or a program shows finitely many terms, inputs or cases and helps you see what is true; an inequality or a counterexample is what proves the statement about all of them. The lesson states this once here rather than after every picture.</Prose>
    <Prose>Negating convergence to a proposed L means choosing one positive tolerance that defeats every proposed tail start: for each N there must still be an n≥N outside that tolerance band. The order is ∃ε₀&gt;0, ∀N, ∃n≥N; the later witness may depend on N.</Prose>
    <NegatedTailFigure />
    <Prose>For aₙ=(−1)ⁿ and the candidate L=1, the band 1±1/2 is drawn shaded. After each dashed start N=4, 8, 12 the next odd index (circled) lands at −1, at distance 2 from L. To rule out every possible limit at once, section 3 uses the incompatible even and odd subsequences.</Prose>
    <Prose>A limit controls the tail. It need not equal any term, need not describe the finite prefix, and need not provide a useful rate until you derive one. A convergent sequence may oscillate; a bounded sequence may fail to converge.</Prose>
    <Prose>The optional programs on this page are complete Python 3 programs. Save each block under its displayed filename and run <Code>python filename.py</Code>. Thirteen of them use only the standard library; section 14 adds a NumPy/SciPy comparison. <Code>Fraction</Code> keeps rational quantities exact, and decimal values from transcendental functions are labelled as numerical.</Prose>
    <Prose><Code>tail_start</Code> computes the first strict tail index for a rational tolerance and checks that index and its predecessor.</Prose>
    <AnalysisExample id="tail-certificate"><Prose>The output also covers the changed tolerances 2/7 and 3/2.</Prose></AnalysisExample>

    <H2>2. Explain why a real limit exists</H2>
    <Prose>A sequence can seem to close in on a number without telling us whether that number belongs to our number system. The key property of the real numbers is that they have no gaps of the relevant kind. To say this precisely, first distinguish a bound from an attained value.</Prose>
    <LessonTable caption="An upper edge need not be a member" headers={['Set', 'Supremum: least upper bound', 'Maximum: attained largest member']} rows={[['(0,1)', '1', 'None'], ['[0,1]', '1', '1'], ['{2,5,7}', '7', '7']]} />
    <Prose>An <strong>upper bound</strong> for a set S is a number at least as large as every member. Its <strong>supremum</strong>, sup S, is the least upper bound: no smaller number is still an upper bound. A <strong>maximum</strong> is a member of S that is at least every other member. A supremum becomes a maximum only when it belongs to S. Lower bounds, the greatest lower bound or <strong>infimum</strong>, and minimum reverse the inequalities.</Prose>
    <Prose>For a concrete cut, consider all nonnegative rational q with q²&lt;2. They are bounded above, but no rational number is their least upper edge.</Prose>
    <SupremumCutFigure />
    <Prose>The cyan row holds rationals whose squares are below 2, such as 7/5 and 141/100; the rose row holds those whose squares exceed 2, such as 71/50. The dashed cut between them is labelled √2≈1.4142: it is the boundary of the cyan set, and no rational sits on it.</Prose>
    <Prose><strong>Completeness of the real numbers</strong> says every nonempty set of real numbers bounded above has a real supremum. This is a property of ℝ, not a consequence of having inspected many decimal digits. The corresponding infimum property follows by negating the set.</Prose>
    <H3>Integers eventually exceed any fixed bound</H3>
    <Prose>If the positive integers had a real upper bound, completeness would give a supremum s. Since s−1 is smaller, some integer m would exceed s−1. But m+1 would then exceed s, contradicting the upper bound. Thus for every real number there is a larger integer. This <strong>Archimedean property</strong> justifies choosing indices large enough for expressions such as 1/n to fall below any positive tolerance.</Prose>
    <Prose>Between two distinct real numbers, a mesh fine enough to fit inside their gap supplies a rational point. On the interval (1.4,1.5), use steps of 1/100.</Prose>
    <RationalMeshFigure />
    <Prose>The open endpoints 1.4 and 1.5 are excluded, and the first mesh point inside is 141/100. In general, choose a denominator q with 1/q smaller than the gap b−a and then p=⌊qa⌋+1; because 1/q&lt;b−a, this gives a&lt;p/q&lt;b.</Prose>
    <H3>A monotone bounded sequence approaches its supremum</H3>
    <Prose>Consider aₙ=1−1/n: the points increase and stay below 1, but none equals 1.</Prose>
    <MonotoneBoundaryFigure />
    <Prose>The dashed line at 1 is the supremum. The lower dashed line is 1−ε for ε=1/5; the first term above it is a₆=5/6, and because the sequence increases, every later term stays between that line and 1.</Prose>
    <Prose>Suppose a₁≤a₂≤… and all terms are bounded above. Let L be the supremum of its values. Given ε&gt;0, L−ε cannot be an upper bound, so some a<sub>N</sub>&gt;L−ε. Monotonicity then gives L−ε&lt;a<sub>N</sub>≤aₙ≤L for every n≥N. Hence |aₙ−L|&lt;ε. This proves convergence. A decreasing sequence bounded below works similarly. The table under the figure shows what fails without either hypothesis.</Prose>
    <Prose>The next lab keeps an exact bracket around √2. Each bisection keeps the half whose endpoint squares still enclose the target. How fast does the guaranteed error shrink, and does the bracket ever lose the root?</Prose>
    <CompletenessBracketLab />
    <Prose>Bisect a few more times: the width halves each step while the endpoint squares keep straddling the target. Try √3 and √5 as well.</Prose>
    <H3>The number between all the brackets</H3>
    <Prose>For √2, start with [1,2]. Bisect and retain a half interval whose endpoint squares enclose 2. The left endpoints increase and the right endpoints decrease; their limits exist by the theorem just proved.</Prose>
    <NestedIntervalsFigure />
    <Prose>Each row is one closed bracket on the same scale from 1 to 2, sitting inside the row above with half its width, 2⁻ᵏ after k bisections. So the two endpoint limits agree at one real number r. Because squaring is continuous, the endpoint inequalities give r²≤2 and 2≤r², hence r²=2. Every bracket contains r, and its midpoint is at distance at most half the width.</Prose>
    <Prose>More generally, nested closed intervals with lengths tending to zero have exactly one common real point: the supremum of their left endpoints lies in every interval, and two distinct points cannot remain inside intervals shorter than their distance. The closed and nested conditions matter. The open intervals (0,1/n) in the lower rows have no common point, even though their lengths shrink to zero.</Prose>
    <Prose>The rational numbers do have a gap here. Suppose √2=p/q in lowest terms. Track the factor 2 through the numerator and the denominator:</Prose>
    <MathBlock>{String.raw`\begin{aligned}
      p^2=2q^2&\;\Rightarrow\;p\text{ even},\ p=2r,\\
      4r^2=2q^2&\;\Rightarrow\;q^2=2r^2\;\Rightarrow\;q\text{ even}.
    \end{aligned}`}</MathBlock>
    <Prose>Both p and q are even, contradicting lowest terms. The rational dyadic endpoints get arbitrarily close together, but their common real limit is not rational. Later, “Cauchy” will name this internal closeness without already knowing the limit.</Prose>
    <Prose><Code>square_root_bracket</Code> bisects with exact fractions and checks after each step that the endpoint squares still enclose the target.</Prose>
    <AnalysisExample id="exact-bracket"><Prose>The widths 1, 1/8 and 1/256 match the brackets after 0, 3 and 8 bisections.</Prose></AnalysisExample>

    <H2>3. Test convergence without knowing the limit</H2>
    <Prose>Three short arguments make limits easier to recognize and use. First, a limit is unique. If L and M were distinct limits, choose ε=|L−M|/3. A sufficiently late aₙ would be within ε of both, so the triangle inequality would imply |L−M|≤|L−aₙ|+|aₙ−M|&lt;2|L−M|/3, an impossibility.</Prose>
    <Prose>Second, every convergent sequence is bounded. Choose a tail with |aₙ−L|&lt;1; that tail lies within [L−1,L+1]. Only finitely many earlier values remain, and a finite list has a largest absolute value. Combining the two bounds controls the whole sequence.</Prose>
    <Prose>Third, a <strong>subsequence</strong> keeps selected terms in their original order: a<sub>n₁</sub>,a<sub>n₂</sub>,… with strictly increasing indices. Every subsequence of a convergent sequence has the same limit, since eventually its indices also exceed any chosen N. For (−1)ⁿ, the even subsequence is constantly 1 and the odd subsequence constantly −1. Unique limits rule out convergence of the original sequence.</Prose>
    <H3>Boundedness still gives a convergent subsequence</H3>
    <Prose>A bounded sequence need not settle, but we can repeatedly halve an interval and keep a half that contains infinitely many of its terms. Here are the first 40 terms of aₙ=(−1)ⁿ+1/n, which bounce between values near −1 and values near 1.</Prose>
    <SubsequenceSelectionFigure />
    <Prose>Follow the rows downward. The first row is the starting interval [−1,2]; its tick marks are the 40 terms. Of its two halves, the amber one is kept and the grey one dropped, with the term counts printed under each. The next row magnifies the kept half to full width and repeats. In the second row only two terms fall in the upper half, so the lower half, which still holds infinitely many terms, is kept. In each row the circled term is the chosen subsequence term, and its index is larger than the one chosen before: n₁=2, n₂=4, n₃=6, n₄=16.</Prose>
    <Prose>The <strong>Bolzano–Weierstrass theorem</strong> says every bounded real sequence has a convergent subsequence. Enclose its values in a closed interval. Of the two closed halves, at least one contains infinitely many indexed terms. Keep such a half and repeat. The intervals are nested and their widths tend to zero, so they determine a common real point. At step k, choose a term in the kth interval whose index exceeds the one previously chosen; infinitely many available indices make this possible. Its distance from the common point is at most the interval width, proving subsequence convergence.</Prose>
    <Prose>A constant or repeated value causes no difficulty: it occurs at different indices, and the selected indices still increase. The theorem does not say every bounded sequence converges. It says one coherent subsequence can be extracted.</Prose>
    <H3>Cauchy means all late terms are close to each other</H3>
    <Prose>Instead of comparing each later term with a known L, compare any two later terms with each other. Small adjacent steps alone do not give this.</Prose>
    <PairwiseTailFigure />
    <Prose>For √n, the step from √16=4 to √17≈4.123 is about 0.12 and shrinks as n grows. But the pair n=16 and 4n=64 sits 4 apart, and in general √(4n)−√n=√n grows. The pairwise closeness must hold for every late pair, not just neighbours:</Prose>
    <MathBlock>{String.raw`\begin{gathered}(a_n)\text{ is Cauchy if}\\
      \forall\varepsilon>0\ \exists N\ \forall m,n\ge N,\\
      |a_m-a_n|<\varepsilon.\end{gathered}`}</MathBlock>
    <Prose>No candidate limit appears in that definition. Convergence implies the Cauchy property: put both late terms within ε/2 of the limit and add the two errors. For the converse, two distances on one value line do the work.</Prose>
    <CauchyCompletenessFigure />
    <Prose>A real Cauchy sequence is bounded: choose a tail within distance 1 of one fixed late term. Bolzano–Weierstrass then supplies a subsequence converging to some real L. Choose a Cauchy tail with pairwise distances below ε/2, then one subsequence term aₙₖ in that tail within ε/2 of L. In the picture, the cyan bracket from aₙ to aₙₖ is the Cauchy distance and the rose bracket from aₙₖ to L is the subsequence distance; together they put every tail term aₙ within ε of L. Thus a real sequence converges exactly when it is Cauchy.</Prose>
    <Prose>The word “real” carries the completeness requirement. Rational approximations to √2 are Cauchy, yet there is no rational limit. More generally, a space is called complete when its Cauchy sequences converge within that space; Functional Analysis develops that idea for functions and operators.</Prose>
    <Prose>Do not replace “all late pairs” with “successive terms.” Harmonic partial sums Hₙ=1+1/2+…+1/n have increments Hₙ₊₁−Hₙ=1/(n+1)→0. Yet H₂ₙ−Hₙ contains n positive terms, each at least 1/(2n). In the lab below, does the whole block from N+1 to 2N ever become small, and what changes for the telescoping terms 1/[k(k+1)]?</Prose>
    <CauchyBlockLab />
    <Prose>For the harmonic terms, every bar stays above the rose line 1/(2N), so the block is at least 1/2 for every N: no tail can make all pairwise gaps small. By contrast, the partial sums of 1/[k(k+1)] telescope to 1−1/(n+1), with an exact remaining tail 1/(n+1).</Prose>
    <Prose>The telescoping identity splits each 1/[k(k+1)] into 1/k−1/(k+1), which is a length on the number line.</Prose>
    <TelescopingTailFigure />
    <Prose>The piece 1/20 runs from 1/5 to 1/4, the piece 1/30 from 1/6 to 1/5, the piece 1/42 from 1/7 to 1/6. Placed side by side they cover 1/7 to 1/4 with no overlap, which is the cancellation: the block for k=4,5,6 is 1/4−1/7. All the pieces from k=4 on cover (0,1/4], so the whole tail after N=3 is exactly 1/4.</Prose>
    <Prose><Code>block_gap</Code> sums the exact block from N+1 to 2N for either family and checks the telescoping identity.</Prose>
    <AnalysisExample id="cauchy-blocks"><Prose>Every harmonic block passes the 1/2 test, while the telescoping blocks shrink.</Prose></AnalysisExample>
    <section className="analysis-depth lesson-teaching-section" data-lesson-teaching=""><h3 className="lesson-teaching-section__title">Deeper: tail envelopes, liminf and limsup</h3>
      <Prose>For a bounded sequence, define u<sub>N</sub>=sup{'{aₙ:n≥N}'} and l<sub>N</sub>=inf{'{aₙ:n≥N}'}. Removing early terms can only decrease u<sub>N</sub> and increase l<sub>N</sub>. Both are bounded, so they have limits. Those limits are the <strong>limit superior</strong> limsup aₙ and <strong>limit inferior</strong> liminf aₙ. They describe the eventual upper and lower edges, not the largest and smallest terms in a finite prefix.</Prose>
      <Prose>For another bounded oscillation, use xₙ=(−1)ⁿ(1+1/n).</Prose>
    <TailEnvelopeFigure />
    <Prose>The dots are the terms. The cyan curve is the supremum of the tail starting at N, set by the first even index in that tail; the rose curve is the tail infimum, set by the first odd index. Removing indices narrows the envelopes toward 1 and −1. For 1/n, the tail infimum is 0 but no term attains it; an envelope need not be a term.</Prose>
    <Prose>If both edges equal L, then sufficiently late terms lie between two bounds close to L, so aₙ→L. Conversely, convergence places every sufficiently late term within any requested distance of L, forcing both edges to L. For (−1)ⁿ+1/n, the eventual edges are −1 and 1; the shrinking perturbation does not remove the persistent oscillation. For unbounded sequences, tail suprema and infima may be extended values ±∞; ordinary arithmetic involving those values needs separate care.</Prose>
    </section>

    <H2>4. Turn local continuity into interval theorems</H2>
    <Prose>A function is continuous at a when nearby inputs in its domain have values approaching f(a). The ε–δ definition chooses an input radius δ after a requested output tolerance ε. An equivalent test is <strong>sequential continuity</strong>: whenever xₙ in the domain tends to a, f(xₙ) tends to f(a).</Prose>
    <Prose>At x₀=1, continuity of x² turns an input window into an output tolerance.</Prose>
    <PointContinuityFigure />
    <Prose>The vertical rose strip is the input window |x−1|&lt;0.1; the horizontal cyan band is the output tolerance 1±0.3. Over the strip, the curve stays inside the band. The algebra says why: |x²−1|=|x−1||x+1|, and restricting the input distance below 1 bounds |x+1| by 3, so δ=min(1,ε/3) is sufficient. For ε=0.3 that gives δ=0.1.</Prose>
    <Prose>Continuity implies the sequential test directly: eventually xₙ enters the chosen δ-neighbourhood. For the reverse direction, suppose continuity fails. Some fixed ε₀&gt;0 then defeats every δ. For each n, choose an input xₙ within 1/n of a whose output differs from f(a) by at least ε₀. These inputs converge to a, while their outputs fail to converge to f(a), contradicting sequential continuity.</Prose>
    <H3>Why a continuous function on a closed bounded interval attains its extremes</H3>
    <Prose>On a closed bounded interval, continuity supports two different existence claims: an extreme value is attained, and an intermediate output cannot be skipped. Before the proofs, compare four curves and find the hypothesis that fails in each of the last two.</Prose>
    <IntervalTheoremsFigure />
    <Prose>x² on [0,2] crosses the dashed height 2 at √2; the sine arch on [0,1] reaches its maximum 1 at 1/2 and its minimum 0 at both ends. The step jumps past the height 1/2, so continuity fails; 1/x on [1,∞) approaches 0 without reaching it, so boundedness of the domain fails.</Prose>
    <Prose>First prove boundedness. If |f| were unbounded on [a,b], choose xₙ with |f(xₙ)|&gt;n. A subsequence of these inputs converges to some c in [a,b]: boundedness supplies the subsequence and closedness retains its limit. Continuity says the corresponding outputs converge to the finite value f(c), contradicting their growing magnitudes.</Prose>
    <Prose>Now let M=sup f([a,b]). For each n choose xₙ with f(xₙ)&gt;M−1/n. Again a subsequence converges to c in [a,b]; continuity and the inequalities give f(c)=M. Thus the maximum is attained. Apply the same argument to −f for the minimum. This is the <strong>extreme value theorem</strong>, whose existence guarantee supported the optimization calculations in Calculus.</Prose>
    <H3>Why a continuous function cannot skip an intermediate value</H3>
    <Prose>Assume f(a)&lt;y&lt;f(b); equality with an endpoint is immediate, and reversed inequalities can be handled by −f. Let S be the points x in [a,b] with f(x)≤y, and let c=sup S. This set is nonempty and bounded. If f(c)&lt;y, continuity gives points just to the right of c still below y, contradicting the supremum. Here c&lt;b because f(b)&gt;y. If f(c)&gt;y, continuity gives a whole neighbourhood of c above y; then a point slightly left of c would already be an upper bound for S, again a contradiction. Here c&gt;a because f(a)&lt;y. Therefore f(c)=y. This proves the <strong>intermediate value theorem</strong>.</Prose>
    <Prose>These hypotheses are sufficient, not necessary for every individual function to have an extremum. The function x on (0,1) has a supremum but no maximum, and 1/x on (0,1] is unbounded.</Prose>
    <H3>Uniform continuity changes which input is chosen first</H3>
    <Prose>For uniform continuity, one input radius must work for every pair in the domain. Under x², compare x=n and y=n+1/n.</Prose>
    <UniformContinuityWitnessFigure />
    <Prose>In the upper panel the pair sits far out on the curve near x=16. The lower, magnified panel shows the input gap 1/16 and the output gap of about 2.004: the inputs are close, the outputs are not, and moving further out makes the inputs closer still while the output gap stays above 2.</Prose>
    <Prose>Ordinary continuity allows δ to depend on both ε and the base point a. <strong>Uniform continuity</strong> on a domain asks for one δ for every pair of domain points: |x−y|&lt;δ must imply |f(x)−f(y)|&lt;ε. The x² example on [0,2] has |x²−y²|=|x−y||x+y|≤4|x−y|, so δ=ε/4 works. On all of ℝ, x=n and y=n+1/n get arbitrarily close while their output difference is 2+1/n², so no common δ works for, say, ε=1.</Prose>
    <Prose>A compact interval prevents the offending input pairs from escaping. The cover picture shows the common control that compactness supplies.</Prose>
    <CompactContinuityFigure />
    <Prose>Each grey bar is a full neighbourhood of radius r=0.21 around a centre, chosen from continuity there; its cyan half has radius r/2, and the six halves cover [0,1]. In the expanded row, x lies in the half around 0.4 and y is within r/2 of x, so y is still within r of 0.4: both lie in one full neighbourhood. With finitely many neighbourhoods, the smallest half-radius is a positive margin that works everywhere.</Prose>
    <Prose>A subsequence proof gives the same conclusion: every continuous function on [a,b] is uniformly continuous. Otherwise some ε₀&gt;0 would allow pairs xₙ,yₙ with |xₙ−yₙ|&lt;1/n but |f(xₙ)−f(yₙ)|≥ε₀. A convergent subsequence x<sub>nₖ</sub>→c exists in the interval. Its paired y<sub>nₖ</sub> also approaches c, so continuity makes the output difference approach zero—a contradiction. This compact-interval conclusion will let one polynomial approximation work across a whole domain.</Prose>
    <Checkpoint prompt="A function is continuous at every real input. May its input radius for a requested error depend on the base point? Does continuity alone give one radius across the whole real line?"><Prose>Yes, the radius may depend on the base point. No, continuity alone does not give a common radius on ℝ; x² is the counterexample above. This is uniform continuity of one function, a different question from uniform convergence of a sequence of functions.</Prose></Checkpoint>
    <H2>5. Treat an infinite sum as a limit</H2>
    <Prose>For a concrete series, add the lengths 1/2,1/4,1/8,… .</Prose>
    <SeriesAnatomyFigure />
    <Prose>The bars are the terms. Laid end to end in the strip below them, the first five reach the partial sum S₅=31/32, and the rose piece is the remaining tail 1/32. Terms, partial sums and remainders are three distinct objects.</Prose>
    <Prose>The expression a₁+a₂+… is not a command that finishes adding infinitely many numbers. It describes the limit, if one exists, of the finite <strong>partial sums</strong> Sₙ=∑ₖ₌₁ⁿaₖ. We say the series ∑aₖ converges when this sequence of partial sums has a finite limit.</Prose>
    <Prose>Cauchy completeness gives an exact test: every sufficiently late finite tail ∑ₖ₌ₙ₊₁ᵐaₖ must have small absolute value, uniformly over m&gt;n. In particular, convergence requires aₙ=Sₙ−Sₙ₋₁→0. That requirement is not sufficient: harmonic terms 1/n approach zero while their sums diverge, as the block argument already showed.</Prose>
    <H3>Get a tail from a finite identity</H3>
    <Prose>Start a geometric series at k=0 with ratio r=1/4. Its partial sums climb a staircase toward a limit.</Prose>
    <GeometricTailFigure />
    <Prose>Each step is one partial sum Sₙ, and the dashed line is the limit 4/3. The rose gap above each step is the exact tail: 1/3 after S₀, then 1/12, 1/48, 1/192. The ruler below magnifies the region just under 4/3. After n=4 the tail 1/768 still reaches past the tolerance edge 1/1000; after n=5 the tail 1/3072 falls inside it. The tail values come from a finite identity: multiply the sum by r and subtract to cancel matching terms.</Prose>
    <MathBlock>{String.raw`\begin{aligned}
      S_n&=1+r+\cdots+r^n,\\
      (1-r)S_n&=1-r^{n+1},\\
      S_n&=\frac{1-r^{n+1}}{1-r}\quad(r\ne1).
    \end{aligned}`}</MathBlock>
    <Prose>For |r|&lt;1, the power rⁿ⁺¹ tends to zero, so the geometric sum converges to 1/(1−r). Its signed remaining tail is rⁿ⁺¹/(1−r). The absolute-value estimate |r|ⁿ⁺¹/(1−|r|) also works and is useful when signs vary. For r=1, Sₙ=n+1 diverges. At r=−1 the terms fail to approach zero, and for |r|&gt;1 their magnitudes grow. The domain is part of the answer.</Prose>
    <H3>Comparison, absolute convergence and tests with an inconclusive boundary</H3>
    <Prose>For nonnegative terms, partial sums increase. An upper bound on them therefore proves convergence by monotone completeness. If 0≤aₙ≤bₙ eventually and ∑bₙ converges, comparison bounds the late partial sums of ∑aₙ; a finite initial prefix cannot change convergence. Conversely, a lower bound by a divergent positive series proves divergence.</Prose>
    <Prose>For decreasing terms, rectangles bracket the tail by integrals. Take 1/k² and the tail after N=4.</Prose>
    <SeriesIntegralBoundsFigure />
    <Prose>In the upper panel, the rectangle for term k sits on [k,k+1] and reaches above the curve, so the tail is at least the area under 1/x² from 5, which is 1/5. In the lower panel the same rectangles sit on [k−1,k] and fit under the curve, so the tail is at most the area from 4, which is 1/4. In general, 1/(N+1)≤tail≤1/N.</Prose>
    <Prose>For p&gt;1, the decreasing curve x⁻ᵖ gives ∑ₖ₌ₙ₊₁∞k⁻ᵖ≤∫ₙ∞x⁻ᵖdx=n¹⁻ᵖ/(p−1). This proves convergence of the p-series and gives a usable tail. If 0&lt;p≤1, its terms are at least harmonic terms, so it diverges; for p≤0 the terms do not even tend to zero.</Prose>
    <Prose>A series converges <strong>absolutely</strong> when ∑|aₙ| converges. Then every signed tail has magnitude at most the corresponding absolute tail, making the original partial sums Cauchy. A convergent series that is not absolutely convergent is <strong>conditionally convergent</strong>.</Prose>
    <LessonTable caption="Tests are statements with hypotheses and a boundary case" headers={['Test', 'Why it works', 'What remains undecided']} rows={[['Ratio: |aₙ₊₁/aₙ|→q, with eventually nonzero denominators', 'q<1 gives an eventual geometric upper bound; q>1 prevents terms tending to zero', 'q=1: harmonic and 1/n² behave differently'], ['Root: L=limsup |aₙ|¹⁄ⁿ', 'L<1 gives an eventual geometric bound; L>1 gives infinitely many large terms', 'L=1 needs another argument'], ['Alternating: (−1)ⁿ⁺¹bₙ, with bₙ≥0 decreasing to zero', 'Even and odd partial sums bracket a common limit', 'Merely alternating signs without the magnitude conditions is insufficient']]} />
    <Prose>For the root test, limsup means the limit of the nonincreasing tail suprema, allowing +∞ for a nonnegative unbounded sequence. If L&lt;1, choose q with L&lt;q&lt;1; eventually |aₙ|¹⁄ⁿ&lt;q, so |aₙ|&lt;qⁿ. If L&gt;1, choose 1&lt;q&lt;L; infinitely many terms satisfy |aₙ|&gt;qⁿ and cannot tend to zero. The ratio test obtains its geometric comparison by multiplying the eventual ratio inequality. Neither argument resolves equality with 1.</Prose>
    <H3>Alternation can supply a useful bracket</H3>
    <Prose>Pair the alternating harmonic increments 1−1/2+1/3−… and look at consecutive partial sums.</Prose>
    <AlternatingEnclosureFigure />
    <Prose>Each row runs from an even partial sum S<sub>N</sub> up to the next odd one S<sub>N+1</sub>. The rows shrink, each sits inside the one above, and every one contains the dashed value log 2. The bracket width is the next term, 1/(N+1).</Prose>
    <Prose>For decreasing nonnegative bₙ→0, the even partial sums of b₁−b₂+b₃−… increase and the odd partial sums decrease. Pair neighbouring terms to see both monotonicities; each even sum is below each later odd bound. Their difference is a single bₙ tending to zero, so completeness gives one common limit. A partial sum's error is at most the magnitude of the next term. This requires decreasing nonnegative magnitudes, not merely alternating signs.</Prose>
    <Prose>The alternating harmonic series has this guarantee even though the sum of its absolute values diverges. Its limit can be identified without integrating an infinite series. For an integer N≥1, define S<sub>N</sub>=1−1/2+⋯+(−1)ᴺ⁻¹/N. The finite geometric identity on 0≤t≤1 gives 1−t+⋯+(−t)ᴺ⁻¹=[1−(−t)ᴺ]/(1+t). Integrate this finite sum term by term; each power contributes its reciprocal index.</Prose>
    <MathBlock>{String.raw`\begin{aligned}
      S_N&=\int_0^1\frac{1-(-t)^N}{1+t}\,dt,\\
      \log 2-S_N&=\int_0^1\frac{(-t)^N}{1+t}\,dt,\\
      |\log 2-S_N|&\le\int_0^1 t^N\,dt=\frac{1}{N+1}\longrightarrow0.
    \end{aligned}`}</MathBlock>
    <Prose>Here ∫₀¹1/(1+t)dt=log 2 follows from the logarithm antiderivative taught in Calculus. The denominator 1+t≥1 bounds the remainder. Thus these partial sums converge to log 2.</Prose>
    <Prose><Code>geometric_partial</Code> sums a geometric series exactly and compares its exact tail with the absolute-tail estimate; the last lines bracket the alternating harmonic limit by two consecutive partial sums.</Prose>
    <AnalysisExample id="series-bounds"><Prose>With the negative ratio −2/3, the signed tail 128/3645 is smaller than the absolute estimate 128/729.</Prose></AnalysisExample>
    <section className="analysis-depth lesson-teaching-section" data-lesson-teaching=""><h3 className="lesson-teaching-section__title">Deeper: finite reordering versus an infinite rearrangement</h3>
      <Prose>Every permutation of a fixed finite exact sum gives the same value. Floating-point order effects, revisited in <a href="/learn/path/full-curriculum/conditioning-stability-numerical-analysis?module=math-foundations">Conditioning</a>, concern rounding and are a different issue. An infinite rearrangement changes which terms occur in each finite partial sum before a limit is taken.</Prose>
      <Prose>For the alternating harmonic series, both the positive subseries and the magnitudes of the negative subseries diverge: the negative part is half the harmonic series, and the positive part must also diverge since the signed series has a finite limit. To rearrange toward a chosen real target T, add unused positive terms until the sum exceeds T, then unused negative terms until it falls below T, and repeat. Each crossing is possible. Take the next unused term of the required sign each time, so every term is eventually included. The crossing overshoot is at most the last added term, which tends to zero; within each crossing run the partial sums move monotonically between two increasingly close crossings. The rearranged sum therefore converges to T.</Prose>
      <Prose>Absolute convergence prevents this. Take the alternating geometric series 1/2−1/4+1/8−… .</Prose>
    <AbsoluteTailReorderingFigure />
    <Prose>The bars are its first four signed terms, which sum to 5/16. The absolute values of all later terms total 1/16, drawn as the band 5/16±1/16, and the limit 1/3 lies in it. Any rearrangement eventually includes those four terms; everything it adds afterwards can move the sum by at most the absolute tail. Given any allowed error, choose a prefix whose absolute tail is below it: every rearrangement has the same sum.</Prose>
    </section>

    <H2>6. Choose one bound for an entire domain</H2>
    <Prose>Now the nth approximation is a whole function fₙ, not one number. Fixing an input x produces the numerical sequence f₁(x),f₂(x),… . <strong>Pointwise convergence</strong> means this sequence converges to f(x) for each fixed x in the stated domain S. The eventual index is allowed to depend on x. For powers xⁿ, how late must the tail start at different inputs?</Prose>
    <ConvergenceQuantifiersFigure />
    <Prose>Each column is one fixed input, and the shaded part is its safe tail at ε=1/10. The column for x=1/2 is safe from N=4, the one for 99/100 only from N=230. Inputs nearer 1 need ever later starts. (The input x=1 is different: there xⁿ=1 for every n, so its limit is 1.) Uniform convergence instead asks for one N(ε) chosen before any input:</Prose>
    <MathBlock>{String.raw`\begin{gathered}\text{Pointwise:}\\
      \forall x\in S\ \forall\varepsilon>0\ \exists N(x,\varepsilon)\\
      \forall n\ge N:\ |f_n(x)-f(x)|<\varepsilon.\\[4pt]
      \text{Uniform:}\\
      \forall\varepsilon>0\ \exists N(\varepsilon)\\
      \forall x\in S\ \forall n\ge N:\\
      |f_n(x)-f(x)|<\varepsilon.
    \end{gathered}`}</MathBlock>
    <Prose>Geometrically, uniform convergence says that from N on, the whole graph of fₙ lies inside one tube of radius ε around the graph of f.</Prose>
    <UniformTubeFigure />
    <Prose>In both panels the cyan tube is f±ε around the limit f=0, with ε=1/8, and the amber curve is x⁸. On [0,3/4] the whole curve stays in the tube: its largest error is (3/4)⁸≈0.100. On [0,1) the same curve leaves the tube at x≈0.771, and at the moving point 2<sup>−1/8</sup> its error is 1/2. No larger n helps there, because the curve always climbs to near 1 before the right end.</Prose>
    <Prose><strong>Uniform convergence</strong> asks for a single N that works across the entire domain at the requested tolerance. It implies pointwise convergence because a bound working for every x works at any fixed x. The reverse implication fails: different points may keep requiring later starts, with no finite start handling them all.</Prose>
    <Prose>For fₙ(x)=xⁿ on [0,1], every fixed x&lt;1 has xⁿ→0, while fₙ(1)=1 always. The pointwise limit is zero below 1 and one at 1. Removing the endpoint gives the zero limit on [0,1), but it still does not make convergence uniform.</Prose>
    <MathBlock>{String.raw`E_n=\sup_{x\in S}|f_n(x)-f(x)|.`}</MathBlock>
    <Prose>This <strong>supremum error</strong> measures the worst domain-wide error, whether or not a point attains it. Uniform convergence is equivalent to Eₙ→0: a small supremum bounds every point, and a uniform ε/2 bound forces Eₙ≤ε/2&lt;ε. The extra factor avoids confusing “every value is below ε” with “the supremum must be strictly below ε.” For xⁿ on [0,1), Eₙ=1 is unattained; on [0,1] the limiting value at 1 changes, but the error still approaches 1 from the left.</Prose>
    <Prose>The lab draws the same tube around the limit. On which of the three domains can some n put the whole curve inside it? The cyan bracket is the error at a fixed input, the rose bracket the error at the moving witness.</Prose>
    <PowerConvergenceLab />
    <Prose>Raise n on [0,1] or [0,1): the cyan error at the fixed input collapses, but the rose witness error stays 1/2. On [0,3/4] the curve enters the tube from n=8 on.</Prose>
    <H3>Work through the domain, including its endpoints</H3>
    <Prose>Compare one fixed input with the moving input xₙ=2<sup>−1/n</sup>, which is always strictly below 1 and has nth power exactly 1/2.</Prose>
    <MovingPowerWitnessFigure />
    <Prose>In the upper panel, the dashed cyan line at x=1/2 meets x⁴, x¹⁶ and x⁶⁴ at heights that drop toward 0. The rose points, one on each curve, all sit at height 1/2. The magnified lower panel shows that they crowd toward 1 as n grows: x₄, x₁₆, x₆₄.</Prose>
    <Prose>To refute uniform convergence, fix ε₀=1/4. For any proposed N≥1, take n=N and x=2⁻¹⁄ⁿ, which lies strictly below 1. Then f(x)=0 and fₙ(x)=1/2≥ε₀. This is a valid counterexample after every proposed common starting index. The input moves with n; pointwise convergence never promised control for this moving choice.</Prose>
    <Prose>On a smaller domain [0,r] with a fixed r&lt;1, every error is at most rⁿ. The same geometric-decay argument gives one N for all x. For example r=3/4 gives sup error (3/4)ⁿ. The restriction must be fixed: choosing a new rₙ approaching 1 can destroy the common bound.</Prose>
    <Prose>The functions themselves need not be bounded for their <em>difference</em> to have a finite supremum. On ℝ, fₙ(x)=x+1/n converges uniformly to f(x)=x with error 1/n, although both are unbounded. If an early difference is unbounded, its extended supremum is +∞; convergence concerns the eventual errors.</Prose>
    <Prose>The uniform Cauchy question compares every pair of late functions at every input in one common domain.</Prose>
    <UniformCauchyFigure />
    <Prose>The lines f₁₀=x+1/10 and f₂₀=x+1/20 differ by exactly 1/20 at every x, and the shaded band between f and f₁₀ has the same width everywhere: one bound for the whole domain. There is a uniform Cauchy test: for every ε&gt;0, choose N so that |fₘ(x)−fₙ(x)|&lt;ε for all m,n≥N and every x in one common domain. At each fixed x, real completeness supplies a limit. Use ε/2 in the common pair bound and pass m→∞ to get |f(x)−fₙ(x)|≤ε/2&lt;ε, preserving the needed strict margin. Conversely, uniform convergence puts both functions within ε/2 of the same limit. Thus uniform Cauchy and uniform convergence are equivalent for real-valued functions.</Prose>
    <Prose>The continuity of the limit gives another diagnostic.</Prose>
    <ContinuousLimitObstructionFigure />
    <Prose>Every xⁿ is continuous, but the limit on [0,1] is 0 for x&lt;1 and jumps to 1 at x=1: the open circle at height 0 and the filled one at height 1. Section 8 proves that a uniform limit of continuous functions is continuous, so this jump alone rules out uniform convergence on [0,1].</Prose>
    <Prose>The program evaluates the fixed input 3/4 exactly and the moving input with a floating root; the identity (2⁻¹⁄ⁿ)ⁿ=1/2 is what holds for every n.</Prose>
    <AnalysisExample id="power-witness"><Prose>The fixed-input values fall quickly, the moving witness stays at 0.5, and the exact compact-domain bound is (3/4)ⁿ.</Prose></AnalysisExample>

    <H2>7. Find the error that moves away</H2>
    <Prose>A pointwise limit can miss a moving concentration of error. Use a continuous triangle on [0,1], for integer n≥2:</Prose>
    <MathBlock>{String.raw`T_n(x)=\max\{1-|nx-1|,0\}.`}</MathBlock>
    <Prose>It rises from zero at x=0 to height 1 at x=1/n, then falls to zero at x=2/n and remains zero afterward. Its support shrinks toward zero. At x=0 its value is always zero; at any fixed x&gt;0, eventually nx≥2 and its value is zero. Thus Tₙ→0 pointwise everywhere.</Prose>
    <Prose>Now let the height be a nonnegative h, and measure the error three ways.</Prose>
    <TriangleNormsFigure />
    <Prose>For n=8 and h=2, the peak at x=1/8 is the supremum error 2. The shaded area is the <strong>L¹ error</strong>, the integral of absolute error: half the base 2/n times the height, h/n=1/4. Squaring the height before integrating gives the squared <strong>L² error</strong>; with u=nx the two sides contribute equal integrals, so ∫₀¹(hTₙ)²dx=(2h²/n)∫₀¹u²du=2h²/(3n), which is 1/3 here. The L² error is its square root.</Prose>
    <LessonTable caption="Three triangles, three limiting stories" headers={['Height hₙ', 'Supremum error', 'L¹ error', 'Squared L² error']} rows={[['1', '1', '1/n', '2/(3n)'], ['n', 'n', '1', '2n/3'], ['1/n', '1/n', '1/n²', '2/(3n³)']]} />
    <Prose>The unit-height triangle has L² error tending to zero while supremum error remains 1. The unit-area triangle nTₙ converges pointwise to zero while every integral stays 1. The shrinking-height triangle Tₙ/n converges uniformly.</Prose>
    <Prose>Sampling adds another failure. A grid with m equal intervals has first positive sample at 1/m. In the lab, a narrow triangle sits among the sample dots of a coarse grid. When does every sample read zero although the triangle is there? The vertical scale follows the height rule, so the triangle is always visible.</Prose>
    <MovingTriangleLab />
    <Prose>At n=64 with 20 grid intervals every sample reads zero, while the true peak is 1 (or 64, or 1/64, depending on the height rule). Lower n to 4 and the grid lands on the triangle. The lower panel shows the same triangle in the local coordinate u=nx, where its shape never changes.</Prose>
    <MissedGridPeakFigure />
    <Prose>In the upper panel, all 21 sample dots sit on the axis, and the triangle is the thin spike at the far left. The lower panel, the first cell magnified, shows why: the whole support [0,1/32] ends before the next sample 1/20. Whenever n&gt;2m, the support lies before the first positive grid point, and all samples, including x=0, are zero.</Prose>
    <Prose>The scratch triangle takes exact rational x and height, evaluates every grid point j/m, and computes the peak and the two areas from the geometry.</Prose>
    <AnalysisExample id="triangle-grid"><Prose>All three height rules give a sampled maximum of 0, while their peaks and areas differ.</Prose></AnalysisExample>
    <H3>A Fourier jump has a related obstruction</H3>
    <Prose>Consider a target with left-hand value −1 and right-hand value 1 at a jump. A continuous approximant has one value c at zero.</Prose>
    <JumpObstructionFigure />
    <Prose>The amber curve is a continuous g; the cyan segments are the two sides of the target. On the value line below, c=g(0) is at distance |c+1| from −1 and |c−1| from 1, and the two distances add to at least 2. So at least one one-sided error is at least 1, wherever c sits.</Prose>
    <Prose>In the Fourier lesson, finite trigonometric partial sums are continuous but can approach a square wave with a jump. Suppose the target is −1 just left of zero, +1 just right, and 0 at zero. If a continuous approximant g has domain-wide error at most δ, continuity from the two sides forces |g(0)+1|≤δ and |g(0)−1|≤δ. Adding by the triangle inequality gives 2≤2δ, so δ≥1.</Prose>
    <Prose>No continuous partial sum can make the supremum error arbitrarily small across that jump. Giving the target its midpoint value at the single jump point does not repair the neighbouring obstruction. Pointwise convergence away from the jump and decreasing mean-square error are different, compatible claims.</Prose>

    <H2>8. Justify continuity and integral interchanges</H2>
    <Prose>Interchanging limits changes the order of two unlimited processes. Even the simple array n/(n+k) has different iterated limits: fixing n and sending k→∞ gives 0, whereas fixing k and sending n→∞ gives 1. An interchange needs a reason, not a rearrangement of symbols.</Prose>
    <H3>A uniform limit of continuous functions is continuous</H3>
    <Prose>To compare f(x) with f(x₀), go through one approximant f<sub>N</sub>.</Prose>
    <ThreeErrorSegmentsFigure />
    <Prose>The pale line is the limit f and the amber line one approximant f<sub>N</sub>. At x, the cyan leg climbs from f(x) to f<sub>N</sub>(x); the amber leg follows f<sub>N</sub> from x to x₀; at x₀ the second cyan leg comes back down to f(x₀). The two cyan legs are each below ε/3 by uniform convergence; the amber leg is below ε/3 because the one fixed f<sub>N</sub> is continuous, as long as x stays in the shaded δ-window around x₀.</Prose>
    <Prose>Suppose every fₙ is continuous on S and fₙ→f uniformly there. Fix a point x₀ in S and a tolerance ε&gt;0. First choose one N making |f<sub>N</sub>(y)−f(y)|&lt;ε/3 for every y in S. Then use continuity of that fixed f<sub>N</sub> at x₀ to choose δ making |f<sub>N</sub>(x)−f<sub>N</sub>(x₀)|&lt;ε/3 whenever x in S is within δ of x₀.</Prose>
    <Prose>Add and subtract f<sub>N</sub>(x) and f<sub>N</sub>(x₀), then apply the triangle inequality. The total |f(x)−f(x₀)| is below ε/3+ε/3+ε/3=ε. The order of choices matters: uniform convergence chooses N before x is allowed to move. Pointwise convergence alone would not supply the two cyan legs.</Prose>
    <H3>A uniform limit preserves the finite-interval integral</H3>
    <Prose>First, a uniform limit of integrable functions is integrable. On one common partition, compare the upper and lower sums of an approximant with those of the limit.</Prose>
    <DarbouxGapFigure />
    <Prose>The upper panel shows the upper (amber) and lower (cyan) rectangles of f<sub>N</sub>(x)=x on four cells. In the lower panel, each upper rectangle is raised by the uniform error 0.05 and each lower one lowered by 0.05. That is the most the limit's sums can differ: the gap grows by at most 2×0.05 times the length 2.</Prose>
    <Prose>Suppose each fₙ is Riemann integrable on [a,b], where a&lt;b, and fₙ→f uniformly. Approximate f by one f<sub>N</sub> with supremum error η. On any partition, each upper-sum contribution for f is at most that for f<sub>N</sub> plus η times the interval width, and each lower contribution is at least that for f<sub>N</sub> minus the same amount. Thus the upper-minus-lower gap for f is at most the gap for f<sub>N</sub> plus 2η(b−a). Choose η small, then use integrability of f<sub>N</sub> to choose a partition with a small gap. This makes the gap for f arbitrarily small.</Prose>
    <Prose>Once both functions are integrable on a finite interval, a common height bound controls their area difference.</Prose>
    <FiniteIntervalErrorFigure />
    <Prose>In the top panel f<sub>n</sub> stays inside the rose band f±0.05. The lower panel shows the difference itself: never higher than 0.05, over a length of 2, so its area is at most 0.1. On an interval of length 4 the same height bound would allow 0.2.</Prose>
    <MathBlock>{String.raw`\begin{aligned}
      &\left|\int_a^b f_n-\int_a^b f\right|\\
      &\le\int_a^b|f_n-f|\\
      &\le(b-a)E_n\longrightarrow0.
    \end{aligned}`}</MathBlock>
    <Prose>A height error bounded everywhere contributes at most that height times the domain's length. This proves ∫f=lim∫fₙ and gives a numerical error bound for each n.</Prose>
    <Prose>For fₙ(x)=x+sin(nx)/n on [0,2], the uniform error relative to x is at most 1/n, so the integral tends to ∫₀²x dx=2 and differs by at most 2/n. Direct integration gives the sharper expression 2+(1−cos(2n))/n² for this particular family. The theorem works without first finding that expression.</Prose>
    <Prose>The program compares, for this family, the general bound (b−a)/n with the family-specific one.</Prose>
    <AnalysisExample id="integral-interchange"><Prose>The actual integral errors sit below both bounds, and the family-specific bound is the tighter one.</Prose></AnalysisExample>
    <H3>Check the domain and the kind of control</H3>
    <Prose>The unit-area triangle nTₙ fails uniform convergence, so the theorem does not apply; its integral remains 1 while the integral of its zero pointwise limit is 0. Uniform convergence is a sufficient condition, not the only possible one: the unit-height triangle has convergent integrals despite failing uniform convergence.</Prose>
    <Prose>Finite interval length also matters. On [0,∞), let gₙ equal 1/n on [0,n] and zero elsewhere.</Prose>
    <InfiniteEscapeFigure />
    <Prose>The three rectangles for n=2, 4, 8 get lower and wider, and each has area 1. The supremum error relative to zero is 1/n, so convergence is uniform, but the integral is always 1: the domain's growing width offsets the shrinking height, and the finite-length inequality has no fixed length to use.</Prose>
    <Prose>Measure Theory supplies other hypotheses, such as dominated convergence: almost-everywhere convergence under one integrable dominating function permits L¹ and integral convergence. A bound on the separate integrals is weaker than a common integrable dominator. The optional probability branch below makes that distinction more precise through tail control.</Prose>
    <Checkpoint prompt="An engineer reports a small maximum error over 101 grid points and uses it as Eₙ in the integral bound. What is missing?"><Prose>The displayed grid maximum is only a lower bound on the true supremum error. A proof, validated interval bound or another justified domain-wide estimate is needed before multiplying it by the interval length. A narrow triangle between grid points is a concrete counterexample.</Prose></Checkpoint>
    <H2>9. Control derivatives as well as values</H2>
    <Prose>Integration adds errors across a finite interval. Differentiation divides a height change by an increasingly small input change, so small heights alone are insufficient. Compare fₙ(x)=sin(nx)/nᵖ with its derivative fₙ′(x)=cos(nx)/nᵖ⁻¹ on [−π,π], first with p=1 and then p=2. The parameter p sets the amplitude; n sets the frequency. In the lab, does the slope at x=0 shrink along with the values?</Prose>
    <DerivativeConvergenceLab />
    <Prose>With amplitude 1/n, the upper panel's band shrinks but the slope at 0 stays exactly 1 for every n. Switch to 1/n² and both bands shrink.</Prose>
    <Prose>The functions fₙ(x)=sin(nx)/n converge uniformly to zero on [−π,π] because |fₙ(x)|≤1/n. Their derivatives are cos(nx). At x=0 every derivative equals 1, while the derivative of the zero limit is 0. At x=π the derivatives alternate between −1 and 1 and do not even converge.</Prose>
    <Prose>The wiggles get shorter in height but remain steep. Replacing 1/n with 1/n² changes both guarantees: gₙ=sin(nx)/n² has function error at most 1/n² and derivative error at most 1/n. Now both approach zero uniformly. The first family disproves a proposed theorem; the second illustrates stronger hypotheses that can make the conclusion valid.</Prose>
    <Prose><Code>value_and_derivative</Code> evaluates the value bound and the derivative at 0 and at π for both amplitude rules.</Prose>
    <AnalysisExample id="derivative-interchange"><Prose>For power 1 the derivative at 0 stays 1.000000; for power 2 it falls like 1/n.</Prose></AnalysisExample>
    <H3>A sufficient theorem, including the missing constant</H3>
    <Prose>Derivatives cannot see an additive constant. Compare x+n with x+1/n on [0,1].</Prose>
    <DerivativeOffsetFigure />
    <Prose>All the lines have slope 1. In the upper panel their values at 0 are 1, 4, 8 and run off to infinity; in the lower panel they are 1, 1/4, 1/8 and approach the dashed limit x. One convergent base value must accompany derivative control.</Prose>
    <Prose>Suppose fₙ has a continuous derivative on [a,b], its derivatives converge uniformly to g, and its values at one fixed point c in [a,b] converge to ℓ. Then fₙ converges uniformly to a continuously differentiable f, and f′=g. Here “continuously differentiable,” or C¹, means both the function and its first derivative are continuous; endpoint derivatives use the domain's one-sided convention.</Prose>
    <Prose>Each function is recovered from its value at one anchor plus the signed area under its derivative.</Prose>
    <DerivativeAnchorFigure />
    <Prose>With derivative 2t, the shaded area from 0 to 0.8 is 0.64; starting from the anchor f(0)=1, the value line below adds that area to reach f(0.8)=1.64. On a bounded interval, every integration path has bounded length. On all of ℝ, x/n has derivative 1/n and anchor zero but unbounded function error; the interval restriction is essential.</Prose>
    <Prose>The proof constructs the limit. A uniform limit of continuous functions is continuous, so g is continuous. Define f(x)=ℓ+∫<sub>c</sub><sup>x</sup>g(t)dt. The Fundamental Theorem of Calculus gives f′=g. Apply the same theorem to each fₙ and subtract:</Prose>
    <MathBlock>{String.raw`\begin{aligned}
      &f_n(x)-f(x)\\
      &=f_n(c)-\ell\\
      &\quad+\int_c^x\bigl(f_n'(t)-g(t)\bigr)\,dt.
    \end{aligned}`}</MathBlock>
    <Prose>Write Dₙ for the supremum of |fₙ′(t)−g(t)| over all t in [a,b]. Uniform derivative convergence means Dₙ→0. Since every integration path inside [a,b] has length at most b−a, the bound becomes:</Prose>
    <MathBlock>{String.raw`\begin{aligned}
      &\sup_{x\in[a,b]}|f_n(x)-f(x)|\\
      &\quad\le |f_n(c)-\ell|+(b-a)D_n.
    \end{aligned}`}</MathBlock>
    <Prose>Both terms on the right approach zero, proving uniform convergence. The base value is essential: fₙ(x)=n has derivative zero for every n, but the functions themselves drift without a finite limit. This theorem is a useful sufficient version; weaker derivative regularity permits stronger versions with additional proof.</Prose>
    <section className="analysis-depth lesson-teaching-section" data-lesson-teaching=""><h3 className="lesson-teaching-section__title">Deeper: smooth approximants can approach a corner</h3>
      <Prose>A different family approaches a corner: hₙ(x)=√(x²+1/n²) on [−1,1].</Prose>
    <SmoothCornerFigure />
    <Prose>In the upper panel, h₂, h₄ and h₁₆ sit above the dashed corner |x|, closest away from 0 and furthest at 0, where the gap is 1/n. In the lower panel, their slopes all pass through 0 at the origin but steepen toward ±1 elsewhere.</Prose>
    <Prose>Each hₙ has a continuous derivative x/√(x²+1/n²). Rationalizing the nonnegative height error gives hₙ(x)−|x|=(1/n²)/(√(x²+1/n²)+|x|)≤1/n, with equality at x=0. Thus hₙ→|x| uniformly, yet the limit is not differentiable at zero.</Prose>
      <Prose>At each positive x the derivative tends to 1, at each negative x to −1, and at zero it stays 0. This limiting derivative function is discontinuous. Uniform convergence of the continuous derivatives would have preserved continuity, so that hypothesis fails.</Prose>
    </section>

    <H2>10. Build functions from controlled series</H2>
    <Prose>A whole function-series tail can be controlled by one numeric majorant at every input. For xᵏ/k² on [−1,1], compare each absolute term with 1/k².</Prose>
    <FunctionSeriesMajorantFigure />
    <Prose>The dashed outlines are the majorants 1/k²; the filled bars are the terms at x=1/2, and each fits inside its outline. At any other x in [−1,1] the filled bars change, but they still fit. The majorants after k=8 add up to at most 1/8, so that single number bounds the tail at every x at once.</Prose>
    <Prose>A function series ∑uₖ(x) is a sequence of partial-sum functions. To prove a uniform limit, control its tails by one bound independent of x. The <strong>Weierstrass M-test</strong> supplies a common way: if |uₖ(x)|≤Mₖ for every x in S, Mₖ≥0, and ∑Mₖ converges, then ∑uₖ converges absolutely at each x and its partial sums converge uniformly on S.</Prose>
    <MathBlock>{String.raw`\begin{gathered}\left|\sum_{k=n+1}^{m}u_k(x)\right|
      \le\sum_{k=n+1}^{m}M_k,\\m>n.\end{gathered}`}</MathBlock>
    <Prose>The right side becomes arbitrarily small for all m&gt;n once n is large. Each fixed-x sequence is therefore Cauchy and has a real limit f(x). Passing m→∞ in the tail inequality leaves the same bound for |f(x)−Sₙ(x)|, independent of x. This proves uniform convergence. The M-test is sufficient; failure to find a summable majorant is not a proof of nonuniform convergence.</Prose>
    <H3>One series with different function and derivative endpoints</H3>
    <Prose>Take uₖ(x)=xᵏ/k² on [−1,1]. Its absolute value is at most 1/k², and the p-series tail estimate gives ∑ₖ₌ₙ₊₁∞1/k²≤1/n. Thus the function series converges uniformly on the whole closed interval. Differentiating a finite partial sum gives ∑ₖ₌₁ⁿxᵏ⁻¹/k. In the lab, what happens to the derivative terms at the endpoints, compared with the function terms?</Prose>
    <SeriesEndpointLab />
    <Prose>At x=1 the rose derivative bars are 1/k, the harmonic terms, and their sum keeps growing as you add terms. At x=−1 they alternate and converge, by a separate endpoint argument. Inside, at ±1/2, both kinds of bars decay geometrically. A theorem for interior points must not silently include either endpoint.</Prose>
    <Prose><Code>inverse_square_sums</Code> forms both exact finite sums, for the function and its derivative, at x=1 and x=1/2.</Prose>
    <AnalysisExample id="series-endpoint"><Prose>At x=1 the derivative sums grow from 2.72 to 5.43 as the term count rises; at x=1/2 they settle near 1.3863.</Prose></AnalysisExample>
    <H3>Radius first, endpoints afterward</H3>
    <Prose>A <strong>power series</strong> about a is ∑ₖ₌₀∞cₖ(x−a)ᵏ. Let L=limsup |cₖ|¹⁄ᵏ for k≥1. Its radius of convergence is R=1/L, with R=∞ if L=0 and R=0 if L=∞. The root test gives absolute convergence for |x−a|&lt;R and divergence for |x−a|&gt;R. At equality the test is inconclusive; each endpoint needs its own analysis.</Prose>
    <Prose>For every fixed r with 0&lt;r&lt;R, the series converges uniformly on [a−r,a+r]. Indeed, ∑|cₖ|rᵏ converges, so it provides an M-test bound. This compact-interior claim need not extend uniformly to the entire open interval: the geometric series on (−1,1) is one counterexample near 1.</Prose>
    <H3>Why termwise differentiation is valid inside the radius</H3>
    <Prose>Choose two radii strictly inside R.</Prose>
    <InteriorRadiusFigure />
    <Prose>The derivative is requested on the inner circle r=1/2; convergence on the middle circle s=3/4 bounds the coefficients; the outer circle R=1 is the radius of convergence, and its endpoints ±R stay open questions. The bars below are k(2/3)ᵏ with the ratio r/s=2/3: they rise briefly and then decay geometrically, so their sum is finite.</Prose>
    <Prose>In general, choose r&lt;s&lt;R. Convergence at distance s implies the terms |cₖ|sᵏ are bounded by some M. For |x−a|≤r, a differentiated term is bounded by k|cₖ|rᵏ⁻¹≤(M/s)k(r/s)ᵏ⁻¹. The positive series ∑kqᵏ⁻¹ converges for q=r/s&lt;1, for example by the ratio test. Hence the derivatives of the partial sums converge uniformly on that compact interval. At the base point a, all partial sums equal c₀. The derivative theorem therefore applies.</Prose>
    <MathBlock>{String.raw`\begin{gathered}
      f'(x)=\sum_{k=1}^{\infty}k c_k(x-a)^{k-1},\\
      \int_a^x f(t)\,dt\\
      =\sum_{k=0}^{\infty}\frac{c_k}{k+1}(x-a)^{k+1},\\
      |x-a|<R.
    \end{gathered}`}</MathBlock>
    <Prose>Integration follows from uniform convergence on the compact segment between a and x. The differentiated and integrated power series have the same radius: their extra factors k or 1/(k+1) have kth roots tending to 1. Repeated differentiation is therefore valid at interior points. None of these arguments asserts an endpoint derivative theorem.</Prose>
    <Prose>Counting's formal generating functions answer a different question: equality of coefficients without first substituting a numerical x. Once evaluating an infinite series numerically, convergence and operation-interchange conditions enter.</Prose>
    <section className="analysis-depth lesson-teaching-section" data-lesson-teaching=""><h3 className="lesson-teaching-section__title">Deeper: infinitely differentiable does not mean equal to a Taylor series</h3>
      <Prose>Compare exp(−1/x²) with its Taylor polynomial at zero.</Prose>
    <SmoothNonanalyticFigure />
    <Prose>In the upper panel the curve is flat near 0 and rises away from it, while the dashed Taylor polynomial is 0. The lower panel magnifies the output a million-fold: near ±0.25 the values are about 1.125×10⁻⁷, still positive.</Prose>
    <Prose>Define h(0)=0 and h(x)=exp(−1/x²) for x≠0. It is positive away from zero. Every derivative away from zero has the form P(1/x)exp(−1/x²) for a polynomial P: the chain and product rules preserve that form.</Prose>
      <Prose>These expressions, even after division by x, approach zero as x→0. Put t=1/x²→∞. Any fixed power of |1/x| is a power tᵅ. Choose an integer m&gt;α. From eᵗ≥tᵐ/m!, obtained from the positive exponential series, tᵅe⁻ᵗ≤m!tᵅ⁻ᵐ→0. A polynomial is a finite sum of such terms.</Prose>
      <Prose>Inductively, extend each derivative by zero at x=0. The difference quotient for its derivative at zero is again a polynomial-times-exponential expression divided by x, hence tends to zero. Thus every derivative at zero exists and equals zero. The Taylor series there is identically zero, but h is positive off zero. An <strong>analytic</strong> function agrees locally with a convergent power series; being smooth, or having derivatives of every order, is weaker.</Prose>
    </section>

    <H2>11. Approximate a corner with positive weights</H2>
    <Prose>A useful approximation need not come from Taylor coefficients. Suppose the target is f(x)=|x−0.3| on [0,1]. It has a corner at 0.3, so a Taylor expansion there is unavailable. We can instead build a polynomial by averaging values at the evenly spaced nodes 0,1/n,…,1. Here is the construction at degree 4 and input x=1/2.</Prose>
    <BernsteinMultiplyAddFigure />
    <Prose>The top shows the target and its five node values: 3/10, 1/20, 1/5, 9/20, 7/10. Below each node is its weight at x=1/2: 1/16, 4/16, 6/16, 4/16, 1/16. Multiply each value by its weight, giving the five products in the bottom row, and add them: 21/80=0.2625. The target at x=1/2 is 0.2; the extra 0.0625 comes from averaging across the corner. The nodes are sampling locations, and the polynomial need not pass through their values.</Prose>
    <MathBlock>{String.raw`\begin{aligned}
      b_{n,k}(x)&={n\choose k}x^k(1-x)^{n-k},\\
      B_n f(x)&=\sum_{k=0}^{n}b_{n,k}(x)f(k/n).
    \end{aligned}`}</MathBlock>
    <Prose>These are <strong>Bernstein weights</strong>. For x in [0,1] they are nonnegative and sum to (x+(1−x))ⁿ=1. The weighted sum is a polynomial because the sampled values f(k/n) are constants. At x=0 only node 0 has weight; at x=1 only node 1 does. Between them, weights concentrate near k/n=x. They are the same finite numbers as binomial probabilities, but the following argument needs only weighted algebra.</Prose>
    <H3>Derive the guarantee from the weights</H3>
    <Prose>Three weighted totals drive the proof: total mass, mean node and squared spread.</Prose>
    <BernsteinMomentsFigure />
    <Prose>The five weights at x=1/2 are balanced around the dashed line at 1/2, their mean node. Their squared spread around x is x(1−x)/n=1/16, a spread of 1/4, shown by the bracket. At either endpoint all mass sits on that node and the spread is zero.</Prose>
    <Prose>The identities k·choose(n,k) = n·choose(n−1,k−1) and k(k−1)·choose(n,k) = n(n−1)·choose(n−2,k−2), followed by the binomial theorem, give weighted totals for k and k(k−1). Divide by the appropriate powers of n and use k²=k(k−1)+k to obtain:</Prose>
    <MathBlock>{String.raw`\begin{gathered}
      \sum_{k=0}^n b_{n,k}(x)=1,\\
      \sum_{k=0}^n b_{n,k}(x)\frac{k}{n}=x,\\
      \sum_{k=0}^n b_{n,k}(x)\left(\frac{k}{n}-x\right)^2\\
      =\frac{x(1-x)}n.
    \end{gathered}`}</MathBlock>
    <Prose>The second identity reproduces every linear function exactly. The third quantifies how far the weighted nodes spread around x. A function is <strong>Lipschitz</strong> with constant L if |f(u)−f(v)|≤L|u−v| for all inputs in the domain. Our corner has L=1 by the reverse triangle inequality. Bound each change in target value by L times node distance, average with the positive weights, then apply Cauchy–Schwarz to the vectors √bₖ and √bₖ|k/n−x|:</Prose>
    <MathBlock>{String.raw`\begin{aligned}
      &|B_n f(x)-f(x)|\\
      &\le L\sum_{k=0}^n b_{n,k}(x)|k/n-x|\\
      &\le L\sqrt{\frac{x(1-x)}n}\\
      &\le\frac{L}{2\sqrt n}.
    \end{aligned}`}</MathBlock>
    <Prose>If Cauchy–Schwarz is new, its needed finite form follows from 0≤∑(uₖ−tvₖ)² for every real t: minimize that quadratic to get (∑uₖvₖ)²≤(∑uₖ²)(∑vₖ²). Here the first squared norm is ∑bₖ=1. Finally x(1−x)≤1/4 supplies a single bound for the whole interval.</Prose>
    <LipschitzCertificateFigure />
    <Prose>With L=1 and n=100 the bound is 0.05, the top of the rose band. The cyan curve is the actual error of the degree-100 polynomial: largest near the corner at 0.3 and below the band everywhere, including at inputs never sampled. The bound is sufficient and generally conservative; it does not say that degree 100 is the smallest that works. A polynomial interpolating a few nodes does not automatically inherit it.</Prose>
    <Prose>In the lab, the cyan band is the proved bound around the target, and the rose point is the polynomial at the chosen x. How does the band narrow with the degree, and where does the actual error come closest to it?</Prose>
    <BernsteinApproximationLab />
    <Prose>Move x across the corner: the error is largest there and smallest at the endpoints, where a single weight remains. Raise the degree and the band and the error shrink together.</Prose>
    <Prose><Code>weights</Code> builds all n+1 exact binomial weights and checks their total mass, mean and squared spread, then forms one weighted value.</Prose>
    <AnalysisExample id="bernstein-weights"><Prose>The three identities hold exactly. For a quadratic target f(x)=x², the same identities give Bₙf(x)=x²+x(1−x)/n: exact at the endpoints but above the target inside.</Prose></AnalysisExample>
    <section className="analysis-depth lesson-teaching-section" data-lesson-teaching=""><h3 className="lesson-teaching-section__title">Deeper: every continuous function on a compact interval can be approximated</h3>
      <Prose>For a continuous f on [0,1], uniform continuity and boundedness provide a common input radius and a bound |f|≤M. Let ω<sub>f</sub>(δ) be the supremum of |f(u)−f(v)| over pairs at distance at most δ. Uniform continuity gives ω<sub>f</sub>(δ)→0 as δ decreases to zero.</Prose>
      <Prose>Split the nodes by their distance from x.</Prose>
    <BernsteinNearFarFigure />
    <Prose>At n=16 and x=1/2, the cyan nodes lie within δ=0.2 of x and carry most of the weight; the rose nodes are far. Near nodes contribute at most ω<sub>f</sub>(δ), because their weights sum to at most 1. The far weights sum to at most their weighted squared distance divided by δ², hence at most 1/(4nδ²). Each corresponding function difference is at most 2M. Therefore the uniform error is at most ω<sub>f</sub>(δ)+2M/(4nδ²).</Prose>
      <Prose>Given ε&gt;0, first choose δ so the first term is below ε/2, then choose n so the second is below ε/2. This proves uniform polynomial approximation. An affine rescaling transfers [a,b] to [0,1]. The result is the <strong>Weierstrass approximation theorem</strong>; this constructive proof uses the same averaging-and-concentration mechanism that appears in probability. It does not require f to be differentiable or analytic.</Prose>
    </section>

    <Prose>Three polynomial questions differ. Bernstein averaging uses sampled target values as basis coefficients; interpolation asks the polynomial to equal those values at their nodes; Taylor expansion uses local derivatives and is unavailable at the corner itself.</Prose>
    <PolynomialQuestionsFigure />
    <Prose>The cyan dots are the five node values. The amber Bernstein curve passes near them but through none of the interior ones; the rose interpolant passes through all five and swings between them. Only the averaging construction comes with the proof above.</Prose>
    <H2>12. Optional bridge to probability convergence</H2>
    <Prose>This branch uses <a href="/learn/path/full-curriculum/random-variables-expectation-covariance?module=math-foundations#3-average-the-right-quantity">expectation from Random Variables</a> and <a href="/learn/path/full-curriculum/measure-theory-probability-spaces?module=math-foundations#5-build-an-integral-from-measurable-pieces">measurable integration from Measure Theory §5</a>. Its <a href="/learn/path/full-curriculum/measure-theory-probability-spaces?module=math-foundations#6-check-before-exchanging-a-limit-and-an-integral">§6 Fatou and dominated-convergence results</a> supply the integral limit steps used below. The elementary core above is complete without it. Here the input to a function is an outcome ω, and a sequence Xₙ(ω) can make several different promises.</Prose>
    <section className="analysis-depth lesson-teaching-section" data-lesson-teaching=""><h3 className="lesson-teaching-section__title">Explore almost-sure, probability, Lp and distribution convergence</h3>
      <Prose>A random variable is a map from an outcome ω to a value. On one common probability space, two maps can be compared outcome by outcome. A distribution keeps their probabilities but forgets that pairing.</Prose>
    <ProbabilityMapsFigure />
    <Prose>The four cells are the outcomes, each of probability 1/4. The cyan row gives X on each outcome and the rose row gives Y on the same outcome. Both take 0 and 1 with probability 1/2, so their laws, drawn below, are identical; yet they disagree on the two outlined outcomes ω₂ and ω₃. The modes below differ in whether they compare such paired values or only the laws.</Prose>
    <LessonTable caption="Specify the promised kind of probabilistic error control" headers={['Mode', 'Meaning', 'What is shared']} rows={[['Almost surely (a.s.)', 'Xₙ(ω)→X(ω) outside a measurable probability-zero exceptional set', 'The same probability space and paired outcomes'], ['In probability', 'For every ε>0, P(|Xₙ−X|>ε)→0', 'The same space and paired errors'], ['In Lp, 1≤p<∞', 'E|Xₙ−X|ᵖ→0', 'The same space and integrable pth-power errors'], ['In distribution', 'P(Xₙ≤t)→P(X≤t) at every continuity point of the limiting CDF', 'Only the laws; a shared coupling is not required']]} />
      <Prose>Lp convergence implies convergence in probability: εᵖP(|Xₙ−X|&gt;ε)≤E|Xₙ−X|ᵖ, by comparing the expectation on that event. Almost-sure convergence also implies convergence in probability: for fixed ε the error indicators tend to zero almost surely and are bounded by the integrable constant 1, so dominated convergence applies.</Prose>
      <Prose>Convergence in probability implies convergence in distribution. For η&gt;0, the event X≤t−η together with |Xₙ−X|≤η implies Xₙ≤t; conversely Xₙ≤t and the same small error imply X≤t+η. Thus the CDF of Xₙ at t lies between F<sub>X</sub>(t−η)−P(error&gt;η) and F<sub>X</sub>(t+η)+P(error&gt;η). First let n grow, then let η decrease to zero at a continuity point of F<sub>X</sub>. Both bounds approach F<sub>X</sub>(t).</Prose>
      <Prose>Equal laws are weaker still. Let Z be ±1 with equal probabilities and set Xₙ=(−1)ⁿZ.</Prose>
    <SameLawCouplingFigure />
    <Prose>The two paths are the values of Xₙ on the two outcomes; they swap sign at every step. Below, the law at any even index and the law at any odd index are the same two atoms. So Xₙ converges in distribution to Z, but P(|Xₙ−Z|&gt;1) is 1 at odd n and 0 at even n and does not tend to zero.</Prose>
      <Prose>Let U be uniform on [0,1). At block k, list its 2ᵏ half-open dyadic subintervals in order, with within-block index j=0,…,2ᵏ−1. For global n=2ᵏ+j, define Xₙ to be the indicator of the jth interval. In the lab, can a fixed observer U eventually avoid every interval?</Prose>
    <TypewriterConvergenceLab />
    <Prose>Step j through a block: exactly one interval contains U, and the list below the controls marks it in every row. A larger block has more, narrower intervals, and U is still hit once in each.</Prose>
      <Prose>Each probability P(Xₙ=1)=2⁻ᵏ tends to zero. Also E|Xₙ|ᵖ=2⁻ᵏ for every finite p≥1, so Xₙ→0 in every such Lp.</Prose>
      <Prose>Yet every fixed U is hit once in every block and missed elsewhere in every block from k=1 onward. Its values have infinitely many ones and zeros. Therefore there is no almost-sure convergence to zero—not even pointwise convergence at one observer in [0,1). No independence assumption is involved; the same U drives every term.</Prose>
      <Prose><Code>visit</Code> lists, for two fixed observers and four blocks, which interval contains the observer.</Prose>
    <AnalysisExample id="typewriter"><Prose>Each block has exactly one hit position for each observer, including the dyadic point 1/2.</Prose></AnalysisExample>
    </section>
    <section className="analysis-depth lesson-teaching-section" data-lesson-teaching=""><h3 className="lesson-teaching-section__title">Explore uniform integrability: stop expectation from escaping into rare large values</h3>
      <Prose>Even almost-sure convergence need not preserve expectations. On the uniform outcome space (0,1), let Xₙ be n on (0,1/n) and zero elsewhere.</Prose>
    <EscapingExpectationFigure />
    <Prose>The rectangles for n=2, 4, 8 grow taller and narrower, and each has area 1, which is E|Xₙ|. Every fixed outcome u&gt;0 eventually sees zero, so Xₙ→0 almost surely, but E|Xₙ|=1 for every n. Once n exceeds the dashed cutoff K, the whole area lies above it.</Prose>
      <MathBlock>{String.raw`\begin{gathered}\{X_n\}\text{ is uniformly integrable if}\\
        \lim_{M\to\infty}\sup_n
        E\!\left[|X_n|\mathbf1_{\{|X_n|>M\}}\right]=0.
      \end{gathered}`}</MathBlock>
      <Prose>One common large cutoff must make the omitted tail expectation small for every n. Uniform integrability implies bounded L¹ norms: choose M making all tail expectations below 1, then E|Xₙ|≤M+1. The reverse fails. In the spike above, for every cutoff M choose an integer n&gt;M; its tail expectation is still 1.</Prose>
      <Prose><Code>spike_tail</Code> computes the exact tail expectation of the height-n spike for a cutoff chosen first and an index chosen after it.</Prose>
    <AnalysisExample id="tail-mass"><Prose>Every cutoff is defeated by the next index, with tail mean 1.</Prose></AnalysisExample>
      <Prose>There are two sufficient routes to one common tail budget: one integrable dominating variable, or a uniform positive extra-moment bound. First, the extra moment.</Prose>
    <ExtraMomentFigure />
    <Prose>The repaired spikes √n on (0,1/n) are drawn for n=4, 16, 64. Their mean is 1/√n and their second moment is exactly 1 for every n, so every tail above a cutoff K is at most 1/K; the bars show that bound falling as K grows. The original height-n spike has no such bound.</Prose>
    <Prose>Second, one envelope above all the variables.</Prose>
    <DominatingEnvelopeFigure />
    <Prose>The rose envelope Y(u)=u<sup>−1/2</sup> lies above every Y/(n+1), and its own tail expectation above K≥1 is 2/K, which bounds every tail at once.</Prose>
    <Prose>Both conditions have short proofs. If |Xₙ|≤Y with E Y&lt;∞, every tail is bounded by E[Y·1<sub>{'{Y>M}'}</sub>], which tends to zero by dominated convergence. If E|Xₙ|¹⁺ᵈ≤C for some fixed d&gt;0 and all n, then on |Xₙ|&gt;M we have |Xₙ|≤|Xₙ|¹⁺ᵈ/Mᵈ. Hence every tail is at most C/Mᵈ. Merely bounding first moments is the missing d=0 case and supplies no decay.</Prose>
      <H3>Why probability convergence plus uniform integrability gives L¹ convergence</H3>
      <Prose>Convergence in probability allows us to select increasing indices nₖ whose bad-event probabilities are at most 2⁻ᵏ.</Prose>
    <SummableBadEventsFigure />
    <Prose>The bars are those budgets: 1/2, 1/4, 1/8, … . Their sum is finite, and everything after K=4 adds up to at most 1/16. A union bound controls the probability of any bad event after K, so no independence assumption is needed for eventual absence along the selected subsequence.</Prose>
    <Prose>Assume integrable Xₙ converge in probability to a real measurable X and the family is uniformly integrable. First show X is integrable. Select increasing indices nₖ with P(|X<sub>nₖ</sub>−X|&gt;2⁻ᵏ)≤2⁻ᵏ. The probability of any failure after index K is at most ∑ₖ≥K2⁻ᵏ, which tends to zero. Thus this subsequence converges almost surely. Fatou and the bounded first moments then give E|X|≤liminf E|X<sub>nₖ</sub>|&lt;∞.</Prose>
      <Prose>Next, clip both variables at the same level K.</Prose>
    <TruncatedErrorFigure />
    <Prose>The top line marks the clipping interval [−K,K]. The strip below splits an error budget ε into three parts: the part of Xₙ beyond K, the difference of the two clipped values, and the part of X beyond K.</Prose>
    <Prose>Clip numbers to [−M,M] using φ<sub>M</sub>(t)=max(−M,min(t,M)). Uniform integrability controls the first tail uniformly in n; integrability of X controls the last as M grows. For fixed M and η&gt;0, clipping cannot increase a difference, and clipped values differ by at most 2M. Therefore the middle expectation is at most η+2M·P(|Xₙ−X|&gt;η), which approaches at most η.</Prose>
      <Prose>Choose M to make both tails small, then let n grow at that fixed M, then make η small. The total expectation E|Xₙ−X| tends to zero. Finally |E Xₙ−E X|≤E|Xₙ−X| gives convergence of expectations. Durrett's reference states the full equivalent criteria; the argument here proves the direction needed to repair the escaping-tail example.</Prose>
    </section>
    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>13. Practise with changed claims</H2>
    <Prose>For each claim, name the domain and the requested mode of convergence before calculating. When the claim is true, supply a bound or the hypotheses of a theorem. When it is false, choose a specific witness after the proposed guarantee. Try the question before opening either disclosure.</Prose>
    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="A. Meet a strict tail tolerance" question="For aₙ=2+3/(2n+1), find the smallest starting index N that makes every later error less than 1/7. Repeat for 1/20." hint="Solve the strict inequality for n, then inspect the preceding integer.">
      <Prose>The errors decrease, so the starting term is the largest error in its tail. At tolerance 1/7, 3/(2n+1)&lt;1/7 means 21&lt;2n+1, or n&gt;10. Thus N=11; N=10 fails at equality. At tolerance 1/20, n&gt;29.5 gives N=30. An estimate that changes “&lt;” to “≤” can return an invalid first index even when its asymptotic rate is right.</Prose>
    </Practice></div>
    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="B. Separate a boundary from an attained value" question="For S={(n−1)/(2n):n≥1}, find its supremum, maximum, infimum and minimum. What does the monotone convergence theorem say about the listed sequence?" hint="Rewrite each element as 1/2−1/(2n). Can any number below 1/2 still be an upper bound?">
      <Prose>Each element is 1/2−1/(2n), so every element is below 1/2. Given b&lt;1/2, choose n&gt;1/(1−2b); then 1/(2n)&lt;1/2−b and the element exceeds b. So the supremum is 1/2, and since no element equals 1/2 there is no maximum. The infimum and minimum are both 0, attained at n=1. The sequence increases and is bounded above, so it converges to its supremum 1/2 without attaining it.</Prose>
    </Practice></div>
    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="C. Small steps still need tail control" question="Show that consecutive differences of aₙ=log n tend to zero, but the sequence is not Cauchy." hint="Write one step as log(1+1/n); then compare the indices n and 2n.">
      <Prose>log(n+1)−log n=log(1+1/n)≤1/n→0. But |a₂ₙ−aₙ|=log 2≈0.693 for every n. For every proposed N, the indices n=N and m=2N both lie in the tail and differ by log 2, so the tolerance 1/2 cannot be met: the sequence is not Cauchy. The small steps accumulate without bound.</Prose>
    </Practice></div>
    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="D. Check the domain behind a theorem" question="Why does f(x)=eˣ on (−∞,0] have no minimum? Is g(x)=sin(1/x) uniformly continuous on (0,1]?" hint="Closed is not the same as closed and bounded. For g, pick inputs where 1/x lands on a peak and on a trough of the sine.">
      <Prose>On (−∞,0], eˣ takes every value in (0,1]: its infimum is 0, but eˣ&gt;0, so no input attains it. The domain is closed but unbounded, so the extreme value theorem does not apply. For g, take xₘ=1/(2πm+π/2) and yₘ=1/(2πm+3π/2). Then g(xₘ)=1 and g(yₘ)=−1, while |xₘ−yₘ|=π/[(2πm+π/2)(2πm+3π/2)]→0. No input radius can keep the outputs within 1 of each other, so g is not uniformly continuous, although it is continuous at every point of (0,1].</Prose>
    </Practice></div>
    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="E. Use the correct remainder" question="For ∑ₖ₌₀∞(1/3)ᵏ, what is the first n for which the sum through k=n has error less than 1/500? How many terms suffice by the alternating bound for ∑ₖ₌₁∞(−1)ᵏ⁺¹/k³ at the same strict tolerance?" hint="The geometric tail is exact. The alternating next-term bound is sufficient and need not be the actual error.">
      <Prose>The geometric tail is (1/3)ⁿ⁺¹/(1−1/3)=1/(2·3ⁿ). At n=5 it is 1/486, which is larger than 1/500; n=6 gives 1/1458 and passes. For the alternating series, n terms give error at most 1/(n+1)³. Taking n=7 makes that bound 1/512, strictly below 1/500. At n=6 the bound is 1/343, which does not certify the tolerance; that is not proof that the actual error fails.</Prose>
    </Practice></div>
    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="F. Move the witness with the index" question="Find the pointwise limit of fₙ(x)=x²ⁿ on [−1,1]. Is convergence uniform there? What changes on [−1/2,1/2]?" hint="Examine both endpoints and choose an interior point depending on n.">
      <Prose>The limit is 0 at |x|&lt;1 and 1 at x=±1. For xₙ=2⁻¹⁄⁽²ⁿ⁾, the error from the pointwise limit is 1/2 for every n, disproving uniform convergence. On [−1/2,1/2], the limit is zero everywhere and the maximum error is (1/2)²ⁿ=4⁻ⁿ→0. Uniform convergence is a statement about a specified domain.</Prose>
    </Practice></div>
    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="G. Change height and compare error measures" question="Give the moving triangle in section 7 the height ⁴√n, the fourth root of n. Determine its pointwise limit, supremum error, L¹ error, squared L² error and L² error." hint="The width is 2/n. Use the exact formulas h/n and 2h²/(3n) for the two areas rather than a sampled maximum.">
      <Prose>Every fixed positive x eventually lies outside the support, and the value at x=0 is zero, so the pointwise limit remains zero. The supremum error is ⁴√n and grows without bound. The L¹ error is ⁴√n/n=1/(⁴√n)³→0. The squared L² error is 2(⁴√n)²/(3n)=2√n/(3n)=2/(3√n)→0, so the L² error √(2/3)/⁴√n also tends to zero. Both integral measures converge while the uniform guarantee fails for the same functions.</Prose>
    </Practice></div>
    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="H. Restore the missing base value" question="For fₙ(x)=x²+n on [0,1], every derivative is 2x. Why does the derivative-convergence theorem not give a limiting f? Repair the family." hint="Check a value at one common base point.">
      <Prose>The derivatives converge uniformly (they are all 2x), but the base values fₙ(0)=n do not converge. Uniform derivative control determines differences of values but cannot prevent an additive constant from drifting. Replacing n by 1/n gives gₙ=x²+1/n: the base values tend to 0 and the derivatives remain 2x. The theorem gives the limit g=x², with uniform error exactly 1/n.</Prose>
    </Practice></div>
    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="I. Recheck every differentiated endpoint" question="Consider F(x)=∑ₖ₌₁∞xᵏ/k³ on [−1,1]. Which uniform function bound works? At x=1, what happens to the first and second formal derivative sums?" hint="A changed denominator improves one derivative, but not every derivative.">
      <Prose>The M-test applies with Mₖ=1/k³; its tail after n is at most ∫ₙ∞t⁻³dt=1/(2n²). The first derivative sum at 1 is ∑1/k² and converges; it too converges uniformly on [−1,1] by that summable bound. The second derivative sum at 1 is ∑ₖ₌₂∞(k−1)/k²=∑(1/k−1/k²), which diverges. Termwise differentiation remains valid on compact subintervals of (−1,1), but the interior theorem does not assert endpoint convergence of the second derivative series.</Prose>
    </Practice></div>
    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="J. Scale the certification budget" question="A target on [0,1] has Lipschitz constant L=3. Which degree n guarantees Bernstein uniform error at most 0.05 using the bound from section 11? Does a lower degree necessarily fail?" hint="Solve L/(2√n)≤0.05; this is a sufficient certificate.">
      <Prose>The bound is 3/(2√n)≤0.05 exactly when √n≥30, so n≥900 suffices. A lower degree makes this bound exceed the budget, but its actual error may still be smaller. To claim failure, exhibit an error above the budget; to certify success differently, derive a tighter valid bound. A grid of small errors alone certifies neither the whole domain nor the missing points.</Prose>
    </Practice></div>
    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="K. A discontinuity limits uniform approximation" question="Let f(x)=−2 for x&lt;0 and f(x)=4 for x&gt;0 on [−1,1], with any assigned value at zero. Show that every continuous g has supremum error at least 3." hint="Approach zero from both sides. The midpoint value minimizes the larger distance to −2 and 4.">
      <Prose>If the supremum error is E, continuity of g and the two one-sided approaches give |g(0)+2|≤E and |g(0)−4|≤E. The triangle inequality yields 6≤2E, hence E≥3. The value assigned to f(0) cannot remove that obstruction. Continuous approximations may still converge pointwise away from zero or in integral error; specify which goal matters.</Prose>
    </Practice></div>
    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="L. Optional: track a boundary observer" question="In typewriter block k=4, which interval visits U=5/8? Does shrinking per-index probability prove that this observer is eventually never visited?" hint="Use the half-open convention and the same observer in every block.">
      <Prose>There are sixteen intervals; j=10 gives [10/16,11/16), which contains 5/8=10/16 as its included left endpoint, while j=9 is [9/16,10/16) and excludes it. Every later block again has exactly one interval containing this observer, so visits continue indefinitely. The probabilities 2⁻ᵏ describe each random event separately and do not supply an eventual no-visits statement for a fixed outcome.</Prose>
    </Practice></div>
    <div className="lesson-exercise" data-lesson-exercise=""><Practice title="M. Optional: repair an escaping tail" question="Let Xₙ=∛n on (0,1/n) and zero elsewhere under the uniform probability law on (0,1). Does Xₙ converge almost surely and in L¹ to zero? Is the family uniformly integrable?" hint="Compute the first and third moments. One common positive extra moment gives a tail bound.">
      <Prose>Every fixed outcome eventually lies outside (0,1/n), so convergence is almost sure. E|Xₙ|=∛n/n=1/(∛n)²→0 gives L¹ convergence. The third moment is E|Xₙ|³=n·(1/n)=1 for every n, so on |Xₙ|&gt;M we have |Xₙ|≤|Xₙ|³/M², and every tail expectation is at most 1/M², uniformly in n. Thus this family is uniformly integrable, unlike the height-n family whose expectation stays 1.</Prose>
    </Practice></div></section>

    <H2>14. Write a checkable approximation report</H2>
    <Prose>A small integration tool must estimate the area under f(x)=|x−0.3| on [0,1]. It can integrate polynomials exactly. Build a Bernstein polynomial and decide whether the resulting area is within an absolute tolerance of 0.05. Your report must identify the target, the domain, the approximation, the promised error measure and the justification. Include an exact reference where available.</Prose>
    <Prose>A report keeps four quantities apart: the domain-wide proved bound, the exact target area, the exact polynomial area and any sampled observation.</Prose>
    <ApproximationReportFigure />
    <Prose>The rose band is the proved allowance ±0.05 around the target, and the amber degree-100 polynomial stays inside it. The target's two triangular areas sum to 0.29; the table lists the polynomial's exact area and a grid observation beside it, each with its own reason.</Prose>
    <H3>Turn a function guarantee into an area guarantee</H3>
    <Prose>The target is Lipschitz with L=1. On this interval of length 1, the uniform error bound 1/(2√n) is also an upper bound on the absolute integral error. Thus degree n=100 certifies the requested tolerance. The corner causes no difficulty for this argument: differentiability at the corner was never a hypothesis.</Prose>
    <Prose>To compute the polynomial's area without a sampled quadrature rule, integrate its basis weights. For nonnegative integers a,b, write I(a,b)=∫₀¹xᵃ(1−x)ᵇdx. If b≥1, integration by parts gives I(a,b)=b·I(a+1,b−1)/(a+1), with zero boundary term. Repeating and using I(a+b,0)=1/(a+b+1) gives I(a,b)=a!b!/(a+b+1)!. Multiplying by the binomial coefficient therefore yields ∫₀¹b<sub>n,k</sub>(x)dx=1/(n+1) for every k.</Prose>
    <MathBlock>{String.raw`\begin{aligned}
      &\int_0^1 B_nf(x)\,dx\\
      &=\frac1{n+1}\sum_{k=0}^n f(k/n),\\
      &\int_0^1 L|x-c|\,dx\\
      &=\frac L2\bigl(c^2+(1-c)^2\bigr).
    \end{aligned}`}</MathBlock>
    <Prose>The second formula splits the target at its corner c into two triangles. Both areas can therefore be computed with exact rational arithmetic for rational c and L. This gives an independent reference for the integral, while the uniform certificate still protects every function value.</Prose>
    <LessonTable caption="Read the certificate and the actual integral error separately" headers={['Degree', 'Exact polynomial integral', 'Exact integral error', 'Uniform bound certifies tolerance 0.05?']} rows={[['25', '97/325 ≈ 0.298462', '11/1300 ≈ 0.008462', 'No: its sufficient bound is 0.1'], ['100', '59/202 ≈ 0.292079', '21/10100 ≈ 0.002079', 'Yes: its bound is 0.05']]} />
    <Prose>The exact target area is 29/100=0.29. Degree 25 already meets the <em>integral</em> tolerance, as its exact error shows; the general certificate simply does not establish that success at this degree. It also does not tell us that the uniform error is below 0.05; the integral reference cannot substitute for that separate claim.</Prose>
    <Prose><Code>approximation_report</Code> computes both exact areas and tests the sufficient bound in the squared form L²≤4nε², which avoids rounding a square root at the pass boundary.</Prose>
    <AnalysisExample id="approximation-report"><Prose>Degree 25 is not certified by the bound but its exact error is small; degree 100 is certified. The last line runs one changed corner and slope.</Prose></AnalysisExample>
    <Prose>A sufficient certificate, a grid observation and an analytic counterexample are different evidence. An insufficient bound means “not certified by this bound,” while a sampled maximum is only observed at those points. Claim failure only when an actual witness or valid argument establishes it.</Prose>
    <EvidenceKindsFigure />
    <Prose>In the upper panel, the proved band covers every x. In the lower panel, both grid samples read 0 while the explicit witness at x=1/64 has error 1: the witness, not the grid, settles the question.</Prose>
    <Practice title="N. Deliver a changed report" question="Change the target to 3|x−1/4| and the allowed area error to 0.15. Derive a sufficient degree, compute its exact polynomial and target integrals, then explain what would change if only a grid maximum were available." hint="L=3 controls the general error bound, while the corner location changes the exact area. Use the finite basis-integral identity.">
      <Prose>With c=1/4 and L=3, the bound 3/(2√n)≤0.15 holds once √n≥10, so degree 100 gives uniform error at most 0.15 and therefore integral error at most 0.15. The exact target area is (3/2)(1/16+9/16)=15/16. The exact polynomial area is (3/101)∑ₖ|k/100−1/4|=381/404, giving absolute error 9/1616≈0.005569. A grid maximum is a lower bound on the supremum error, so it cannot certify the missing points. A valid additional regularity bound between grid points could repair that approach, but it must be derived and added to the sampled error.</Prose>
    </Practice>
    <H3>Evaluate the same polynomial with an ordinary tool</H3>
    <Prose>SciPy’s <Code>BPoly</Code> represents a piecewise polynomial in the Bernstein basis. For the single interval [0,1], the n+1 target-node values go into a coefficient array of shape (n+1,1).</Prose>
    <BPolyConstructionFigure />
    <Prose>For n=4 each node value f(k/4) is copied into cell [k,0] of the coefficient column. These are basis coefficients, not interpolation constraints. Set <Code>extrapolate=False</Code> so an outside-domain request produces NaN instead of quietly extending the approximation.</Prose>
    <Prose>The constructor <Code>BPoly(coefficients[:, None], [0,1], extrapolate=False)</Code> evaluates the identical polynomial as the weighted sum. Its <Code>integrate(0,1)</Code> should agree, within floating tolerance, with the exact rational sum of coefficients divided by n+1. <Code>from_derivatives</Code> solves a Hermite interpolation problem; it is a different constructor for a different input contract.</Prose>
    <Prose>The comparison file needs NumPy and SciPy; it was run with Python 3.12.14, NumPy 2.3.5 and SciPy 1.18.1. Its scratch <Code>weights</Code> and <Code>exact_area</Code> functions reproduce the construction above, and the tool handles polynomial storage and evaluation.</Prose>
    <RunnableExample example={realAnalysisBPolyExample}><Prose>Across 72 degree/corner/input comparisons, the largest scratch/tool value difference is about 4.441×10⁻¹⁶ and the largest exact/tool area difference about 3.331×10⁻¹⁶, below the declared floating tolerance 2×10⁻¹². Outside-domain requests return NaN.</Prose></RunnableExample>
    <Practice title="O. Diagnose the ordinary-tool report" question="At n=12 and corner c=1/5, a colleague calls BPoly an interpolant through every target node and calls a fine-grid maximum a uniform certificate. Construct the coefficients, test the interior node x=1/4, verify the endpoint and area identities, and correct both claims." hint="A basis coefficient is not usually the polynomial value at its node. Inspect x=1/4, which is the node k=3, and distinguish finite observations from a bound for every x.">
      <Prose>The coefficients are |k/12−1/5| for k=0,…,12, in one column. At the interior node x=1/4, the target is 1/20=0.05, but the polynomial is exactly 4518161/41943040≈0.107721. Thus it does not interpolate that node. At x=0 and x=1 the sole nonzero basis weights reproduce the target values 1/5 and 4/5. Its exact area is 23/65≈0.353846, compared with the target area 17/50=0.34. The difference is 9/650≈0.013846.</Prose>
      <Prose>The sufficient domain-wide bound is 1/(2√12)≈0.1443. A smaller observed grid error does not replace that certificate. A correct report says that scratch and BPoly evaluate the same degree-at-most-12 Bernstein polynomial to a stated floating tolerance, the exact area identity gives its integral, and the analytic bound controls every input. It neither asserts interior interpolation nor turns a finite grid into a proof.</Prose>
    </Practice>
    <section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H3>Make the method reusable</H3>
    <LessonTable caption="Questions to answer before passing a limit through an operation" headers={['Proposed operation', 'Useful sufficient evidence', 'A warning example from this lesson']} rows={[['Take a sequence limit', 'A proved tail bound, real Cauchy condition, or applicable completeness theorem', 'Small consecutive steps can accumulate'], ['Control every input', 'A supremum error bound tending to zero on the stated domain', 'A moving witness can defeat every fixed sample'], ['Preserve continuity', 'Continuous terms and uniform convergence', 'Continuous curves cannot uniformly approach a jump'], ['Exchange integral and limit', 'Uniform convergence on a finite interval, or an appropriate measure-theoretic theorem', 'Mass can concentrate or escape along an infinite interval'], ['Exchange derivative and limit', 'Uniform derivative convergence plus one convergent base value under the stated differentiability hypotheses', 'Tiny function values can have nonconvergent derivatives'], ['Differentiate a power series', 'Work inside its radius on a compact subinterval; check endpoints separately', 'A derivative series may become harmonic at an endpoint'], ['Exchange expectation and limit', 'For example, probability convergence plus uniform integrability', 'Bounded means alone can hide rare large contributions']]} />
    <Prose>You are ready to continue when you can read the order of the quantifiers, prove a convergence claim beyond a finite plot, construct a witness against a false claim, select an error measure for an application, and explain why an interchange theorem applies. Revisit a question with a changed domain or scaling and write the argument before drawing the picture. Numerical exploration helps find the right conjecture; the bound or counterexample explains its reach.</Prose>
    <Prose>The next topic is <a href="/learn/path/full-curriculum/measure-theory-probability-spaces?module=math-foundations">Measure Theory &amp; Probability Spaces</a>. It uses these limiting arguments to say which events can be given a probability and when a limit may pass through an expectation. For analysis applications, later PDE and Numerical PDE lessons use the distinction between solution values, derivative control and convergence in a chosen norm. The earlier Fourier, Measure Theory and Functional Analysis topics offer connected revisits; these links do not change the module's reading order.</Prose></section>
    <Sources alternatives={<>
      <Prose><strong>A lecture route:</strong> MIT's <a href="https://www.youtube.com/watch?v=_HRTdXJgZ0Q" target="_blank" rel="noreferrer">18.100A Lecture 23: Pointwise and Uniform Convergence</a> and <a href="https://www.youtube.com/watch?v=gXPX29KfEc4" target="_blank" rel="noreferrer">Lecture 24: Uniform Convergence and Consequences</a> pair well with sections 6–10. The first lecture introduces the two convergence promises; the second studies which operations preserve their limits. Use the matching written notes to reconstruct each proof. Try proving the xⁿ counterexample before following the lecture's route.</Prose>
      <Prose><strong>A written route:</strong> Jiří Lebl's <a href="https://www.jirka.org/ra/html/ra.html" target="_blank" rel="noreferrer">Basic Analysis</a> develops the sequence and continuity foundations before function sequences. Read its worked proofs, close the text, then reconstruct one with a changed domain. The optional probability branch is more advanced and can be deferred until expectations, measurable events and dominated convergence are familiar.</Prose>
    </>}>
      <li><a href="https://www.jirka.org/ra/html/sec_puconv.html" target="_blank" rel="noreferrer">Lebl, §6.1: Pointwise and uniform convergence</a> — definitions, domain-dependent examples and the supremum formulation. Useful for practicing the order of witnesses.</li>
      <li><a href="https://www.jirka.org/ra/html/sec_liminter.html" target="_blank" rel="noreferrer">Lebl, §6.2: Interchange of limits</a> — continuity, Riemann integration, derivative hypotheses and power-series operations. Match each conclusion to its actual assumptions.</li>
      <li><a href="https://www.ocw.mit.edu/courses/18-100a-real-analysis-fall-2020/mit18_100af20_lec_full2.pdf" target="_blank" rel="noreferrer">MIT 18.100A lecture notes</a> — an alternate course progression and function-sequence examples. Use its late-course function-sequence proofs alongside the lectures, and its early sections for the completeness and continuity arguments.</li>
      <li><a href="https://ocw.mit.edu/courses/18-226-probabilistic-methods-in-combinatorics-fall-2022/mit18_226_f22_lec06-07.pdf" target="_blank" rel="noreferrer">Yufei Zhao, §4.7: Weierstrass approximation</a> — the Bernstein construction through a binomial random variable. It explains why averaging and concentration can prove uniform approximation; the Lipschitz estimate here was derived explicitly from finite weighted sums.</li>
      <li><a href="https://sites.math.duke.edu/~rtd/PTE/PTE5_011119.pdf" target="_blank" rel="noreferrer">Rick Durrett, Probability: Theory and Examples, fifth-edition draft</a> — §2.3 for probability convergence and subsequences, §4.6 for uniform integrability and L¹ convergence. An advanced reference for the optional branch, with broader equivalences and applications beyond this page.</li>
      <li><a href="https://www.mathnet.ru/php/getFT.phtml?jrnid=khmo&amp;option_lang=rus&amp;paperid=107&amp;what=fullt" target="_blank" rel="noreferrer">Bernstein’s original 1912 approximation paper</a> — the positive-weight construction behind the corner example. Zhao’s modern proof above makes the near/far argument easier to follow.</li>
      <li><a href="https://docs.scipy.org/doc/scipy/reference/generated/scipy.interpolate.BPoly.html" target="_blank" rel="noreferrer">SciPy BPoly documentation</a> — coefficient shape, interval knots and extrapolation; use <a href="https://docs.scipy.org/doc/scipy/reference/generated/scipy.interpolate.BPoly.integrate.html" target="_blank" rel="noreferrer">BPoly.integrate</a> for the same polynomial’s area. Compare the input contract with the complete tool file before adapting it.</li>
    </Sources>
  </div>
};
