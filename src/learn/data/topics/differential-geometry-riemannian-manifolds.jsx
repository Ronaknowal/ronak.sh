import { Code, H2, H3, Prose } from '../../components/content';
import { MathBlock } from '../../components/content/Math.jsx';
import { LessonTable, Sources } from '../../components/lesson-labs/LessonElements.jsx';
import { RunnableExample } from '../../components/lesson-labs/RunnableExample.jsx';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/differential-geometry-reading.css';
import { ValidStateDrawing, NeighbourhoodDrawing, TransitionMapDrawing, PoleSeamDrawing, VelocityDrawing, CoordinateBasisDrawing, LevelLinesDrawing, MetricEllipsesDrawing, PairingDrawing, ProjectionDrawing, AreaCellDrawing, BandsSamplingDrawing, ExpMapDrawing, LogDomainDrawing, RetractionOrderDrawing } from '../../components/lesson-labs/DifferentialGeometryFoundationDrawings.jsx';
import { TangentAccelerationDrawing, MovingFrameDrawing, RouteDependenceDrawing, AngleExcessDrawing, FlatteningDrawing, GaussBonnetDrawing, CircleMeansDrawing, CovariancePathsDrawing, FisherCoordinateDrawing, PoincareDiskDrawing, StepSizeDrawing, GradientCheckDrawing, VectorTransportDrawing, StiefelDrawing } from '../../components/lesson-labs/DifferentialGeometryCurvatureDrawings.jsx';
import { CircleChartsLab, MetricLab, ArcChordLab, StepLab, PolarLab, TransportLab, RingsLab, DiskLab } from '../../components/lesson-labs/DifferentialGeometryReadingLabs.jsx';
import { differentialGeometryReadingExamples } from '../differential-geometry-reading-examples.js';

const lessonLink = (id, anchor = '', module = 'math-foundations') => `/learn/path/full-curriculum/${id}?module=${module}${anchor ? `#${anchor}` : ''}`;

function Example({ id }) {
  const example = differentialGeometryReadingExamples.find(item => item.id === id);
  return <><Prose>{example.question}</Prose><RunnableExample example={example} /><Prose>{example.explanation}</Prose></>;
}

function Practice({ question, hint, children }) {
  return <div className="lesson-exercise" data-lesson-exercise=""><Prose>{question}</Prose>
    <details><summary>Hint</summary><Prose>{hint}</Prose></details>
    <details><summary>Explained solution</summary>{children}</details></div>;
}

export default {
  title: 'Differential Geometry & Riemannian Manifolds',
  readTime: '~120 min read + 3–4 hours investigations and practice',
  hasIntegratedGuide: true,
  content: () => <div className="lesson-pilot lesson-flow differential-geometry-reading">
    <Prose opening="summary">Learn how to calculate when the valid states live on a curved space: describe a point, find its allowed directions, measure movement, differentiate an objective, take a valid step and tell when curvature is real. A circle and a sphere carry the core explanation; later sections show why the chosen geometry matters for averages, covariances, probabilities, hierarchies and optimization.</Prose>
    <Prose opening="prerequisites">From earlier lessons: covectors, metrics and coordinate changes in a fixed space from <a href={lessonLink('tensor-algebra-einsum-notation', '8-separate-an-object-from-its-coordinates')}>Tensor Algebra, section 8</a>; local linear models and constrained curves from <a href={lessonLink('multivariate-calculus-gradients', '2-build-one-local-model-for-every-small-move')}>Multivariate Calculus, sections 2</a> and <a href={lessonLink('multivariate-calculus-gradients', '5-follow-a-curve-and-respect-a-constraint')}>5</a>; the chain rule for Jacobians from <a href={lessonLink('matrix-calculus-jacobians', '4-compose-local-maps-with-the-chain-rule')}>Matrix Calculus, section 4</a>; neighbourhoods and the Euler characteristic from <a href={lessonLink('topology-topological-data-analysis-tda', '3-distinguish-a-cycle-from-a-hole')}>Topology, section 3</a>. Each idea is recalled where it is used.</Prose>
    <Prose opening="route">On a first pass, read sections 1–7 and the core of 9, skipping subsections whose first line says “Deeper”, then practice 1–8. Return for section 8, the deeper subsections and practice 9–13. The drawings and investigations run on this page; the complete Python programs run in your own environment. Most need only NumPy or SymPy; one of them, dg_library_routes.py, also uses Pymanopt, PyTorch and geoopt, and each states its installation line.</Prose>

    <H2>1. A point is not its coordinates</H2>
    <Prose>A camera points in a direction. If you store that direction as a three-component vector of length one, the valid states lie on a sphere. Adding an arbitrary vector usually leaves the sphere:</Prose>
    <ValidStateDrawing />
    <Prose>A compass has the same issue in one fewer dimension: its possible directions form a circle. We need calculus that respects the set of valid states. <strong>Differential geometry</strong> studies smooth spaces through local coordinates, derivatives and geometric quantities. “Local” is essential: a small piece of a circle behaves like an interval, and a small patch of a sphere behaves like a flat region, even though neither whole space has that shape.</Prose>
    <Prose>A <strong>manifold</strong> is a space that near every point looks like an open region of ordinary Euclidean space. Its dimension counts the independent local coordinates: the circle is one-dimensional and the sphere's surface two-dimensional, whatever space surrounds them. We use smooth, finite-dimensional manifolds without boundary unless a section says otherwise. The “looks like” condition is real, and a drawing that looks branched can fail it:</Prose>
    <NeighbourhoodDrawing />
    <Prose>A <strong>chart</strong> assigns coordinates to an open patch, reversibly and continuously. For a smooth manifold, coordinate changes between overlapping charts are smooth with smooth inverses. Formally we also require the space to be Hausdorff, so distinct points have disjoint neighbourhoods, and second countable, so a countable collection of basic open sets suffices; those conditions exclude pathological spaces, and the circle and sphere satisfy them.</Prose>
    <Prose>To see why one chart is not enough, label a circle point by an angle. The chart φ₋ takes values in (−180°, 180°) and must leave out the leftmost point; the chart φ₊ takes values in (0°, 360°) and leaves out the rightmost point. Move the point and watch which labels exist:</Prose>
    <CircleChartsLab />
    <Prose>At 225° the labels are −135° and 225°: two names for one point, differing by 360°. At 180° only φ₊ exists, and at 0° only φ₋. Where both charts apply, the change of label is a smooth function on each connected piece of the overlap:</Prose>
    <TransitionMapDrawing />
    <Prose>An <strong>atlas</strong> is a collection of compatible charts covering the space. A chart's gap is a failure of that label, not a missing state. Longitude on the sphere fails the same way at the poles, where every longitude names one point:</Prose>
    <PoleSeamDrawing />
    <Prose>The sphere is smooth at the pole; only the longitude coordinate stops distinguishing directions there. The circle angle in the charts above is exactly the sphere's longitude φ restricted to the equator, which is why we name the charts φ₋ and φ₊.</Prose>
    <Prose><strong>Run the code:</strong> save a complete block under its file name and run <Code>python dg_charts.py</Code>. Standard-library programs need only Python 3; programs using NumPy or SymPy show their installation line. Printed decimals are rounded results, not claims of exact real arithmetic.</Prose>
    <Example id="charts" />

    <H2>2. Allowed velocities and local measurement</H2>
    <Prose>Imagine moving along a smooth curve c(t) on the sphere. At a chosen time, c′(t) is your instantaneous velocity. It is not itself a point of the sphere, but it is constrained:</Prose>
    <VelocityDrawing />
    <Prose>The set of all such velocities at x is the <strong>tangent space</strong> TₓM, an ordinary vector space attached to that point. For the unit sphere, differentiating c(t)·c(t) = 1 with the product rule gives 2c·c′ = 0. Every allowed velocity v at x therefore obeys x·v = 0: the vectors perpendicular to the radius, a plane through the vector-space origin. Drawing that plane touching x is a picture convention.</Prose>
    <MathBlock>{String.raw`\begin{gathered}S^2=\{x\in\mathbb R^3:x^\top x=1\},\\T_xS^2=\{v:x^\top v=0\}.\end{gathered}`}</MathBlock>
    <Prose>More generally, a regular level set h(x) = 0 has tangent directions in the null space of its derivative: Dh(x)v = 0, the constrained-curve condition from <a href={lessonLink('multivariate-calculus-gradients', '5-follow-a-curve-and-respect-a-constraint')}>Multivariate Calculus, section 5</a>. “Regular” means the constraint derivative has full rank; at a rank failure this calculation alone does not certify a smooth manifold or its dimension.</Prose>
    <H3>A local parameterization turns coordinate changes into velocities</H3>
    <Prose>Let F(q¹, q²) map two coordinates into a surface in three-dimensional space. Superscripts label components; they are not powers. Its columns ∂₁F and ∂₂F form a tangent basis when the derivative has rank two, and a coordinate velocity (v¹, v²) becomes the physical velocity Jv, where J is the three-by-two Jacobian with those columns. For a sphere of radius R, take the polar angle θ measured down from the north pole and the longitude φ:</Prose>
    <MathBlock>{String.raw`F(\theta,\phi)=R(\sin\theta\cos\phi,\ \sin\theta\sin\phi,\ \cos\theta),\quad 0<\theta<\pi.`}</MathBlock>
    <CoordinateBasisDrawing />
    <Prose>Lavender marks the θ direction and rose the φ direction throughout sections 1–4. The θ basis vector has length R and the φ basis vector length R sin θ, so equal coordinate changes do not mean equal travel: on a radius-two sphere at θ = 60°, a small longitude change δφ has length about √3|δφ| = 1.732051|δφ|.</Prose>
    <H3>A differential counts change; it is not a direction</H3>
    <Prose>A <strong>differential</strong> describes the first-order effect of a velocity on a function. For a scalar f, dfₓ(v) is the rate of change of f along any curve with initial velocity v. Here is the picture for the running example f = 2x − y in the plane:</Prose>
    <LevelLinesDrawing />
    <Prose>The velocity (3, 2) crosses 4 unit-spaced level lines, so df(v) = 4. In coordinates the differential is the row of partial derivatives acting on the velocity column, a linear functional also called a <strong>covector</strong>, written ω with components ωᵢ. It answers “how much does f change?” for every velocity at once; it does not single out a preferred direction.</Prose>
    <MathBlock>{String.raw`\begin{aligned}\frac{d}{dt}f(c(t))\big|_{t=0}&=df_x(v)=\sum_i\omega_iv^i,\\\omega_i&=\partial_if.\end{aligned}`}</MathBlock>
    <Prose>For a map Φ: M → N rather than a scalar, the differential sends TₓM to T<sub>Φ(x)</sub>N; in coordinate charts it is the Jacobian of the coordinate version of Φ, and differentials compose by the chain rule of <a href={lessonLink('matrix-calculus-jacobians', '4-compose-local-maps-with-the-chain-rule')}>Matrix Calculus, section 4</a>, with the source and destination tangent spaces made explicit.</Prose>
    <H3>A metric is a local ruler</H3>
    <Prose>To compare velocities we need a ruler at each point. A <strong>Riemannian metric</strong> assigns a smoothly varying positive-definite inner product to every tangent space: it gives the squared length of a velocity and the angle between two velocities at the same point. “Positive definite” means every nonzero velocity has strictly positive squared length; we do not use the indefinite metrics of spacetime here. In coordinates it is a symmetric matrix G(q):</Prose>
    <MathBlock>{String.raw`\begin{gathered}\langle v,w\rangle_q=v^\top G(q)w,\qquad \|v\|_q=\sqrt{v^\top G(q)v},\\ \cos\angle(v,w)=\frac{v^\top G(q)w}{\|v\|_q\|w\|_q}.\end{gathered}`}</MathBlock>
    <Prose>If the surface inherits the ambient dot product, then (Jv)·(Jw) = vᵀ(JᵀJ)w, so G = JᵀJ: the <strong>induced metric</strong>. For the sphere it is ds² = R²dθ² + R²sin²θ dφ², where ds² abbreviates the squared length of a tiny displacement. A manifold can carry other metrics; an embedding does not force every application to use the induced one. The ruler is easiest to see as the set of coordinate steps that have the same physical length:</Prose>
    <MetricEllipsesDrawing />
    <Prose>Near a pole the ellipses stretch in φ: a large longitude change is a short trip. At the pole itself the coordinate matrix diag(R², R²sin²θ) becomes singular because this coordinate basis collapses; the sphere's metric is perfectly nondegenerate in a chart that covers the pole.</Prose>

    <H2>3. Steepest depends on the metric</H2>
    <Prose>The differential says how much f changes along each velocity. To choose the steepest direction we also need to know which velocities count as equally long, and that is the metric's job. The <strong>Riemannian gradient</strong> is the vector whose metric pairing with every v equals df(v). If its components are ξ, the requirement ξᵀGv = ωᵀv for every v means Gξ = ω:</Prose>
    <MathBlock>{String.raw`\begin{gathered}\langle\operatorname{grad}f,v\rangle=df(v),\\ \xi=G^{-1}\omega.\end{gathered}`}</MathBlock>
    <Prose>Why is it steepest? The metric Cauchy–Schwarz inequality gives df(v) ≤ ‖grad f‖ for every unit v, with equality when v is the normalized gradient (unless the gradient is zero). The negative gradient is the fastest first-order decrease per metric unit; that is a local statement, not a promise about a large step.</Prose>
    <H3>The same plane in a sheared grid</H3>
    <Prose>Use coordinates (u, v) with x = u + v and y = v, so the coordinate basis vectors are (1, 0) and (1, 1): neither perpendicular nor equally long. The function f = 2x − y becomes 2u + v, so ω = (2, 1). With the ordinary physical dot product the coordinate metric is G = [[1, 1], [1, 2]], and solving Gξ = (2, 1) gives ξ = (3, −1):</Prose>
    <PairingDrawing />
    <Prose>Transforming ξ back to physical coordinates gives (3 − 1, −1) = (2, −1), exactly the physical gradient. For the velocity with coordinates (1, 2), df(v) = 2·1 + 1·2 = 4, and the pairing through G also gives 4. Treating the components (2, 1) as the gradient would give the wrong pairing. This turns the covector/metric distinction of <a href={lessonLink('tensor-algebra-einsum-notation', '8-separate-an-object-from-its-coordinates')}>Tensor Algebra, section 8</a> into a calculation on each tangent space.</Prose>
    <Prose>Changing coordinates and changing the metric are different operations. The investigation below holds the physical velocity (3, 2) fixed. Shear changes its coordinates and the differential's components; the y-motion cost k replaces dx² + dy² by dx² + k²dy² and changes which direction is steepest:</Prose>
    <MetricLab />
    <Prose>Shear moves ω and the coordinates of v, but df(v) stays 4 and the physical gradient stays (2, −1): relabeling cannot change a measurement. Raising k changes the physical gradient to (2, −1/k²) while df(v) is still 4. The objective is unchanged; the definition of equal effort changed. In formulas, a coordinate change with physical velocity Jũ turns G into JᵀGJ and ω into Jᵀω, while the gradient's components transform by J⁻¹.</Prose>
    <Example id="metric" />
    <H3>Why sphere gradients use a projection</H3>
    <Prose>Suppose f is the restriction of a smooth ambient function f̄ to the unit sphere, with the induced metric. The ambient gradient ∇f̄ may have a radial part (x·∇f̄)x that does no work along any tangent v, because x·v = 0:</Prose>
    <ProjectionDrawing />
    <Prose>Removing the radial part preserves every tangent directional derivative, so it is the sphere gradient:</Prose>
    <MathBlock>{String.raw`\operatorname{grad}_{S^2}f(x)=\nabla\bar f(x)-(x^\top\nabla\bar f(x))\,x.`}</MathBlock>
    <Prose>At x = (1, 0, 0) with ∇f̄ = (1, 2, 0) this gives (0, 2, 0). For a sphere of radius R the removed part is (x·∇f̄)x/R². The projection relies on the induced metric; for another metric you solve with its matrix instead.</Prose>

    <H2>4. Measure paths and surface area</H2>
    <Prose>A metric measures one velocity at one point. To measure a whole path, add up its instantaneous speed. For a piecewise smooth curve q(t), t ∈ [0, T], its length and fixed-time energy are:</Prose>
    <MathBlock>{String.raw`\begin{aligned}L(q)&=\int_0^T\sqrt{\dot q^\top G(q)\dot q}\,dt,\\E(q)&=\frac12\int_0^T\dot q^\top G(q)\dot q\,dt.\end{aligned}`}</MathBlock>
    <Prose>Length is unchanged by a regular increasing reparameterization: speeding up changes the speed and the time element in compensating ways. Energy is different. Cauchy–Schwarz applied to the speed and the constant function 1 gives L² ≤ 2TE, with equality exactly at constant speed, so traveling the same path unevenly in a fixed time costs more energy.</Prose>
    <Prose>The <strong>Riemannian distance</strong> between two points is the infimum of the lengths of connecting paths. It measures permitted travel, not a shortcut through the surrounding space. Compare the two on a unit sphere:</Prose>
    <ArcChordLab />
    <Prose>Points a central angle α ∈ [0, π] apart have distance Rα, while their chord has length 2R sin(α/2): for perpendicular unit directions, π/2 = 1.570796 against √2 = 1.414214. Distinct non-antipodal points have a unique shortest great-circle arc; the same great circle also supplies a longer one. At 180° every half great circle through both points is shortest, so the distance is definite but the shortest direction is not. Learned data show the same effect: in <a href={lessonLink('t-sne-umap-manifold-learning', '2-a-short-route-can-be-long-on-the-surface', 'classical-ml')}>t-SNE &amp; UMAP, section 2</a>, a short straight route can be long along the data.</Prose>
    <Example id="paths" />
    <H3>The metric also says how much area a coordinate cell covers</H3>
    <Prose>A tiny coordinate rectangle maps to a tangent parallelogram:</Prose>
    <AreaCellDrawing />
    <Prose>Its squared area is the determinant of the 2×2 Gram matrix G, |e₁|²|e₂|² − (e₁·e₂)², so the Riemannian area element is √det G times the coordinate area; on the sphere it is R² sin θ dθ dφ. In three dimensions the cross product e₁ × e₂ has the same magnitude, which is what <Code>np.cross</Code> computes in the program below. Integrating φ from 0 to 2π and θ from a to b gives the band area 2πR²(cos a − cos b), and the full sphere has 4πR². Equal-width bands are not equal-area bands, and the same factor decides how to sample uniformly:</Prose>
    <BandsSamplingDrawing />
    <Prose>A uniform surface point comes from choosing the height z/R = cos θ uniformly in [−1, 1] and φ uniformly in [0, 2π): the change of variable absorbs sin θ. Choosing θ uniformly instead puts too much probability per unit area near the poles. This is the reference-measure principle of <a href={lessonLink('measure-theory-probability-spaces')}>Measure Theory</a> appearing as a geometric area element.</Prose>
    <Example id="area" />

    <H2>5. Follow a geodesic or take a valid step</H2>
    <Prose>A straight Euclidean path has constant velocity and zero acceleration. A path on a surface usually needs some ambient acceleration just to stay on the surface; the geometric replacement for straightness is zero <em>tangent</em> acceleration. A constant-speed path whose acceleration is purely normal to the surface is a <strong>geodesic</strong>; section 6 gives the version that needs no surrounding space.</Prose>
    <Prose>On the unit sphere, start at x with tangent velocity v. The curve c(t) = cos(t‖v‖) x + sin(t‖v‖) v/‖v‖ stays at unit length, begins with velocity v and satisfies c″ = −‖v‖²c: its acceleration is purely radial, so it is a geodesic (a great circle). At time one this defines the sphere's <strong>exponential map</strong>:</Prose>
    <MathBlock>{String.raw`\operatorname{Exp}_x(v)=\cos\|v\|\,x+\operatorname{sinc}\|v\|\,v,\qquad \operatorname{sinc}(s)=\frac{\sin s}{s},\ \operatorname{sinc}(0)=1.`}</MathBlock>
    <ExpMapDrawing />
    <Prose>“Exponential” names this geometric map from tangent velocity to endpoint, not an entrywise exponential. On a general manifold Expₓ(v) means following the geodesic with initial velocity v for time one, wherever that solution exists. The drawing shows the map's one collapse on the sphere: every tangent vector of length π lands on the antipode.</Prose>
    <Prose>The <strong>logarithm map</strong> goes back: it turns a point y into the starting velocity of the shortest geodesic to it. On the unit sphere, away from the antipode, let α = atan2(‖x × y‖, x·y); then Logₓ(y) = α(y − cos α x)/sin α, of length α, and Logₓ(x) = 0. The program uses an equivalent cross-product form that avoids cancellation when the points nearly coincide, and refuses an unresolved antipode. After a long journey, Log does not return the vector you started with:</Prose>
    <LogDomainDrawing />
    <Prose>For tangent length below π, Logₓ(Expₓ(v)) = v; beyond π the shortest Log chooses another velocity to the same endpoint, and at length π it is not unique. A geodesic minimizes length along sufficiently short segments, not necessarily along a long one. A global existence result is the <strong>Hopf–Rinow theorem</strong>: on a connected, complete, finite-dimensional Riemannian manifold, any two points are joined by a minimizing geodesic. It does not promise uniqueness or that every geodesic segment minimizes. “Complete” means the metric has no missing points at finite distance; section 8 meets a statistical space where that fails.</Prose>
    <H3>A retraction is a simpler valid step</H3>
    <Prose>Optimization needs a valid step, not necessarily an exact geodesic. A <strong>retraction</strong> Retrₓ(v) satisfies Retrₓ(0) = x and has derivative equal to the identity on tangent directions at zero. On the unit sphere the simplest is to step in the tangent direction and normalize: Retrₓ(v) = (x + v)/‖x + v‖, whose denominator √(1 + ‖v‖²) is never zero because x·v = 0.</Prose>
    <Example id="original" />
    <Prose>Exp travels angle ‖v‖; normalization travels arctan ‖v‖ in the same great-circle direction. Compare the two for one gradient step of the objective f(x) = (1, 2, 0)·x on the equator:</Prose>
    <StepLab />
    <Prose>Both endpoints are always valid unit points, but a large step can still raise the objective: the geometry being right does not make the step size right. How closely does the cheap retraction follow Exp for small steps?</Prose>
    <RetractionOrderDrawing />
    <Prose>The gap t − arctan t behaves like t³/3, so the normalizing retraction agrees with Exp to second order: its first and second derivatives at zero match. Retractions are chosen algorithms, not a new distance.</Prose>
    <Example id="maps" />

    <H2>6. Differentiate a moving basis</H2>
    <Prose>In section 5 we tested straightness with the surrounding space: project the acceleration onto the tangent plane and ask whether anything is left.</Prose>
    <TangentAccelerationDrawing />
    <Prose>That test needs an ambient space. Many manifolds come only with coordinates and a metric, so we need a version built from those alone. The obstacle is that in general coordinates the basis vectors themselves change from point to point:</Prose>
    <MovingFrameDrawing />
    <Prose>A <strong>vector field</strong> chooses one tangent vector at each point. To differentiate one in Cartesian space we subtract nearby vectors in a common fixed basis; in curved coordinates nearby vectors live in different tangent spaces and the basis turns, so component changes mix real change with basis change. A <strong>connection</strong> specifies how to differentiate tangent fields along tangent directions. The covariant derivative ∇<sub>X</sub>Y is linear in the direction X and obeys the product rule in the field Y. In a coordinate basis ∂ᵢ define Γᵏᵢⱼ by ∇<sub>∂ᵢ</sub>∂ⱼ = Σₖ Γᵏᵢⱼ ∂ₖ; differentiating Y = Σ Yʲ∂ⱼ then has a component part and a basis part:</Prose>
    <MathBlock>{String.raw`(\nabla_XY)^k=\sum_iX^i\partial_iY^k+\sum_{i,j}\Gamma^k_{ij}X^iY^j.`}</MathBlock>
    <Prose>Along a curve q(t), replace X by its velocity. <strong>Parallel transport</strong> sets this derivative to zero, and a geodesic transports its own velocity parallel to itself:</Prose>
    <MathBlock>{String.raw`\frac{dV^k}{dt}+\sum_{i,j}\Gamma^k_{ij}\dot q^iV^j=0,\qquad \ddot q^k+\sum_{i,j}\Gamma^k_{ij}\dot q^i\dot q^j=0.`}</MathBlock>
    <H3>The metric selects the Levi-Civita connection</H3>
    <Prose>A connection is extra structure in general, but a Riemannian metric selects a unique one that is <strong>metric-compatible</strong> (differentiating an inner product obeys the product rule) and <strong>torsion-free</strong> (∇<sub>X</sub>Y − ∇<sub>Y</sub>X equals the commutator [X, Y], the difference between applying the two directional derivatives in either order). Coordinate basis fields commute, so torsion-free gives Γᵏᵢⱼ = Γᵏⱼᵢ. To derive the coefficients write Gᵢⱼ = ⟨∂ᵢ, ∂ⱼ⟩. Metric compatibility says ∂ᵢGⱼₘ = Σₚ ΓᵖᵢⱼGₚₘ + Σₚ ΓᵖᵢₘGⱼₚ; adding the version with i and j exchanged and subtracting the version differentiated in m cancels the unwanted terms and leaves 2Σₚ GₘₚΓᵖᵢⱼ. Multiplying by G⁻¹:</Prose>
    <MathBlock>{String.raw`\Gamma^k_{ij}=\frac12\sum_mG^{km}\bigl(\partial_iG_{mj}+\partial_jG_{mi}-\partial_mG_{ij}\bigr).`}</MathBlock>
    <Prose>Gᵏᵐ denotes an entry of the inverse matrix, not an entrywise reciprocal. These are the <strong>Christoffel symbols</strong>. Their transformation includes derivatives of the changing basis, so they are not the components of a tensor, and nonzero symbols alone are no evidence of curvature. On an embedded surface with the induced metric, projecting the ambient derivative into the tangent plane, as in the drawing above, gives exactly this Levi-Civita derivative.</Prose>
    <H3>A straight line in polar coordinates</H3>
    <Prose>Use plane polar coordinates (r, ψ) with G = diag(1, r²). Only ∂<sub>r</sub>G<sub>ψψ</sub> = 2r is nonzero, so the nonzero coefficients are Γ<sup>r</sup><sub>ψψ</sub> = −r and Γ<sup>ψ</sup><sub>rψ</sub> = Γ<sup>ψ</sup><sub>ψr</sub> = 1/r. The straight line (t, b) with b &gt; 0 has r = √(t² + b²) and ψ = atan2(b, t), and direct differentiation gives:</Prose>
    <MathBlock>{String.raw`\begin{gathered}r'=\frac tr,\quad \psi'=-\frac b{r^2},\quad r''=\frac{b^2}{r^3},\quad \psi''=\frac{2bt}{r^4},\\ r''-r(\psi')^2=0,\qquad \psi''+\frac{2r'\psi'}r=0.\end{gathered}`}</MathBlock>
    <PolarLab />
    <Prose>The coordinate accelerations are not zero, yet the connection terms cancel them at every position and height: this is straight, flat motion described through a rotating, stretching basis.</Prose>
    <Example id="connection" />
    <H3>Deeper: second derivatives need the same correction</H3>
    <Prose>The <strong>Riemannian Hessian</strong> differentiates the gradient covariantly: Hess f[v] = ∇<sub>v</sub> grad f. As a bilinear form its coordinate entries are ∂ᵢ∂ⱼf − Σₖ Γᵏᵢⱼ ∂ₖf; the correction is needed because the matrix of ordinary second partial derivatives does not transform as a tensor under nonlinear coordinate changes. On the unit sphere with ambient extension f̄ and projector Projₓ = I − xxᵀ, differentiating grad f = Projₓ∇f̄ and projecting gives Hess f[v] = Projₓ(∇²f̄ v) − (x·∇f̄)v for tangent v. The second term accounts for the turning tangent plane; section 9 uses it to tell minima from maxima.</Prose>

    <H2>7. Carry an arrow and detect curvature</H2>
    <Prose>Parallel transport carries an arrow along a path while keeping its covariant derivative zero. Metric compatibility preserves its length and its inner products with other transported arrows. It does not promise that two routes to the same place agree:</Prose>
    <RouteDependenceDrawing />
    <Prose>Starting from the same arrow at N, the two routes deliver arrows 90° apart at P. Comparing arrows only makes sense in one tangent space, so the natural measurement is to go around a closed loop and compare the returned arrow with the one we started with. Carry an arrow around the loop N → P → Q → N, where Q sits at a chosen longitude on the equator:</Prose>
    <TransportLab />
    <Prose>For the 90° wedge the arrow returns turned by 90°, the same 90° by which the two arrivals at P differed: going around the loop is the direct route out and the route via Q back. On a non-antipodal leg x → y the transport has the closed form V ↦ V − [(V·y)/(1 + x·y)](x + y), valid for the shorter great-circle arc only, which is why each leg here stays away from antipodes.</Prose>
    <Prose>This also explains a practical rule in optimization with momentum. A stored momentum vector belongs to the old point's tangent space; before combining it with a new gradient, move it to the new tangent space along the update route. Reusing its coordinate components ignores the turning basis.</Prose>
    <Example id="transport" />
    <H3>The turn is the triangle's angle excess</H3>
    <Prose>The wedge loop is a geodesic triangle with angles φ, 90° and 90°. A flat triangle's angles sum to 180°; this one's sum to 180° + φ. The excess over 180° is the third way to find the same number:</Prose>
    <AngleExcessDrawing />
    <Prose>For the octant triangle the angle excess is π/2 = 90°, its area on the unit sphere is π/2, and the loop turned the arrow by 90°: one quantity found by four routes (two arrivals, one loop, one angle sum, one area). For a sphere of radius R the area is R²φ and the curvature 1/R², so the turn stays φ whatever the radius. A tiny triangle has almost no excess, which is why small regions look flat.</Prose>
    <Example id="excess" />
    <H3>Intrinsic curvature measures the failure of local comparisons to commute</H3>
    <Prose>Transport around a tiny loop, first in one direction and then another, and compare with the reverse order. The leading discrepancy is the <strong>Riemann curvature operator</strong>. We fix this convention, under which a round sphere has positive curvature; some books use its negative:</Prose>
    <MathBlock>{String.raw`\operatorname{Rm}(X,Y)Z=\nabla_X\nabla_YZ-\nabla_Y\nabla_XZ-\nabla_{[X,Y]}Z.`}</MathBlock>
    <Prose>The bracket term removes the effect of direction fields that do not commute; for coordinate fields [∂ᵤ, ∂ᵥ] = 0. For the tangent plane spanned by X and Y, the <strong>sectional curvature</strong> is ⟨Rm(X, Y)Y, X⟩ divided by ‖X‖²‖Y‖² − ⟨X, Y⟩², the squared area of their parallelogram. A surface has only one tangent plane at each point, so this number is its <strong>Gaussian curvature</strong> K. For a geodesic triangle in a region of constant K, the angle excess equals K times the area, as on the sphere.</Prose>
    <H3>Derive a whole family rather than memorize labels</H3>
    <Prose>Consider the local metric ds² = (dq¹)² + w(q¹)²(dq²)² with w &gt; 0, a “warped” product. The coefficient formula gives Γ¹₂₂ = −ww′ and Γ²₁₂ = Γ²₂₁ = w′/w. Computing the q¹ component of Rm(∂₁, ∂₂)∂₂: differentiating −ww′ gives −(w′)² − ww″, and the product of connection terms contributes +(w′)², leaving −ww″. Dividing by the area factor w²:</Prose>
    <MathBlock>{String.raw`K=-\frac{w''(q^1)}{w(q^1)}.`}</MathBlock>
    <LessonTable caption="Different metrics tested by the same calculation" headers={['Space and coordinates', 'w(q¹)', 'K']} rows={[
      ['Plane in polar coordinates, q¹ = r > 0', 'q¹', '0'], ['Cylinder of radius R, axial and angular coordinates', 'R', '0'],
      ['Round sphere, q¹ = meridian distance from the pole', 'R sin(q¹/R)', '1/R²'],
      ['Hyperbolic plane, curvature length ℓ', 'ℓ exp(q¹/ℓ)', '−1/ℓ²'],
    ]} />
    <Example id="curvature" />
    <Prose>The cylinder bends in three-dimensional space, yet its intrinsic curvature is zero. The test is whether a piece can be laid flat without changing lengths:</Prose>
    <FlatteningDrawing />
    <Prose>Gauss's <strong>Theorema Egregium</strong> says K depends only on lengths measured within the surface, which is why the warped-metric formula needed nothing else. A one-dimensional circle likewise has zero Riemann curvature, because it has no tangent two-plane; its bending as a plane curve is an <em>extrinsic</em> quantity. Keep those meanings separate.</Prose>
    <H3>Add up the curvature of a closed surface</H3>
    <Prose>Cut the unit sphere into geodesic triangles and add their angle excesses. The three coordinate great circles do it with eight octants, each with excess π/2:</Prose>
    <GaussBonnetDrawing />
    <Prose>The total is 8 × π/2 = 4π, and the triangulation has V − E + F = 6 − 12 + 8 = 2, the Euler characteristic χ of <a href={lessonLink('topology-topological-data-analysis-tda', '3-distinguish-a-cycle-from-a-hole')}>Topology, section 3</a>. The <strong>Gauss–Bonnet theorem</strong> says this is no coincidence: for a compact, boundaryless, smooth two-dimensional Riemannian manifold, ∫K dA = 2πχ, integrated against the Riemannian area (orientation is not needed). Bending or denting the sphere moves curvature around but cannot change its total. The torus has Betti numbers 1, 2, 1, so χ = 1 − 2 + 1 = 0, and its positive outer curvature exactly cancels its negative inner curvature. With a boundary, the formula adds the geodesic curvature of the boundary and its exterior corner angles; for a geodesic triangle bounding a disk it becomes angle excess = ∫K dA.</Prose>
    <H3>Curvature changes how nearby geodesics spread</H3>
    <Prose>For a constant-curvature surface, neighbouring radial geodesics from one point separate at the rate S(s), which satisfies S″ + KS = 0 with S(0) = 0 and S′(0) = 1: the radial <strong>Jacobi equation</strong>. It describes the linearized response to turning the initial direction, not the exact separation of distant rays. With curvature length ℓ (K = ±1/ℓ²) the solutions are S = s in flat geometry, ℓ sin(s/ℓ) on the sphere and ℓ sinh(s/ℓ) on the hyperbolic plane. In geodesic polar coordinates (s, φ), where s is the geodesic distance from the centre, the metric is ds² + S(s)²dφ², so a circle of geodesic radius s has length 2πS(s). Draw those circles with the circumference they really have:</Prose>
    <RingsLab />
    <Prose>On the sphere the ring is shorter than 2πs, so a flat drawing must bulge; on the hyperbolic plane it is longer, growing like e<sup>s</sup>, so the surface has exponentially more room as you move out. Section 8 uses that room.</Prose>
    <H3>Deeper: Ricci and scalar curvature</H3>
    <Prose>In higher dimensions different tangent two-planes can have different sectional curvatures. <strong>Ricci curvature</strong> sums them: for a unit X, Ric(X, X) = Σᵢ ⟨Rm(eᵢ, X)X, eᵢ⟩ over an orthonormal basis. <strong>Scalar curvature</strong> is its trace. On a surface Ric(X, X) = K‖X‖² and the scalar curvature is 2K; in dimension n with constant sectional curvature K the scalar is n(n − 1)K. These contractions summarize the full curvature tensor; they do not replace it.</Prose>

    <H2>8. Choose geometry for an application</H2>
    <H3>Direction retrieval and directional averages</H3>
    <Prose>Suppose embeddings and their query are normalized to unit length. Cosine similarity x·y, chord distance √(2 − 2x·y) and sphere distance arccos(x·y) rank nearest neighbours identically, because each is a monotone function of the others on [−1, 1]. Their values differ, and so do the averages, losses and optimizers built on them. Without normalization, Euclidean distance also depends on magnitudes. Averages show the difference most clearly:</Prose>
    <CircleMeansDrawing />
    <Prose>A mean is a minimizer of summed squared distances, so it depends on which distance. For angles 0°, 0° and 90°, normalizing the vector average (chord loss) gives 26.565051°, while minimizing squared arc distance gives 30°. For data at 0° and 180°, the vector average is zero and cannot be normalized, and the arc loss has two minimizers. An intrinsic mean, also called a Fréchet mean for its loss, may be nonunique; curvature, spread and domain matter. A learned embedding does not by itself prove that its metric recovers the physical geometry of the data; that is a modelling and validation question.</Prose>
    <Example id="means" />
    <H3>Covariance matrices have more than one useful metric</H3>
    <Prose>In this subsection Σ names a covariance matrix; summation keeps its usual role elsewhere. A symmetric matrix Σ is positive definite when vᵀΣv &gt; 0 for every nonzero v. Such matrices form an open convex cone in the space of symmetric matrices, and with the Frobenius metric tr(W₁W₂) that cone is flat: its straight path is (1 − t)Σ₁ + tΣ₂. Two other metrics are common. The <strong>log-Euclidean</strong> metric treats matrix logarithms as Euclidean coordinates; its path is exp((1 − t) log Σ₁ + t log Σ₂). The <strong>affine-invariant</strong> metric measures symmetric tangent matrices W₁, W₂ at Σ by tr(Σ⁻¹W₁Σ⁻¹W₂), which keeps distances fixed under every invertible change of feature coordinates Σ ↦ AΣAᵀ:</Prose>
    <MathBlock>{String.raw`\begin{gathered}C=\Sigma_1^{-1/2}\Sigma_2\Sigma_1^{-1/2},\qquad \gamma(t)=\Sigma_1^{1/2}C^t\Sigma_1^{1/2},\\ d_{\rm aff}(\Sigma_1,\Sigma_2)=\|\log C\|_F.\end{gathered}`}</MathBlock>
    <Prose>Here is what the choice does to the covariance ellipses between diag(2, 0.5) and the same matrix rotated by 60°:</Prose>
    <CovariancePathsDrawing />
    <Prose>The straight path swells: its midpoint has a larger determinant (more spread) than either endpoint, an artefact of averaging entries. Both other paths keep the determinant at 1, but they are different geometries and their midpoints differ. For commuting diagonal matrices they agree: between diag(1, 4) and diag(4, 1) both give diag(2, 2), against the arithmetic diag(2.5, 2.5). A matrix function such as Σ<sup>t</sup> applies the scalar function to the eigenvalues, Σ = U diag(λᵢ)Uᵀ ↦ U diag(λᵢᵗ)Uᵀ; entrywise powers or logarithms do not implement these formulas.</Prose>
    <Example id="spd" />
    <H3>Fisher geometry gives a statistical distance with a finite-distance edge</H3>
    <Prose>For a regular, identifiable probability model, the Fisher metric is the expected outer product of the score; it is positive definite exactly when no parameter direction is locally unidentifiable. <a href={lessonLink('second-order-methods-l-bfgs-k-fac-shampoo-natural-gradient', '4-measure-how-the-distribution-changes')}>Second-Order Methods, section 4</a> uses it to precondition optimization; here we look at its geometry for a Bernoulli model with 0 &lt; p &lt; 1. The score is 1/p for an observed 1 and −1/(1 − p) for an observed 0, so the expected squared score is 1/[p(1 − p)] and ds² = dp²/[p(1 − p)]. At p = 0.2 this is 6.25, the same Fisher information as in that lesson. Integrating du/dp = 1/√[p(1 − p)] gives u = 2 arcsin √p, in which the metric is simply du² on the interval (0, π):</Prose>
    <FisherCoordinateDrawing />
    <MathBlock>{String.raw`u(p)=2\arcsin\sqrt p,\qquad d_F(p,q)=|u(p)-u(q)|.`}</MathBlock>
    <Prose>The metric coefficient blows up at the ends, but its square root is integrable, so the distance from any p to the limit p → 0 is the finite value u(p). The regular Bernoulli manifold is therefore not complete: the Hopf–Rinow hypothesis fails, and the missing endpoints are a finite distance away. Adding the degenerate distributions changes the statistical model; it is not a relabeling.</Prose>
    <Example id="fisher" />
    <H3>Hyperbolic space has room for trees</H3>
    <Prose>Section 7's hyperbolic ring grew like 2π sinh s. A tree also grows exponentially, doubling its nodes at each level, which is why hyperbolic geometry suits hierarchies. The <strong>Poincaré disk</strong> draws the whole hyperbolic plane inside the unit disk with the metric 4|dx|²/(1 − |x|²)², so the distance from the centre to Euclidean radius r is 2 artanh r:</Prose>
    <PoincareDiskDrawing />
    <Prose>The warped chart ℓe<sup>q¹/ℓ</sup> of section 7, the upper half-plane with metric (dx² + dy²)/y² and this disk are the same curvature −1 geometry (ℓ = 1) in three different coordinates: section 1's “a point is not its coordinates” again. In the half-plane a vertical geodesic has length |log(y₂/y₁)|, so y = 0 is infinitely far away. Crowding near the disk's rim is the same effect seen in another chart:</Prose>
    <DiskLab />
    <Prose>Points that look close near the rim are far apart. Nickel and Kiela's Poincaré embeddings exploit this to embed hierarchies with low distortion in few dimensions; their update rescales the Euclidean gradient by (1 − ‖θ‖²)²/4, which is the inverse disk metric, and projects back inside the ball, a retraction-type step rather than Exp. That geometry suits tree-like data; it is no claim about predictive performance in general.</Prose>
    <H3>Deeper: combine the gradient with volume to get a diffusion operator</H3>
    <Prose>We can now measure change and volume. The metric divergence of a vector field V is its outward flow per unit volume: with det G the metric determinant, div V = (1/√det G) Σᵢ ∂ᵢ(√det G Vⁱ). Applying it to the gradient gives the <strong>Laplace–Beltrami operator</strong>, the manifold version of the Laplacian:</Prose>
    <MathBlock>{String.raw`\Delta f=\operatorname{div}(\operatorname{grad}f)=\frac1{\sqrt{\det G}}\sum_{i,j}\partial_i\!\left(\sqrt{\det G}\,G^{ij}\partial_jf\right).`}</MathBlock>
    <Prose>For the round sphere and f = cos θ, the gradient coefficient in θ is −sin θ/R²; multiplying by the volume factor R² sin θ gives −sin²θ, and differentiating and dividing by the volume gives Δf = −2 cos θ/R². Height is an eigenfunction. This Δ is nonpositive on a closed manifold; spectral contexts often use −Δ. The heat equation ∂ₜf = Δf diffuses with respect to the chosen metric and volume; boundary conditions are extra data on a domain with boundary.</Prose>
    <Example id="laplacian" />

    <H2>9. Complete a constrained optimization</H2>
    <Prose>Now assemble a complete workflow. Given a symmetric matrix H, minimize f(x) = xᵀHx subject to ‖x‖ = 1. This Rayleigh quotient selects an extremal direction in quadratic models and eigenvalue problems. The ambient gradient is 2Hx, and projecting gives grad f = 2(Hx − f x). A zero gradient means Hx = f x, so every eigenvector is stationary, not only the one we want.</Prose>
    <Prose>The sphere Hessian of section 6 tells them apart: Hess f[v] = 2(Projₓ Hv − f v). At a unit eigenvector with eigenvalue λ, a unit tangent eigenvector for another eigenvalue μ has objective curvature 2(μ − λ). At the smallest eigenvalue all of these are nonnegative, at the largest nonpositive, and intermediate eigenvectors are saddles. This is the curvature of the <em>objective along the sphere</em>, distinct from the sphere's own Gaussian curvature.</Prose>
    <Prose>A step against the tangent gradient followed by normalization is a valid update. How long should it be? Run the same method with two fixed step sizes on H = diag(1, 2, 4):</Prose>
    <StepSizeDrawing />
    <Prose>The geometry is identical in both runs; only the step differs. The objective's curvature along the steep direction sets a limit, just as a learning rate does in flat space. The robust fix is <strong>backtracking</strong>: start with step one and halve it until f(new) ≤ f(old) − 10⁻⁴ · step · ‖grad f‖². From the same start, with first step 1 and tolerance 10⁻⁶, backtracking is stationary after 23 iterations, because it shortens exactly the steps that would overshoot. This Armijo condition demands a definite fraction of the predicted first-order decrease, and with a smooth objective and a nonzero gradient a small enough step always satisfies it in exact arithmetic. A finite program also needs a line-search limit and an iteration limit, because floating-point resolution eventually makes the required decrease unmeasurable.</Prose>
    <Example id="steps" />
    <Example id="optimize" />
    <Prose>The changed matrix in the program has eigenvalues 2, 5 and 9. Its run reaches the value 2 at printed precision with gradient norm about 3.05 × 10⁻⁸, above the requested 10⁻⁸, and reports <Code>line-search limit</Code>: the requested further decrease is too small for floating-point resolution. That is a useful status, not an error to relabel as convergence; a looser justified tolerance gives a stationarity result, and stationarity is still no certificate of a global minimum.</Prose>
    <Prose>Finally, check the gradient itself. Choose a tangent v and compare [f(Expₓ(εv)) − f(Expₓ(−εv))]/(2ε) with ⟨grad f, v⟩ over a range of ε:</Prose>
    <GradientCheckDrawing />
    <Prose>A complete result reports the manifold and metric, the objective, the start, the update map, the stopping rule and status, the feasibility residual, the gradient norm and an independent reference or certificate. A plotted path on a sphere is no evidence that the right gradient was used or that a global minimum was found.</Prose>
    <H3>The same problems through a library</H3>
    <Prose>Manifold-optimization libraries package the projection, retraction and line search you have just built. <a href="https://pymanopt.org/" target="_blank" rel="noreferrer">Pymanopt</a> 2.2.1 takes a manifold, a cost and its Euclidean gradient; <a href="https://geoopt.readthedocs.io/" target="_blank" rel="noreferrer">geoopt</a> 0.5.1 provides PyTorch manifolds such as the Poincaré ball with Riemannian SGD and Adam. Versions were checked on 18 October 2026. <a href="https://geomstats.github.io/" target="_blank" rel="noreferrer">geomstats</a> 2.8.0 offers exponential maps, logarithms and transport for many manifolds, but it fails to import with NumPy 2.4 because <Code>numpy.trapz</Code> was removed; it runs with NumPy below 2.4.</Prose>
    <Example id="library" />
    <H3>Deeper: stochastic and adaptive methods need a vector transport</H3>
    <Prose>Bonnabel's Riemannian stochastic gradient descent replaces each step by a retraction along a noisy tangent gradient and proves convergence to a critical point, as in flat space, under step sizes γₖ with Σγₖ = ∞ and Σγₖ² &lt; ∞ and iterates that stay in a compact set; it does not promise a global optimum. Momentum and adaptive methods must also move stored vectors between tangent spaces. Any rule that does so consistently is a <strong>vector transport</strong>; parallel transport is one, and projection onto the new tangent space is a cheaper one that need not preserve length:</Prose>
    <VectorTransportDrawing />
    <Prose>Bécigneul and Ganea define Riemannian Adam and Adagrad on products of manifolds, adapting one learning rate per factor. On a single general manifold, coordinate-wise adaptivity has no intrinsic meaning, because coordinates are not geometric. geoopt implements these methods.</Prose>
    <H3>Deeper: orthogonality constraints</H3>
    <Prose>The commonest constraint after the sphere is a matrix with orthonormal columns, XᵀX = I, which forms the <strong>Stiefel manifold</strong> St(n, p); with p = 1 it is the sphere again. Its tangent vectors V satisfy XᵀV + VᵀX = 0, for the metric inherited from the surrounding matrix space (the embedded metric) the Riemannian gradient of f is the projection Z − X sym(XᵀZ) of the Euclidean gradient Z, while the other common choice, the canonical metric, gives a different formula, where sym(A) = (A + Aᵀ)/2, and with one column this projection reduces to I − xxᵀ. Retractions use a QR factorization or the polar factor:</Prose>
    <StiefelDrawing />
    <Example id="stiefel" />
    <Prose>Orthogonality-constrained training of neural networks is a longer subject; Boumal's book develops it from this projection.</Prose>

    <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>10. Practise the connections</H2>
      <Prose>Each task changes an input or asks you to transfer a mechanism; none is answered by re-running a program above unchanged.</Prose>
      <Practice question="1. A point has circle angle 310°. Find both chart labels, their difference and a unit tangent vector. Which label survives at 180°?" hint="Subtract 360° to place φ₋ in (−180°, 180°); differentiate (cos φ, sin φ).">
        <Prose>φ₋ = −50° and φ₊ = 310°, so φ₊ − φ₋ = 360°. The point is (cos 310°, sin 310°), and an increasing-angle unit tangent is (−sin 310°, cos 310°) = (0.766044, 0.642788); its dot product with the point is zero. At 180° the φ₋ chart excludes the point, but φ₊ = 180° is valid.</Prose>
      </Practice>
      <Practice question="2. At x = (0, 3, 0) on the radius-three sphere, project ∇f̄ = (2, 5, −1) onto the tangent space. Why is v = (1, 0, 2) tangent?" hint="Use ∇f̄ − (x·∇f̄)x/R²; do not use the unit-sphere denominator by accident.">
        <Prose>x·∇f̄ = 15 and R² = 9, so the removed vector is (0, 5, 0), leaving (2, 0, −1). Since x·v = 0, v is tangent. Both vectors give the same directional derivative along v, here 0, but only the projection is tangent and so works for every direction.</Prose>
      </Practice>
      <Practice question="3. Use x = u + 2v, y = v with physical metric dx² + 9dy² and f = 2x − y. Find G, ω, the gradient components ξ and the physical gradient." hint="Form JᵀBJ with B = diag(1, 9), then solve Gξ = ω.">
        <Prose>G = [[1, 2], [2, 13]] and ω = (2, 3). Solving gives ξ = (2.222222, −0.111111), and the physical gradient is (2.222222 + 2·(−0.111111), −0.111111) = (2, −1/9). The shear changed the components; the cost of y-motion, 3² = 9, explains the small y-component.</Prose>
      </Practice>
      <Practice question="4. On a sphere of radius three, compare the full circle at polar angle θ = 20° with the equator, and compute the area fraction of the band θ ∈ [20°, 50°]." hint="Along that circle ds = R sin θ dφ; integrate the area element for the band.">
        <Prose>The circle has length 2πR sin 20° = 6.446928, against the equator's 2πR = 18.849556. The band fraction is (cos 20° − cos 50°)/2 = 0.148453, independent of R. The circle at θ = 20° is not a geodesic; the equator is.</Prose>
      </Practice>
      <Practice question="5. At x = (1, 0, 0), follow the tangent v = (0, 3π/2, 0). What does Exp return, what does the shortest Log return, and why do they differ?" hint="Evaluate cosine and sine at 3π/2 and choose the shorter arc to that endpoint.">
        <Prose>Expₓ(v) = (0, −1, 0). Its shortest Log is (0, −π/2, 0), not v: the geodesic went three quarters of the way round, and the shortest route goes one quarter the other way. At length π the endpoint would be antipodal and the shortest Log not unique.</Prose>
      </Practice>
      <Practice question="6. For the straight line (t, 2), compute the polar radial acceleration and its correction at t = 0. Does nonzero radial acceleration establish curvature?" hint="Here r = 2, r′ = 0 and ψ′ = −1/2.">
        <Prose>r″ = b²/r³ = 0.5 and the correction −r(ψ′)² = −0.5. Both ψ″ and 2r′ψ′/r are zero. The covariant acceleration is zero and the plane is flat: a changing coordinate component is no measurement of intrinsic curvature.</Prose>
      </Practice>
      <Practice question="7. Take the wedge loop with Q at longitude 50° on a sphere of radius three. Find the enclosed area, the curvature and the final turn, then reverse the loop." hint="The enclosed area is R²φ, and positive orientation is N → P → Q → N.">
        <Prose>φ = 5π/18, so the area is 9 × 5π/18 = 7.853982 and K = 1/9; their product is 5π/18, a turn of +50°, and the reversed loop gives −50°. The triangle's angles are 50°, 90° and 90°, an excess of 50° again. Transport along a route followed exactly backward undoes itself and returns every arrow unchanged.</Prose>
      </Practice>
      <Practice question="8. For ds² = (dq¹)² + (1 + (q¹)²)²(dq²)², compute K and the scalar curvature at q¹ = 0. Is a nonzero w′ needed for curvature?" hint="Use w = 1 + (q¹)², w″ = 2 and scalar curvature = 2K on a surface.">
        <Prose>K = −w″/w = −2/(1 + (q¹)²), so at q¹ = 0 it is −2 and the scalar curvature is −4. There w′ = 0 but w″ ≠ 0, so curvature is nonzero: curvature depends on how the metric bends, not on one connection coefficient.</Prose>
      </Practice>
      <Practice question="9. Compare the arithmetic and affine-invariant midpoints of Σ₁ = diag(1, 9) and Σ₂ = diag(4, 1), and their affine distance. Why can't general matrices be handled with entrywise powers?" hint="For this commuting pair, interpolate each positive diagonal entry geometrically.">
        <Prose>The arithmetic midpoint is diag(2.5, 5); the affine midpoint is diag(2, 3), the geometric means of the entries. The distance is √[(log 4)² + (log(1/9))²] = 2.598001. General matrices need eigenvalue-based matrix functions and the surrounding Σ₁<sup>±1/2</sup> factors; their entries are not independent coordinates for these operations.</Prose>
      </Practice>
      <Practice question="10. In Bernoulli Fisher geometry, how far is p = 1/4 from the boundary p → 0? Is that boundary a point of the regular manifold?" hint="Transform to u = 2 arcsin √p.">
        <Prose>The limiting distance is u(1/4) = 2 arcsin(1/2) = π/3. The regular manifold contains only 0 &lt; p &lt; 1, so the boundary is missing although it is a finite distance away. A diverging metric coefficient by itself does not make a boundary infinitely far.</Prose>
      </Practice>
      <Practice question="11. Let H = U diag(1, 3, 7) Uᵀ, where U rotates by 30° about the z-axis. Run the Rayleigh optimizer with tolerance 10⁻⁶ from (0, 0, 1) and from (1, 2, 3). Predict both outcomes, then name evidence stronger than a small gradient." hint="The z-axis is unchanged by U, so (0, 0, 1) is an eigenvector; which eigenvalue?">
        <Prose>From (0, 0, 1), an eigenvector with eigenvalue 7, the run reports stationary at once with value 7. From (1, 2, 3) it reaches stationary with value 1.0 and gradient norm 5.264 × 10⁻⁷. Stronger evidence: compare the value with the smallest eigenvalue from an independent solver, check feasibility, and inspect the Hessian. At (0, 0, 1) its tangent curvatures are 2(1 − 7) = −12 and 2(3 − 7) = −8, so that stationary point is a maximum.</Prose>
      </Practice>
      <Practice question="12. A geodesic triangle on a sphere of radius two has angles 90°, 75° and 60°. Find its angle excess and its area." hint="For constant K, excess = K × area, and K = 1/R².">
        <Prose>The angles sum to 225°, an excess of 45° = π/4. With K = 1/4 the area is (π/4)/(1/4) = π.</Prose>
      </Practice>
      <Practice question="13. Compute the Poincaré-disk distance between (0.6, 0) and (0, 0.8) by hand, then confirm it with geoopt's PoincareBall." hint="Use d = arccosh(1 + 2‖u − v‖²/((1 − ‖u‖²)(1 − ‖v‖²))).">
        <Prose>‖u − v‖² = 0.36 + 0.64 = 1, and the denominators are 0.64 and 0.36, so d = arccosh(1 + 2/0.2304) = 2.960588. The call <Code>geoopt.PoincareBall(c=1.0).dist</Code> on the two points as float64 tensors returns the same value.</Prose>
      </Practice>
      <Prose><strong>Ready to move on:</strong> you can tell a point from its chart, a differential from its metric gradient, a valid step from a minimizing one, connection coefficients from curvature, and stationarity from optimality. You can derive a metric from a parameterization, check a constrained update, explain why transport depends on the path, add up curvature over a closed surface and state the geometry behind a distance or an average.</Prose></section>

    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="next"><H2>11. Continue and choose another learning route</H2>
      <Prose>Review <a href={lessonLink('tensor-algebra-einsum-notation', '8-separate-an-object-from-its-coordinates')}>Tensor Algebra</a> for vector and covector components, <a href={lessonLink('multivariate-calculus-gradients', '2-build-one-local-model-for-every-small-move')}>Multivariate Calculus</a> for Jacobians and directional derivatives, and <a href={lessonLink('topology-topological-data-analysis-tda', '3-distinguish-a-cycle-from-a-hole')}>Topology</a> for neighbourhoods and the Euler characteristic, when those are the actual hurdles.</Prose>
      <Prose>For applications, <a href={lessonLink('second-order-methods-l-bfgs-k-fac-shampoo-natural-gradient', '4-measure-how-the-distribution-changes')}>Second-Order Methods</a> develops natural-gradient algorithms, and <a href={lessonLink('t-sne-umap-manifold-learning', '2-a-short-route-can-be-long-on-the-surface', 'classical-ml')}>t-SNE &amp; UMAP</a> studies learned maps of data that may lie near a manifold. These local tools do not establish that every embedding, neural state space or constrained parameter set is a smooth manifold with one correct metric.</Prose>
    </section>
    <Sources alternatives={<Prose>For another route, use Boumal's optimization-first book and course after sections 1–5, Tong's coordinate and tensor notes alongside sections 2 and 6, or MIT 18.950's curves-and-surfaces exercises after section 7. The videos supplement the local derivations; no full-video viewing or timestamp endorsement is implied.</Prose>}>
      <li><a href="https://www.nicolasboumal.net/book/" target="_blank" rel="noreferrer">Nicolas Boumal, <em>An Introduction to Optimization on Smooth Manifolds</em> (Cambridge, 2023)</a>: author-hosted book with exercises and course recordings. Its gradient, retraction, sphere, Stiefel and vector-transport sections support the conventions here.</li>
      <li>P.-A. Absil, R. Mahony and R. Sepulchre, <em>Optimization Algorithms on Matrix Manifolds</em> (Princeton, 2008): the classic treatment of retractions, vector transports and Riemannian Newton methods.</li>
      <li>John M. Lee, <em>Introduction to Riemannian Manifolds</em>, 2nd ed. (Springer, 2018): connections, curvature, the Gauss–Bonnet theorem and Hopf–Rinow with full proofs; and <em>Introduction to Smooth Manifolds</em> for charts, atlases and tangent spaces.</li>
      <li>Manfredo do Carmo, <em>Riemannian Geometry</em> (Birkhäuser, 1992): geodesics, the exponential map, Jacobi fields and the cut locus.</li>
      <li><a href="https://www.damtp.cam.ac.uk/user/tong/gr/grhtml/S2.html" target="_blank" rel="noreferrer">David Tong, Differential Geometry</a> and <a href="https://www.damtp.cam.ac.uk/user/tong/gr/grhtml/S3.html" target="_blank" rel="noreferrer">Riemannian Geometry</a>: physics-oriented written notes on charts, one-forms, connections and curvature; these lessons use only the positive-definite (Riemannian) case.</li>
      <li><a href="https://ocw.mit.edu/courses/18-950-differential-geometry-fall-2008/" target="_blank" rel="noreferrer">MIT 18.950 Differential Geometry</a>: written notes and problem sets on curves and surfaces.</li>
      <li><a href="https://arxiv.org/abs/1705.08039" target="_blank" rel="noreferrer">Nickel &amp; Kiela, Poincaré Embeddings for Learning Hierarchical Representations (NeurIPS 2017)</a>: hierarchy embeddings in the Poincaré ball and their rescaled-gradient update.</li>
      <li><a href="https://arxiv.org/abs/1111.5280" target="_blank" rel="noreferrer">Bonnabel, Stochastic Gradient Descent on Riemannian Manifolds (IEEE TAC 58(9), 2013)</a> and <a href="https://arxiv.org/abs/1810.00760" target="_blank" rel="noreferrer">Bécigneul &amp; Ganea, Riemannian Adaptive Optimization Methods (ICLR 2019)</a>: convergence to critical points, and adaptive methods on products of manifolds.</li>
      <li><a href="https://arxiv.org/abs/2005.02819" target="_blank" rel="noreferrer">Kochurov, Karimov &amp; Kozlukov, Geoopt: Riemannian Optimization in PyTorch (2020)</a>, with <a href="https://pymanopt.org/" target="_blank" rel="noreferrer">Pymanopt</a> and <a href="https://geomstats.github.io/" target="_blank" rel="noreferrer">geomstats</a>: check the installed versions against the dated notes in section 9.</li>
    </Sources>
  </div>,
};
