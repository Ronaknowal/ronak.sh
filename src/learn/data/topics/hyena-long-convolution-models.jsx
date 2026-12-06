import {Prose,H2,H3,CodeBlock} from '../../components/content';
import {Math as InlineMath,MathBlock} from '../../components/content/Math.jsx';
import {LessonIntro} from '../../components/lesson-labs/LessonElements.jsx';
import {HyenaTable} from '../../components/lesson-labs/HyenaDrawingKit.jsx';
import {DelayAddressFigure,EchoFigure,ToeplitzFigure,PaddingFigure,GateRailsFigure,CoefficientFigure,HierarchyFigure,CoordinateFigure,GradientFigure,DnaWindowFigure,DataRolesFigure,LearningCurvesFigure,CounterfactualFigure,OverlapFigure,ModesFigure,ApproximationFigure,MechanismMapFigure,StripedFigure,BenchmarkFigure,FourierBasisFigure,FourierPipelineFigure,GatedBackwardFigure,SequenceBlockFigure,NextTokenFigure,HankelFigure,DistillationFigure,FlashFactorizationFigure,BlockToeplitzFigure,InputGradientChainFigure} from '../../components/lesson-labs/HyenaFlowFigures.jsx';
import {ConvolutionLab,GateLab,BlockedFftLab,StreamingLab,HyenaWorkloadLab} from '../../components/lesson-labs/HyenaFlowLabs.jsx';
import {DnaStudy,LearnedFilterFigure,HyenaProgram} from '../../components/lesson-labs/HyenaStudy.jsx';
export default {title:"Hyena & Long Convolution Models",readTime:"~90 min read + investigations and practice",hasIntegratedGuide:true,content:()=> <div className="neural-lesson neural-lesson-neutral lesson-flow hyena-lesson"><LessonIntro prerequisites="Weighted sums, matrix shapes and learning by reducing a loss. Fourier and signal-processing ideas are introduced here." sections={[["1-three-questions-about-a-long-sequence","1. Three questions about a long sequence"],["2-a-convolution-is-a-ledger-of-delayed-contributions","2. A convolution is a ledger of delayed contributions"],["3-why-an-fft-can-compute-the-same-sum-faster","3. Why an FFT can compute the same sum faster"],["4-gates-make-the-mixing-depend-on-the-input","4. Gates make the mixing depend on the input"],["5-generate-the-filter-from-position","5. Generate the filter from position"],["6-how-the-block-learns","6. How the block learns"],["7-a-real-sequence-task-identify-a-splice-boundary","7. A real sequence task: identify a splice boundary"],["8-deeper-route-long-filters-streaming-and-compact-state","8. Deeper route: long filters, streaming and compact state"],["9-deeper-route-what-the-family-adds","9. Deeper route: what the family adds"],["10-practice-reason-calculate-and-transfer","10. Practice: reason, calculate and transfer"],["11-references-and-another-way-to-learn","11. References and another way to learn"]]}>Follow delayed contributions, input-dependent gates and the state that carries a filter across chunks.</LessonIntro>
<Prose opening="exploration">{""}<strong>{"Explore as you read."}</strong>{" Change a signal, filter or gate and follow its delayed contributions. Compare causal and circular outputs, carry a state across a chunk boundary, and edit real DNA symbols to inspect a fixed classifier. Use the resulting paths, states and scores to distinguish future leakage, lost history and deliberate approximation."}</Prose>

<Prose>{"A short convolution asks what happened nearby. A long convolution lets a distant event still contribute to what happens now. Hyena adds a further choice: the input controls what gets transmitted through that long filter and how the receiver uses it."}</Prose>

<Prose>{"Imagine a sensor that produces a sharp pulse. A filter can make that pulse leave a fading echo. Now imagine a sequence of symbols in which some events are useful and others should be suppressed. A fixed echo pattern cannot make that decision by itself. Gates derived from the symbols supply the missing input dependence. Hyena combines these operations into a sequence mixer that can process a whole sequence with fast convolution algorithms."}</Prose>

<Prose>{"The preceding "}<a href={"/learn/path/full-curriculum/xlstm-extended-lstm?module=deep-learning-fundamentals"}>{"xLSTM lesson"}</a>{" built a memory state and asked how to read it. Here we start from the "}<strong>{"influence of an earlier position on a later position"}</strong>{". This change in viewpoint reveals both the appeal of long convolutions and a subtle problem: a fast whole-sequence computation does not automatically provide cheap one-token-at-a-time generation."}</Prose>

<Prose opening="route">{""}<strong>{"Your first pass:"}</strong>{" follow §§1–7, then try practice 1–6. You should be able to compute a causal convolution, identify circular wraparound, explain a gate-filter-gate block, and interpret the real sequence experiment. §8 develops streaming and recurrence extraction; §9 connects modern variants. Those branches and practice 7–10 provide the deeper route. You need weighted sums, matrix shapes and the idea of training by reducing a loss. We introduce the Fourier and signal-processing vocabulary locally."}</Prose>

<H2>{"1. Three questions about a long sequence"}</H2>

<Prose>{"What does remembering mean here? Compare copying a known offset with finding a matching key."}</Prose>

<DelayAddressFigure/>

<Prose>{"On the line of positions, each input has one fixed destination: three places later. The query B? selects B:2 even if that pair moves. In every drawing, rounded shapes hold values and square boxes perform operations. Cyan marks inputs, amber learned numbers and violet computed values. Grey arrows run forward and dashed orange arrows run backward. Number grids use amber for positive, blue for negative and grey for zero; a white outline marks the cell we are tracing."}</Prose>

<Prose>{"Suppose a model sees "}<code>{"A 7 B 2 … B"}</code>{" and should answer "}<code>{"2"}</code>{". The last symbol must identify which earlier association matters. Contrast that with copying "}<code>{"4 7 2"}</code>{" after exactly three time steps: a fixed delay is sufficient for the latter. Both involve distant information, but only the first requires choosing an address from the content."}</Prose>

<Prose>{"Sequence mixers make different tradeoffs among three questions:"}</Prose>

<HyenaTable caption={"Three questions and how to test each"} headers={[<>{"Question"}</>,<>{"What it means"}</>,<>{"A concrete diagnostic"}</>]} rows={[[<>{"Can information travel far?"}</>,<>{"An old input has a computational path to a new output."}</>,<>{"Place a nonzero input far back and inspect its contribution."}</>],[<>{"Can the input change which information matters?"}</>,<>{"The mixing weights depend on the sequence being processed."}</>,<>{"Change a key or a gate while keeping distance fixed."}</>],[<>{"Can the computation be evaluated efficiently?"}</>,<>{"The algorithm avoids unnecessary work or storage."}</>,<>{"Derive the operations actually performed, then measure a specified implementation."}</>]]} />

<Prose>{"Hyena’s design joins long filters, input-dependent gates and fast convolution. These are properties of its mechanism; whether training learns a useful solution is a separate empirical question. "}<a href={"https://arxiv.org/html/2302.10866v2"}>{"The original paper"}</a>{" used associative recall and other small controlled tasks to guide its design before studying language and vision."}</Prose>

<H2>{"2. A convolution is a ledger of delayed contributions"}</H2>

<Prose>{"The key example separated distance from selection. First build the distance rule."}</Prose>

<Prose>{"How can an old number contribute to a new output? A lag is the number of positions between sender and receiver."}</Prose>

<EchoFigure/>

<Prose>{"A unit pulse at position 0 creates four echoes: 1 now, 0.5 one position later, 0.25 two later and 0.125 three later. The second drawing follows our running input "}<code>{"[1,2,3,4]"}</code>{" into output 2. Its three products, 3, 1 and 0.25, add to 4.25. Positions before the input begins supply zero. These are plain sequence values, not seconds."}</Prose>

<Prose>{"Let "}<InlineMath>{"u_t"}</InlineMath>{" be the input at position "}<InlineMath>{"t"}</InlineMath>{", starting at zero. Let "}<InlineMath>{"h_r"}</InlineMath>{" be the filter coefficient for a "}<strong>{"lag"}</strong>{" of "}<InlineMath>{"r"}</InlineMath>{" positions. The causal output is"}</Prose>

<div className="neural-equation"><MathBlock>{"y_t=\\sum_{j=0}^{t}h_{t-j}u_j\n    =h_0u_t+h_1u_{t-1}+\\cdots+h_tu_0."}</MathBlock></div>

<Prose>{"“Causal” means the output at "}<InlineMath>{"t"}</InlineMath>{" uses no input after "}<InlineMath>{"t"}</InlineMath>{". “Filter” means the collection of coefficients. The name "}<strong>{"impulse response"}</strong>{" describes the same object from a useful experiment: put a single unit pulse at "}<InlineMath>{"u_0=1"}</InlineMath>{", followed by zeros, and the output is "}<InlineMath>{"h_0,h_1,h_2,\\ldots"}</InlineMath>{". The filter is the echo of that pulse."}</Prose>

<Prose>{"Take "}<InlineMath>{"u=[1,2,3,4]"}</InlineMath>{" and "}<InlineMath>{"h=[1,0.5,0.25,0.125]"}</InlineMath>{". At position 2, the current input contributes 3, the previous input contributes "}<InlineMath>{"0.5\\times2=1"}</InlineMath>{", and the oldest input contributes "}<InlineMath>{"0.25\\times1=0.25"}</InlineMath>{". The total is 4.25."}</Prose>

<HyenaTable caption={"The four outputs, worked out"} headers={[<>{"Position "}<InlineMath>{"t"}</InlineMath>{""}</>,<>{"Current-to-oldest contributions"}</>,<>{""}<InlineMath>{"y_t"}</InlineMath>{""}</>]} rows={[[<>{"0"}</>,<>{""}<InlineMath>{"1\\times1"}</InlineMath>{""}</>,<>{"1"}</>],[<>{"1"}</>,<>{""}<InlineMath>{"1\\times2+0.5\\times1"}</InlineMath>{""}</>,<>{"2.5"}</>],[<>{"2"}</>,<>{""}<InlineMath>{"1\\times3+0.5\\times2+0.25\\times1"}</InlineMath>{""}</>,<>{"4.25"}</>],[<>{"3"}</>,<>{""}<InlineMath>{"1\\times4+0.5\\times3+0.25\\times2+0.125\\times1"}</InlineMath>{""}</>,<>{"6.125"}</>]]} />

<Prose>{"Can the same rule be written as a matrix? Read one receiving row across sender columns."}</Prose>

<ToeplitzFigure/>

<Prose>{"Row 0 can see only sender 0. Row 2 has coefficients 0.25, 0.5 and 1, then a future cell it may not read. Equal distances repeat along diagonals: receiver 2 weights sender 0 by 0.25, and receiver 3 weights sender 1 by the same 0.25. The grid makes causality and weight sharing visible."}</Prose>

<Prose>{"The equivalent matrix is"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{bmatrix}1&0&0&0\\\\.5&1&0&0\\\\.25&.5&1&0\\\\.125&.25&.5&1\\end{bmatrix}\n\\begin{bmatrix}1\\\\2\\\\3\\\\4\\end{bmatrix}\n=\\begin{bmatrix}1\\\\2.5\\\\4.25\\\\6.125\\end{bmatrix}."}</MathBlock></div>

<Prose>{"This is a "}<strong>{"lower-triangular Toeplitz matrix"}</strong>{": “lower triangular” encodes causality; “Toeplitz” says each diagonal uses the same lag coefficient. Every pair of positions at distance 2 receives "}<InlineMath>{"h_2"}</InlineMath>{". A length-"}<InlineMath>{"K"}</InlineMath>{" finite impulse response, or FIR, filter additionally sets "}<InlineMath>{"h_r=0"}</InlineMath>{" for "}<InlineMath>{"r\\ge K"}</InlineMath>{"."}</Prose>

<Prose>{"How does this relate to "}<a href={"/learn/path/full-curriculum/convolution-pooling-receptive-fields?module=deep-learning-fundamentals"}>{"Convolution & Pooling"}</a>{"? Neural libraries commonly store a cross-correlation kernel: tap 0 multiplies the oldest item in a causal three-item window, and tap 2 the current item. Our lag array stores current first, so "}<InlineMath>{"h=[h_0,h_1,h_2]"}</InlineMath>{" corresponds to library weight "}<code>{"[h2,h1,h0]"}</code>{". Left-pad by 2 and use no right-hand samples. For "}<code>{"[1,2,3]"}</code>{" with lag coefficients "}<code>{"[1,.5,.25]"}</code>{", output 2 is "}<InlineMath>{".25(1)+.5(2)+1(3)=4.25"}</InlineMath>{" in either representation. A flipped kernel or centered crop changes the operation; naming it convolution does not fix orientation."}</Prose>

<Prose>{"For a length-"}<InlineMath>{"L"}</InlineMath>{" filter applied to "}<InlineMath>{"L"}</InlineMath>{" inputs, direct causal evaluation has "}<InlineMath>{"L(L+1)/2"}</InlineMath>{" coefficient-input products per channel. With many channels and long sequences, that work matters. Yet the matrix contains extensive repetition. The FFT exploits this structure."}</Prose>

<H2>{"3. Why an FFT can compute the same sum faster"}</H2>

<Prose>{"The matrix repeated one distance rule many times. Can a change of coordinates avoid repeating all those products? Begin with four samples; frequency labels describe patterns across them, not four token addresses."}</Prose>

<FourierBasisFigure/>

<Prose>{"DC gives a constant offset. Cosine and sine together describe amplitude and phase of one cycle; Nyquist alternates every sample. These four real patterns reconstruct "}<code>{"[1,2,3,4]"}</code>{" as "}<code>{"2.5 DC − cosine − sine − .5 Nyquist"}</code>{". At the first position, "}<code>{"2.5−1−.5=1"}</code>{"; at the second, "}<code>{"2.5−1+.5=2"}</code>{". Complex Fourier coordinates package that same information as "}<code>{"[10,−2+2i,−2,−2−2i]"}</code>{", where "}<InlineMath>{"i^2=-1"}</InlineMath>{". The conjugate entries represent one sine/cosine pair, not two independent real waves."}</Prose>

<Prose>{"The discrete Fourier transform represents a finite signal using oscillating basis patterns. Think of changing coordinates: we can describe a sound by its samples over time or by the amplitudes and phases of its frequencies. We have not yet removed information."}</Prose>

<Prose>{"What happens to the filter in these coordinates? Follow both arrays into matching frequency bins and then back to samples."}</Prose>

<FourierPipelineFigure/>

<Prose>{"Let P be the number of padded sample slots and m the frequency-bin index. For bins "}<InlineMath>{"a+ib"}</InlineMath>{" and "}<InlineMath>{"c+id"}</InlineMath>{", the product is "}<InlineMath>{"(ac-bd)+i(ad+bc)"}</InlineMath>{". Multiplying only real parts is wrong. Under backward normalization, the forward DFT is "}<InlineMath>{"U_m=\\sum_{t=0}^{P-1}u_t e^{-2\\pi i mt/P}"}</InlineMath>{" and the inverse divides by P. Substitute both forward sums into the inverse: the frequency sum vanishes unless "}<InlineMath>{"j+r=t"}</InlineMath>{" modulo P, when it equals P. This leaves exactly modulo-indexed convolution. The theorem is algebra; FFT is the algorithm that reuses smaller transforms to compute those coordinates."}</Prose>

<Prose>{"For two arrays padded to length "}<InlineMath>{"P"}</InlineMath>{", the Fourier convolution theorem gives"}</Prose>

<div className="neural-equation"><MathBlock>{"\\operatorname{IFFT}\\left(\\operatorname{FFT}(u)\\odot\\operatorname{FFT}(h)\\right)."}</MathBlock></div>

<Prose>{"Here "}<InlineMath>{"\\odot"}</InlineMath>{" is elementwise multiplication. The forward transforms separate the oscillating components; multiplication applies the filter to those components; the inverse transform reconstructs samples. The FFT is an efficient algorithm for that coordinate change, with work proportional to "}<InlineMath>{"P\\log P"}</InlineMath>{"."}</Prose>

<Prose>{"Why would an exact coordinate change read the future? A finite Fourier transform joins the ends of its index range."}</Prose>

<PaddingFigure/>

<Prose>{"The padded drawing has seven separate positions. The circle has only four: tail 4 is added to slot 0, tail 5 to slot 1 and tail 6 to slot 2. Cropping after that addition cannot undo the mix. Padding first gives the tail somewhere else to go."}</Prose>

<Prose>{"There is a catch. A length-"}<InlineMath>{"P"}</InlineMath>{" transform treats indices modulo "}<InlineMath>{"P"}</InlineMath>{": values that run past the right edge wrap to the left. It naturally computes "}<strong>{"circular convolution"}</strong>{". To recover ordinary linear convolution of lengths "}<InlineMath>{"L"}</InlineMath>{" and "}<InlineMath>{"K"}</InlineMath>{", choose "}<InlineMath>{"P\\ge L+K-1"}</InlineMath>{", pad both arrays with zeros, and keep the desired outputs. For causal sequence mixing, keep the first "}<InlineMath>{"L"}</InlineMath>{"."}</Prose>

<Prose>{"The wrong "}<InlineMath>{"P=4"}</InlineMath>{" computation for our example produces "}<code>{"[4, 3.875, 4.75, 6.125]"}</code>{". Its first output is"}</Prose>

<div className="neural-equation"><MathBlock>{"1\\times1+0.5\\times4+0.25\\times3+0.125\\times2=4."}</MathBlock></div>

<Prose>{"That first output already contains the future input 4. Changing only the final input from 4 to 8 changes the wrong first output from 4 to 6. In the correctly padded computation the first three outputs remain "}<code>{"[1,2.5,4.25]"}</code>{"."}</Prose>

<H3>{"A complete numerical program"}</H3>

<Prose>{"Install NumPy in your own environment with "}<code>{"python -m pip install numpy"}</code>{", save this as "}<code>{"causal_fft.py"}</code>{", and run "}<code>{"python causal_fft.py"}</code>{". Both inputs and expected outputs are included."}</Prose>

<CodeBlock language={"python"} filename="causal_fft.py">{"import numpy as np\n\ndef causal_fft(values, kernel):\n    length = len(values)\n    full_length = length + len(kernel) - 1\n    fft_length = 1 << (full_length - 1).bit_length()\n    product = np.fft.rfft(values, fft_length) * np.fft.rfft(kernel, fft_length)\n    return np.fft.irfft(product, fft_length)[:length]\n\nvalues = np.array([1., 2., 3., 4.])\nkernel = np.array([1., .5, .25, .125])\ndirect = np.convolve(values, kernel)[:len(values)]\nfast = causal_fft(values, kernel)\nprint(np.round(direct, 6))\nprint(np.round(fast, 6))\nprint(np.allclose(direct, fast, atol=1e-12))"}</CodeBlock>

<Prose>{"The arrays both display "}<code>{"[1. 2.5 4.25 6.125]"}</code>{", followed by "}<code>{"True"}</code>{". The underlying floating-point arrays need not be bit-for-bit identical. In one run the first FFT output is "}<code>{"0.9999999999999996"}</code>{". That numerical roundoff is distinct from the large semantic wraparound error above. Always pass the intended inverse-transform length, especially for odd sizes; make normalization conventions agree. The "}<a href={"https://docs.pytorch.org/docs/main/generated/torch.fft.rfft.html"}>{"PyTorch FFT documentation"}</a>{" explains normalization and device/dtype restrictions."}</Prose>

<HyenaProgram filename="convolution_mechanisms.py" title="Convolution, gates and states"/>

<Prose>{"What does one output add up? This lab starts with the input "}<code>{"[2,-1,3,0,1]"}</code>{" and the filter "}<code>{"[.5,1,-.25]"}</code>{". Move the output position, or type your own numbers separated by commas."}</Prose>

<ConvolutionLab/>

<Prose>{"What does missing padding do to the same kind of input? Change the last number and watch the first output of each curve."}</Prose>

<ConvolutionLab view="padding"/>

<H2>{"4. Gates make the mixing depend on the input"}</H2>

<Prose>{"A distance-only filter treats equally distant senders alike. How can a sender close its own route? Multiply its value before filtering, then let a receiver multiply what arrives."}</Prose>

<GateRailsFigure/>

<Prose>{"Follow the boxes downward. The first × multiplies each value by its own sending gate: a gate of zero sends nothing and a negative gate reverses the sign. The filter then adds delayed contributions, and the second × applies the receiving gate. In the equations below, "}<InlineMath>{"\\odot"}</InlineMath>{" is this position-by-position multiplication. The drawing shows one channel, not yet the full network."}</Prose>

<Prose>{"A useful basic Hyena block has three projected streams: "}<InlineMath>{"q"}</InlineMath>{", "}<InlineMath>{"k"}</InlineMath>{" and "}<InlineMath>{"v"}</InlineMath>{", each shaped "}<InlineMath>{"L\\times D"}</InlineMath>{". Here "}<InlineMath>{"D"}</InlineMath>{" is the channel width. These letters resemble attention’s query, key and value names, but the computation below contains no softmax and no pairwise query-key dot product."}</Prose>

<Prose>{"For one channel,"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{aligned}z_j&=k_jv_j\\\\ r_t&=\\sum_{j\\le t}h_{t-j}z_j\\\\ y_t&=q_tr_t\\end{aligned}"}</MathBlock></div>

<Prose>{"The sending gate "}<InlineMath>{"k_j"}</InlineMath>{" changes what enters the filter. The receiving gate "}<InlineMath>{"q_t"}</InlineMath>{" changes how the result is used. Gates can amplify or reverse sign; they are not automatically probabilities in "}<InlineMath>{"[0,1]"}</InlineMath>{". A neural implementation derives them from the input using learned projections and small causal depthwise convolutions. “Depthwise” means each channel has its own short filter rather than mixing channels at that operation. Dense projections before and after it handle channel mixing."}</Prose>

<Prose>{"Use the earlier "}<InlineMath>{"v=[1,2,3,4]"}</InlineMath>{", filter "}<InlineMath>{"h"}</InlineMath>{", sending gates "}<InlineMath>{"k=[1,0,-1,2]"}</InlineMath>{", and receiving gates "}<InlineMath>{"q=[1,2,-1,0.5]"}</InlineMath>{". Then"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{aligned}kv&=[1,0,-3,8]\\\\ h*(kv)&=[1,.5,-2.75,6.625]\\\\ y&=[1,1,2.75,3.3125]\\end{aligned}"}</MathBlock></div>

<Prose>{"At the last position the contributions before the receiving gate are "}<InlineMath>{"0.125+0-1.5+8=6.625"}</InlineMath>{". The final factor 0.5 gives 3.3125. The zero gate suppresses the second value along this path; the negative gate reverses the third."}</Prose>

<Prose>{"Which input contributes to a particular receiver? Hold the current gates fixed and trace a matrix cell."}</Prose>

<CoefficientFigure/>

<Prose>{"For receiver 3 and sender 2 the coefficient is "}<InlineMath>{"0.5\\times0.5\\times(-1)=-0.25"}</InlineMath>{". Multiply it by the value 3 to get −0.75. Editing a receiving gate scales a row; editing a sending gate scales a column. Entries can be negative and need not sum to 1."}</Prose>

<Prose>{"We can expose every pairwise coefficient without using a dense matrix to run the block:"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{aligned}H(q,k)&=\\operatorname{diag}(q)\\,T_h\\,\\operatorname{diag}(k)\\\\ H_{tj}&=q_t h_{t-j}k_j\\quad(j\\le t)\\end{aligned}"}</MathBlock></div>

<Prose>{"For fixed "}<InlineMath>{"q,k,h"}</InlineMath>{", this is linear in "}<InlineMath>{"v"}</InlineMath>{". A complete block is nonlinear in its original input because the same input also changes its gates. Consequently the displayed matrix is neither the full input-output Jacobian nor a guaranteed causal explanation of the network’s final prediction. It describes a specific internal path with gates held fixed."}</Prose>

<Prose>{"What happens to the output when one gate closes or turns negative? Type new gates and read each row across."}</Prose>

<GateLab/>

<Prose>{"Which sender matters most to one receiver? Type gates in the two boxes, then choose a cell of the matrix below them."}</Prose>

<GateLab view="matrix"/>

<H3>{"Why “hierarchy” matters"}</H3>

<Prose>{"What changes when another filter precedes the sending gate? An input can reach that gate through several intermediate positions."}</Prose>

<HierarchyFigure/>

<Prose>{"Each row is a route "}<InlineMath>{"j\\to m\\to t"}</InlineMath>{". Multiply the first filter φ, the gate k at the middle position, the second filter h and the receiving gate q along the row, then add the rows. A sender later than the receiver has no route."}</Prose>

<Prose>{"The general construction alternates filters and gates:"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{aligned}z^{(0)}&=v\\\\ z^{(n)}&=x^{(n)}\\odot(h^{(n)}*z^{(n-1)}),\\quad n=1,\\ldots,N\\end{aligned}"}</MathBlock></div>

<Prose>{"The associated product is "}<InlineMath>{"D_{x^{(N)}}T_{h^{(N)}}\\cdots D_{x^{(1)}}T_{h^{(1)}}"}</InlineMath>{". Each additional stage introduces intermediate positions through which information can pass. With two stages,"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{aligned}y_t&=q_t\\sum_{m\\le t}h_{t-m}k_m\\sum_{j\\le m}\\varphi_{m-j}v_j\\\\ H_{tj}&=q_t\\sum_{m=j}^{t}h_{t-m}k_m\\varphi_{m-j}\\end{aligned}"}</MathBlock></div>

<Prose>{"The sum over "}<InlineMath>{"m"}</InlineMath>{" is the new feature: an input can reach the receiver through several intervening gates. Every path still goes forward in sequence order, proving causality if the gate-generating operations are also causal."}</Prose>

<Prose>{"Terminology differs across descriptions. The original paper’s formal "}<InlineMath>{"N"}</InlineMath>{"-stage hierarchy counts alternating filter/gate stages. HyenaDNA’s common "}<code>{"order=2"}</code>{" implementation has three projected streams, two gates and one long convolution after their short preprocessing. In this lesson the practical model is explicitly a "}<strong>{"one-long-filter Hyena-style block"}</strong>{", stacked twice. Inspect the actual equation or code rather than infer the computation from “order two.” "}<a href={"https://arxiv.org/html/2306.15794v2"}>{"HyenaDNA’s method"}</a>{" and "}<a href={"https://github.com/HazyResearch/hyena-dna/blob/main/standalone_hyenadna.py"}>{"the authors’ standalone code"}</a>{" show this convention."}</Prose>

<Prose>{"How does the first filter change the routes and the output? Set φ to "}<code>{"[1,0,0,0]"}</code>{" to switch it off."}</Prose>

<GateLab view="hierarchy"/>

<H2>{"5. Generate the filter from position"}</H2>

<Prose>{"Gates decide what to transmit. Their filter still needs a coefficient for every lag."}</Prose>

<Prose>{"Could one small network describe many lag coefficients? Give each lag a coordinate and reuse the same weights. One learned decay number for each channel, called a, becomes a positive rate for its envelope."}</Prose>

<LearnedFilterFigure/>

<Prose>{"Read the fixed ruler first. Nine features describe a lag, and learned weights map them through 32 sine units to 16 raw channel values. A positive envelope multiplies each raw value. Its rate is "}<InlineMath>{"\\operatorname{softplus}(a)=\\log(1+e^a)"}</InlineMath>{", which is positive for any learned a. The code computes this without overflowing for large a. The curves come from a trained model, and the two sliders choose which of its filters you see. The model has two blocks, which section 7 describes."}</Prose>

<Prose>{"An explicit length-"}<InlineMath>{"L"}</InlineMath>{", "}<InlineMath>{"D"}</InlineMath>{"-channel filter stores "}<InlineMath>{"LD"}</InlineMath>{" learned coefficients. An "}<strong>{"implicit filter"}</strong>{" instead learns a function whose input is lag and whose output is a vector of channel coefficients:"}</Prose>

<div className="neural-equation"><MathBlock>{"h_r=\\gamma_\\theta(\\operatorname{pos}(r))\\odot w(r)."}</MathBlock></div>

<Prose>{"The small neural network "}<InlineMath>{"\\gamma_\\theta"}</InlineMath>{" shares parameters across positions. The window "}<InlineMath>{"w(r)"}</InlineMath>{", often an exponential envelope, biases the filter’s range. A position representation may include the lag itself and sine/cosine features at several frequencies. A sine activation in the filter network makes oscillating and sharply varying filters easier to represent than an overly smooth initialization would suggest."}</Prose>

<Prose>{"Our experiment fixes a reference length "}<InlineMath>{"L_{\\rm ref}=60"}</InlineMath>{", sets "}<InlineMath>{"s_r=r/59"}</InlineMath>{", and uses"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{aligned}\\operatorname{pos}(r)&=[\\,s_r;\\ \\sin(2\\pi f s_r);\\ \\cos(2\\pi f s_r)\\,],\\quad f=1,2,4,8\\\\ h_r&=W_2\\sin(W_1\\operatorname{pos}(r)+b_1)+b_2\\end{aligned}"}</MathBlock></div>

<Prose>{"followed by multiplication by "}<InlineMath>{"\\exp[-s_r\\operatorname{softplus}(a)]"}</InlineMath>{", one decay rate per channel. The position vector has nine features. The network uses 32 hidden units and 16 outputs. Its learned count is "}<InlineMath>{"9\\times32+32+32\\times16+16+16=864"}</InlineMath>{", including the 16 decay parameters. Producing all 60 coefficient vectors still requires evaluating 60 positions and storing their outputs; fewer learned parameters do not make that work disappear."}</Prose>

<H3>{"A less obvious causality bug: moving the coordinate system"}</H3>

<Prose>{"What breaks if that ruler stretches when an input grows? Compare the same old lag positions before changing the formula."}</Prose>

<CoordinateFigure/>

<Prose>{"The fixed curve always uses r/7. The rescaled curve uses r/3 for four positions, changing old coefficients. A growing prefix should reveal more coefficients on the same ruler, not rewrite earlier coordinates."}</Prose>

<Prose>{"If a four-token prefix uses coordinates "}<InlineMath>{"r/3"}</InlineMath>{", then the same prefix inside an eight-token sequence uses "}<InlineMath>{"r/7"}</InlineMath>{", its filter changes when later tokens arrive. Correct FFT padding cannot repair that problem. A causal model must use the same lag interpretation for the same prefix."}</Prose>

<Prose>{"For the illustrative function "}<InlineMath>{"h_r=e^{-s_r}\\cos(2\\pi s_r)"}</InlineMath>{", using reference length 8 gives initial coefficients "}<code>{"[1,0.54049,-0.16722,-0.58693]"}</code>{". Recomputing them with active length 4 gives "}<code>{"[1,-0.35827,-0.25671,0.36788]"}</code>{". The first four coefficients differ by as much as 0.95481. Our implementation stores a fixed position grid and slices it for shorter inputs."}</Prose>

<Prose>{"A filter function may be mathematically evaluable at longer lags, but those values were not necessarily trained. Extending a position buffer, changing frequency scales and continuing training are separate choices. Some official configurations also learn positional embeddings, adding length-dependent parameters. Read the chosen configuration before claiming that all parameters are independent of maximum length."}</Prose>

<Prose>{"The exponential window is an inductive bias, not a proof that every fitted coefficient decreases monotonically. The network can oscillate or grow inside the envelope; some implementations add a nonzero envelope floor. A finite filter without decay is perfectly well-defined. The practical question is which initialization and parameterization let the model learn useful filters stably."}</Prose>

<H2>{"6. How the block learns"}</H2>

<Prose>{"The fixed ruler made forward computation well-defined. A loss can now teach its parameters how to change."}</Prose>

<Prose>{"How do coefficients learn? Switch briefly to two inputs so every gradient is visible by hand."}</Prose>

<GradientFigure/>

<Prose>{"The current input 2 is weighted by 0.5 and the previous input 1 by 0.25. Their sum, 1.25, is below the target 2. The same error travels backward, multiplied by each coefficient’s own input. Dashed orange paths are gradients, not more forward inputs. After this we return to the four-position gates."}</Prose>

<Prose>{"Start with one trainable filter and a transparent loss. For inputs "}<code>{"[1,2]"}</code>{", filter "}<code>{"[0.5,0.25]"}</code>{", and desired final output 2, the prediction is "}<InlineMath>{"2h_0+h_1=1.25"}</InlineMath>{". Use half squared error:"}</Prose>

<div className="neural-equation"><MathBlock>{"\\mathcal L=\\tfrac12(2h_0+h_1-2)^2=0.28125."}</MathBlock></div>

<Prose>{"The prediction error is "}<InlineMath>{"-0.75"}</InlineMath>{". Each coefficient’s gradient is this error multiplied by the input it weights: "}<InlineMath>{"\\nabla_h\\mathcal L=[-1.5,-0.75]"}</InlineMath>{". One gradient step with learning rate 0.1 gives "}<code>{"[0.65,0.325]"}</code>{", prediction 1.625 and loss 0.0703125. A coefficient grows because doing so moves this prediction toward its target."}</Prose>

<Prose>{"In a neural Hyena block, backpropagation follows the same chain through receiving gates, convolution, sending gates and the filter-generating network. FFT convolution is differentiable. A direct implementation and a correctly normalized FFT implementation must agree on the operation’s derivatives within numerical tolerance. The programs below check both outputs and gradients against a direct sum written another way."}</Prose>

<H3>{"Follow every branch, not only the filter"}</H3>

<Prose>{"The two-coefficient update explained one path. In the gate example of section 4, a loss reaches q, k, v and h separately. The labels dq, dk, dv and dh name derivatives with respect to receiver, sender, value and filter."}</Prose>

<GatedBackwardFigure/>

<Prose>{"Follow the orange arrows upward in the backward drawing. The receiver multiply has two inputs, so its derivative must return to both. The filter sum returns one derivative for every transmitted value and one for every shared lag coefficient. The sender multiply then separates that transmitted derivative into value and sender-gate branches. Keeping just the value-mixing matrix discards two routes through the learned gates."}</Prose>

<Prose>{"Let upstream derivative be "}<InlineMath>{"d_t=\\partial\\mathcal L/\\partial y_t"}</InlineMath>{", and define "}<InlineMath>{"g_t=d_tq_t"}</InlineMath>{". The receiver derivative is "}<InlineMath>{"d_t r_t"}</InlineMath>{". The transmitted derivative is "}<InlineMath>{"\\partial\\mathcal L/\\partial z_j=\\sum_{t\\ge j}g_t h_{t-j}"}</InlineMath>{"; the filter derivative is "}<InlineMath>{"\\partial\\mathcal L/\\partial h_r=\\sum_{t\\ge r}g_t z_{t-r}"}</InlineMath>{". These correlations can be computed using reversed arrays and correctly aligned FFT convolution slices. Then "}<InlineMath>{"\\partial\\mathcal L/\\partial k_j=(\\partial\\mathcal L/\\partial z_j)v_j"}</InlineMath>{" and "}<InlineMath>{"\\partial\\mathcal L/\\partial v_j=(\\partial\\mathcal L/\\partial z_j)k_j"}</InlineMath>{". A local skip adds "}<InlineMath>{"b_{\\rm skip}g"}</InlineMath>{" to the transmitted derivative and contributes "}<InlineMath>{"\\sum_t g_tz_t"}</InlineMath>{" to its own derivative. Shared parameters sum contributions across examples as well as positions."}</Prose>

<Prose>{"Return to "}<code>{"v=[1,2,3,4]"}</code>{", "}<code>{"k=[1,0,-1,2]"}</code>{", "}<code>{"q=[1,2,-1,.5]"}</code>{", "}<code>{"h=[1,.5,.25,.125]"}</code>{". Desired outputs "}<code>{"[0,0,0,2]"}</code>{" give a half-squared loss of 5.6426. The derivatives are dq = "}<code>{"[1,.5,-7.5625,8.6953125]"}</code>{", dk = "}<code>{"[1.39453125,1.578125,-7.265625,2.625]"}</code>{", dv = "}<code>{"[1.39453125,0,2.421875,1.3125]"}</code>{", dh = "}<code>{"[14.5,.03125,-2.75,.65625]"}</code>{". Sender 1 is closed: its value derivative is 0, yet its gate derivative is 1.578125. Changing its gate could open a useful path, so it still needs a gradient."}</Prose>

<HyenaProgram filename="gated_convolution_gradients.py" title="Gradients of every branch"/>

<Prose>{"The program stores its streams as "}<code>{"(N,L,D)"}</code>{": examples, positions, channels. The filter is "}<code>{"(K,D)"}</code>{" and the local skip is "}<code>{"(D,)"}</code>{". It never forms a pairwise L × L grid. The forward pass copies its arrays, so later edits cannot change the backward pass. Reversing the filter lines up the gradient of the sent values at position K − 1; reversing the sent values lines up the filter gradient at position L − 1. If K is larger than L, taps that never reached an input get a gradient of zero, and the filter keeps its full shape. A PyTorch version uses the same transform length and crop, and automatic differentiation computes every branch. Direct sums and small numerical nudges check the results for signed gates, different lengths, an all-zero filter and a closed sender. The program runs in float64 on a CPU and is meant as a clear reference. A program that uses other number types or a GPU needs its own checks."}</Prose>

<Prose>{"Where do those three stream derivatives meet? Trace one shared input through three small projections."}</Prose>

<InputGradientChainFigure/>

<Prose>{"The amber grids are separate learned weights. Each forward projection creates a different stream; each orange path returns a derivative through its own weights. A conditional value-only map keeps only the v branch, while learned gates require all three."}</Prose>

<Prose>{"If the streams share input X, "}<InlineMath>{"q=XW_q^T"}</InlineMath>{", "}<InlineMath>{"k=XW_k^T"}</InlineMath>{", "}<InlineMath>{"v=XW_v^T"}</InlineMath>{" imply "}<InlineMath>{"dX=dqW_q+dkW_k+dvW_v"}</InlineMath>{", before adding normalization, short-filter and residual derivatives. The runnable program checks this three-branch chain too. Reuse the graph accumulation already taught in "}<a href={"/learn/path/full-curriculum/backpropagation-automatic-differentiation?module=deep-learning-fundamentals"}>{"Backpropagation & Automatic Differentiation"}</a>{" and channelwise short-filter derivatives in "}<a href={"/learn/path/full-curriculum/depthwise-separable-dilated-convolutions?module=deep-learning-fundamentals"}>{"Depthwise Separable & Dilated Convolutions"}</a>{"; the conditional matrix is not a substitute for that full graph."}</Prose>

<H2>{"7. A real sequence task: identify a splice boundary"}</H2>

<Prose>{"What could we train the operator to decide? Switch from constructed numbers to an observed DNA window; first learn what the label means."}</Prose>

<DnaWindowFigure/>

<Prose>{"EI marks entering an intron; IE marks leaving one. RNA processing removes the RNA intron and joins exons; it does not delete DNA. The observed window has its boundary between array indices 29 and 30. Output N means neither boundary, distinct from the input ambiguity N explained next."}</Prose>

<Prose>{"A gene can be transcribed into an RNA molecule containing regions called introns and exons. RNA splicing removes introns and joins exons; alternative splicing can produce different mature RNAs from one gene. The DNA itself is not cut up by this RNA-processing operation, and introns need not be biologically useless. The "}<a href={"https://www.genome.gov/about-genomics/educational-resources/fact-sheets/ribonucleic-acid-fact-sheet"}>{"NHGRI RNA explanation"}</a>{" gives the biological background."}</Prose>

<Prose>{"The historical "}<a href={"https://archive.ics.uci.edu/dataset/69/molecular%2Bbiology%2Bsplice%2Bjunction%2Bgene%2Bsequences"}>{"UCI Splice-Junction dataset"}</a>{" asks whether the central boundary in a 60-character DNA window is "}<code>{"EI"}</code>{" (exon to intron), "}<code>{"IE"}</code>{" (intron to exon), or "}<code>{"N"}</code>{" (neither). We use those explicit boundary directions. Some original metadata reverses the donor/acceptor names; we do not use the conflicting names to define the labels. The central boundary sits between array indices 29 and 30. Display positions as −30…−1 and +1…+30, with no fictitious middle base at zero."}</Prose>

<Prose>{"The input alphabet is "}<code>{"A,C,G,T,D,N,R,S"}</code>{". The last four symbols describe uncertainty among bases: "}<code>{"D"}</code>{" means A/G/T, "}<code>{"N"}</code>{" any of the four, "}<code>{"R"}</code>{" A/G, "}<code>{"S"}</code>{" C/G. They are not four extra chemical bases. We keep them as separate input symbols rather than invent a measured probability for the alternatives. A sequence symbol "}<code>{"N"}</code>{" is also distinct from the output class "}<code>{"N"}</code>{"."}</Prose>

<H3>{"Separate the data roles before fitting"}</H3>

<Prose>{"Before fitting, which records may influence the same evaluation? Duplicates and source prefixes can connect examples."}</Prose>

<DataRolesFigure/>

<Prose>{"A and B are two sources. Both contain the sequence CCT…, which joins them. Splitting row by row could put related records in different roles, so the whole connected group must move together. The two rows with conflicting labels are removed before the roles are assigned."}</Prose>

<Prose>{"The source contains 3,190 rows and 3,005 distinct sequence strings. Two identical-input rows, source IDs 1022 and 1969, have conflicting labels; we exclude both from this exercise and disclose the decision. We keep the first occurrence of every other sequence, leaving 3,004 examples. Before splitting, we join source-record prefixes connected by an identical sequence, then keep every resulting group within one data role. This also keeps different windows from each observed source-record prefix together."}</Prose>

<HyenaTable caption={"What each set of rows is for"} headers={[<>{"Role"}</>,<>{"Rows"}</>,<>{"Connected groups"}</>,<>{"Use"}</>]} rows={[[<>{"Fit"}</>,<>{"2,128"}</>,<>{"1,008"}</>,<>{"Update parameters."}</>],[<>{"Validation"}</>,<>{"460"}</>,<>{"216"}</>,<>{"Choose an epoch for each model."}</>],[<>{"Assessment"}</>,<>{"416"}</>,<>{"216"}</>,<>{"Report the selected models once."}</>]]} />

<Prose>{"Exact source IDs, group assignments and class counts accompany the downloadable data. Distinct record names can still describe homologous biological sequences. This grouping addresses the relationships visible in the file; it does not establish independence across species, gene families or new patients. The assessment is a modest historical-data exercise, not a biological validation study or evidence of million-token performance."}</Prose>

<H3>{"Train a model you can inspect"}</H3>

<Prose>{"Where do gates and filters sit in an actual model? Follow its tensor widths and residual paths from token lookup to final class."}</Prose>

<SequenceBlockFigure/>

<Prose>{"Each symbol selects one row of an 8 × 16 learned table, so sixty symbols become sixty lists of 16 features. For N examples the stream has shape "}<code>{"(N,60,16)"}</code>{". One comment in the program writes this shape as B,L,D, with B for the examples; in section 8, B means the size of an FFT block instead. LayerNorm prepares each position, and a 16 → 48 projection creates q, k and v, each 16 wide. Three-tap causal filters then process each channel on its own. Multiply k and v, apply the long filter and a learned current-position skip, add those two results, and multiply by q. A 16 → 16 projection feeds the first residual sum. The second half applies LayerNorm, expands 16 → 32, applies the exact form of GELU, contracts 32 → 16 and adds another residual. Repeat the block, then turn the features at position 59 into three class scores."}</Prose>

<Prose>{"The branch expression is "}<InlineMath>{"q\\odot\\{h*(k\\odot v)+b_{\\rm skip}\\odot(k\\odot v)\\}"}</InlineMath>{". The skip is immediate, not future access; only final softmax creates probabilities. The positional linear baseline instead uses 60 × 8 one-hot features directly. Reuse the earlier "}<a href={"/learn/path/full-curriculum/batch-layer-group-rms-normalization?module=deep-learning-fundamentals"}>{"Normalization"}</a>{" and "}<a href={"/learn/path/full-curriculum/residual-connections-skip-connections?module=deep-learning-fundamentals"}>{"Residual Connections"}</a>{" computations for the already taught layer updates; this program implements their composition with the new mixer."}</Prose>

<Prose>{"Download "}<a href={"/learn-code/hyena-long-convolution-models/splice_models.py"}>{"the complete training program"}</a>{", "}<a href={"/learn-code/hyena-long-convolution-models/splice.data"}>{"the data"}</a>{" and "}<a href={"/learn-code/hyena-long-convolution-models/splice.names"}>{"its original metadata"}</a>{" into one directory. The program needs Python, NumPy, PyTorch and scikit-learn. In a fresh environment run:"}</Prose>

<CodeBlock language={"bash"} title="Commands" filename="train-splice-models.sh">{"python -m pip install numpy torch scikit-learn\npython splice_models.py"}</CodeBlock>

<Prose>{"The run shown here used Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0+cpu and scikit-learn 1.9.1, with two CPU threads. It trains four models: a positional one-hot linear classifier with seed 29, gated sequence models with seeds 29 and 71, and an ungated sequence model with seed 29. All use Adam at learning rate 0.003, batches of 128, 80 epochs and gradient norm clipping at 1. The program keeps the epoch with the smallest validation cross-entropy, or the earliest of an exact tie. The assessment data does not choose the epoch."}</Prose>

<Prose>{"The positional linear classifier is a meaningful baseline: the target boundary is always at the same location, so a coefficient for “G at index 30” can be informative. The ungated model keeps its nonlinear feed-forward blocks but sets the two mixing gates to one; it is "}<strong>{"not a purely linear network"}</strong>{". Its projections still include the unused gate branches, so its nominal parameter count should not be read as equal effective capacity."}</Prose>

<Prose>{"The training program contains data grouping, encoding, the filter network, FFT convolution, residual blocks, loss, optimizer, epoch selection, confusion matrices and saved weights. This is the core mixing function used there:"}</Prose>

<HyenaProgram filename="splice_models.py" title="Train the four models"/>

<HyenaProgram filename="inspect_saved_models.py" title="Reload the trained models and check them"/>

<CodeBlock language={"python"} title="The mixing function" filename="causal_convolution.py">{"def causal_convolution(values, kernel):\n    # values: batch, length, channels; kernel: length, channels\n    length = values.shape[1]\n    size = 1 << (2 * length - 2).bit_length()\n    spectrum = torch.fft.rfft(values, n=size, dim=1)\n    filter_spectrum = torch.fft.rfft(kernel, n=size, dim=0)\n    return torch.fft.irfft(\n        spectrum * filter_spectrum[None], n=size, dim=1\n    )[:, :length]"}</CodeBlock>

<Prose>{"Padding is along the sequence axis, not the channel axis. The filter broadcasts across the batch. The full source imports "}<code>{"torch"}</code>{"; this excerpt belongs to that runnable program. It produces "}<code>{"splice-results.json"}</code>{" and "}<code>{"splice-fits.npz"}</code>{", containing role IDs, validation histories, selected weights and logits. You can reproduce the experiment without downloading a large pretrained model."}</Prose>

<H3>{"Read the actual outcome"}</H3>

<Prose>{"Did this operator help on this task? Read the measured validation curves before comparing selected outcomes."}</Prose>

<LearningCurvesFigure/>

<Prose>{"All eighty validation losses appear for each model. The marked lowest point selects its epoch; the assessment set never does. A larger model can do worse on a small task with a fixed location, so keep the positional baseline."}</Prose>

<HyenaTable caption={"Errors at the chosen epoch"} headers={[<>{"Model"}</>,<>{"Selected epoch"}</>,<>{"Validation errors / 460"}</>,<>{"Assessment errors / 416"}</>]} rows={[[<>{"Positional linear, seed 29"}</>,<>{"42"}</>,<>{"32"}</>,<>{"30"}</>],[<>{"Gated Hyena-style, seed 29"}</>,<>{"11"}</>,<>{"45"}</>,<>{"40"}</>],[<>{"Ungated sequence model, seed 29"}</>,<>{"25"}</>,<>{"82"}</>,<>{"86"}</>],[<>{"Gated Hyena-style, seed 71"}</>,<>{"11"}</>,<>{"50"}</>,<>{"57"}</>]]} />

<Prose>{"The positional baseline makes fewer errors than either small gated fit. That is an informative result: a fixed-location motif task can reward a direct representation. Gating helps relative to this ungated comparison, but changing seed also changes outcomes. These fits are not a universal ranking of linear classifiers, Hyena or other architectures."}</Prose>

<Prose>{"For the gated seed-29 model, the assessment confusion matrix is:"}</Prose>

<HyenaTable caption={"Assessment rows: true class against predicted class"} headers={[<>{"True class"}</>,<>{"said EI"}</>,<>{"said IE"}</>,<>{"said N"}</>]} rows={[[<>{"EI"}</>,<>{"76"}</>,<>{"3"}</>,<>{"6"}</>],[<>{"IE"}</>,<>{"1"}</>,<>{"74"}</>,<>{"8"}</>],[<>{"N"}</>,<>{"13"}</>,<>{"9"}</>,<>{"226"}</>]]} />

<Prose>{"Rows reveal different errors: 9 of 85 EI examples, 9 of 83 IE examples and 22 of 248 N examples are misclassified. A single overall accuracy hides those denominators. A confidence value alone also does not establish calibration."}</Prose>

<H3>{"Change a sequence and observe a hypothesis"}</H3>

<Prose>{"What did a fixed model use? Change two observed symbols and compare all three probabilities."}</Prose>

<CounterfactualFigure/>

<Prose>{"Only GT at indices 30 and 31 becomes AA. White outlines show the probabilities before the edit; violet bars show them after it. Changing an input does not measure a new biological label, so the observed label EI belongs only to the window before the edit."}</Prose>

<Prose>{"Source row 3 is a validation example of class EI. Its two bases just after the central boundary are "}<code>{"GT"}</code>{". The gated seed-29 fit assigns class probabilities approximately "}<code>{"[0.99284,0.00648,0.00068]"}</code>{" in EI/IE/N order. Replacing those two input bases by "}<code>{"AA"}</code>{", without refitting, produces "}<code>{"[0.08177,0.28564,0.63259]"}</code>{": the prediction changes to N."}</Prose>

<Prose>{"This establishes that the fitted model is sensitive to that edit. It does not provide a newly measured biological label for the edited sequence. The original label belongs to the observed record. Sequence perturbation is a way to investigate a model’s behavior; a biological claim requires separate evidence."}</Prose>

<Prose>{"Which symbols does the trained model depend on? Choose a range of positions, replace them, and watch the three bars of the gated model (seed 29). Start with the two symbols after the boundary, then try a range far from it. White boxes mark the symbols you will replace, and amber marks the ones you have changed. White outlines on the bars show the probabilities before your changes."}</Prose>

<DnaStudy/>

<Prose>{"What does the model lose if you shorten its filter or remove its gates? Here the window stays the same and the model changes."}</Prose>

<DnaStudy view="model"/>

<Prose>{"How does one early symbol reach the last position, where the class is read? Follow a single sender through one channel."}</Prose>

<DnaStudy view="trace"/>

<Prose>{"What changes for next-token training? Read shifted targets before reusing the classifier loss."}</Prose>

<NextTokenFigure/>

<Prose>{"Output at A predicts C; output at C predicts G. Teacher forcing supplies preceding true symbols; free-running generation feeds each chosen symbol back. Neither is final-window classification. A continuation loss mask selects predictions of intended next symbols, not an unshifted input mask."}</Prose>

<Prose>{"A causal network can classify this whole observed window using its final position because that position has access to all 60 bases. It does not forecast a central boundary before the right-hand context arrives. If an application must decide before the right-hand context arrives, train and evaluate it using only the context available at that decision."}</Prose>

<H2>{"8. Deeper route: long filters, streaming and compact state"}</H2>

<Prose>{"The classifier observed its whole window. Generation must respect when each input becomes available."}</Prose>

<Prose>{"FFT convolution is attractive when the input segment is already available. Autoregressive generation presents a different workload: produce one new token, feed it back, then produce the next. Re-running a full FFT for each token wastes earlier work. But “therefore Hyena must re-run a full FFT” is too strong. There are several computational representations."}</Prose>

<HyenaTable caption={"Four ways to compute a long filter"} headers={[<>{"Representation"}</>,<>{"What is kept"}</>,<>{"Work for an additional output, per channel"}</>,<>{"Appropriate question"}</>]} rows={[[<>{"Direct FIR, length "}<InlineMath>{"K"}</InlineMath>{""}</>,<>{"A buffer of the latest "}<InlineMath>{"K"}</InlineMath>{" inputs"}</>,<>{""}<InlineMath>{"O(K)"}</InlineMath>{""}</>,<>{"Is the filter short enough for a simple exact streaming implementation?"}</>],[<>{"Whole-sequence FFT"}</>,<>{"A segment and transform workspaces"}</>,<>{""}<InlineMath>{"O(P\\log P)"}</InlineMath>{" for the segment"}</>,<>{"Are enough input samples available to exploit parallel batch computation?"}</>],[<>{"Blocked convolution"}</>,<>{"Input blocks and overlap/history"}</>,<>{"Depends on block and filter sizes"}</>,<>{"Can we trade buffering latency against throughput?"}</>],[<>{""}<InlineMath>{"d"}</InlineMath>{"-mode recurrent filter"}</>,<>{""}<InlineMath>{"d"}</InlineMath>{" state values"}</>,<>{""}<InlineMath>{"O(d)"}</InlineMath>{""}</>,<>{"Does this filter have, or admit a good approximation by, a compact recurrence?"}</>]]} />

<Prose>{"These counts exclude projections, gates and feed-forward layers. A fixed-"}<InlineMath>{"K"}</InlineMath>{" buffer does not grow with the length of the stream, yet can still be large in "}<InlineMath>{"K"}</InlineMath>{". An unrestricted implicit filter whose support grows with context does not automatically have a fixed small state."}</Prose>

<H3>{"Blocks must include the overlapping tail"}</H3>

<Prose>{"What survives when the input is split? Align each block at its original positions, including the tail."}</Prose>

<OverlapFigure/>

<Prose>{"Block 0 (b0) creates outputs beyond its two inputs. Block 1 (b1) begins at position 2, where those earlier contributions still arrive. Amber tail values add into positions that the next block also fills; dropping them loses history. A block of future inputs is unavailable until those inputs exist."}</Prose>

<Prose>{"Split inputs "}<code>{"[1,2,3,4]"}</code>{" into "}<code>{"[1,2]"}</code>{" and "}<code>{"[3,4]"}</code>{". Convolve each block with the filter, shift the second result by two positions, then "}<strong>{"add the overlapping outputs"}</strong>{". This overlap-add construction gives the same linear convolution. If each chunk is filtered independently and only its first two outputs are kept, contributions crossing the chunk boundary vanish."}</Prose>

<H3>{"Complete the blocked FFT route before choosing a package"}</H3>

<Prose>{"The function "}<code>{"overlap_add"}</code>{" in the first program uses direct convolution in each block. That makes the overlap clear, but small blocks alone do not give it the speed of an FFT. "}<a href={"/learn-code/hyena-long-convolution-models/blocked_convolution.py"}>{"blocked_convolution.py"}</a>{" supplies the corresponding efficient transform route: transform the kernel once, zero-pad each input block to prevent circular wraparound, multiply spectra, inverse-transform, and add the entire valid tail into its correct global positions. It never constructs a dense Toeplitz matrix."}</Prose>

<Prose>{"Keep it beside "}<a href={"/learn-code/hyena-long-convolution-models/convolution_mechanisms.py"}>{"convolution_mechanisms.py"}</a>{", then run "}<code>{"python blocked_convolution.py"}</code>{" with NumPy 2.3.5 and SciPy 1.18.1. The ordinary comparison uses "}<code>{"scipy.signal.oaconvolve(values, kernel, mode=\"full\")[:len(values)]"}</code>{". The "}<code>{"same"}</code>{" mode is centered, so replacing the causal slice by "}<code>{"mode=\"same\""}</code>{" changes alignment. "}<a href={"https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.oaconvolve.html"}>{"SciPy's mode and overlap-add contract"}</a>{"."}</Prose>

<Prose>{"For input length N, filter length M, block size B and transform length F ≥ B + M − 1, the work grows as F log F for each of the N/B blocks, plus one transform of the filter. Apart from the N outputs, the program needs workspace for only F numbers. Very short filters can favour direct convolution, and a badly chosen B wastes work. For the seven-number input in the program, B = 1, 2, 3 and 8 all give "}<code>{"[1, 1.5, 0, 3.5, −.375, 2.375, 1.5]"}</code>{". They match the direct sum to within rounding. These runs check agreement; they do not measure speed."}</Prose>

<HyenaProgram filename="blocked_convolution.py" title="Convolve in blocks"/>

<Prose>{"What does each block hand to the positions after it? Change the block size and follow the amber tails."}</Prose>

<BlockedFftLab/>

<Prose>{"How wrong is the output if the tails are dropped, or if the crop is centred? Compare both mistakes with the correct curve."}</Prose>

<BlockedFftLab view="workspace"/>

<Prose>{"The trainable ordinary workflow remains "}<code>{"causal_convolution"}</code>{", "}<code>{"ImplicitFilter"}</code>{" and "}<code>{"SequenceBlock"}</code>{" in "}<code>{"splice_models.py"}</code>{". Torch FFT operations preserve the gradient path into the filter-generating network and both input-dependent gates. NumPy/SciPy are useful numeric references, not differentiable replacements inside that Torch training graph. This two-gate block is one Hyena-style operation. StripedHyena’s other filters, its attention layers and its pretrained checkpoints are separate examples from the same family."}</Prose>

<Prose>{""}<strong>{"Check yourself."}</strong>{" A live recording arrives in blocks of 64 samples, and the filter has 200 taps. How many later blocks does one block’s tail reach? Which outputs are final as soon as a block has been processed? How many numbers must be carried to the next block?"}</Prose>

<details><summary>Hint and reasoned solution</summary>

<Prose>{"The tail has 199 outputs after the block’s own 64. It fills the next three blocks and reaches 7 samples into a fourth, because "}<InlineMath>{"199=3\\times64+7"}</InlineMath>{". The 64 outputs aligned with the newest block are final: later inputs cannot change them, because the filter is causal. Everything after them is unfinished, so carry 199 partial sums. Add each new block’s outputs to them instead of overwriting."}</Prose>

</details>

<H3>{"Some long filters are exactly recurrent"}</H3>

<Prose>{"Can a whole tail fit into one or two numbers? Switch to an exponential-mode filter with a recursive structure."}</Prose>

<ModesFigure/>

<Prose>{"Each row of the second drawing keeps one number, its state. The pole λ multiplies the old state, then the current input is added. The weight R reads the new state. The arrow under the row keeps it for the next input. Two states combine a steady decay with an alternating one; a filter learned from data may need many more."}</Prose>

<Prose>{"For "}<InlineMath>{"h_r=a^r"}</InlineMath>{", define "}<InlineMath>{"s_t=a s_{t-1}+u_t"}</InlineMath>{", with "}<InlineMath>{"s_{-1}=0"}</InlineMath>{". Expanding the recurrence gives "}<InlineMath>{"s_t=u_t+a u_{t-1}+a^2u_{t-2}+\\cdots"}</InlineMath>{". That is exactly convolution with the exponential filter. The past has been compressed into one number because this particular filter has algebraic structure."}</Prose>

<Prose>{"A sum of exponentials uses several modes:"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{aligned}h_r&=\\sum_{n=1}^{d}R_n\\lambda_n^r\\\\ s_{n,t}&=\\lambda_n s_{n,t-1}+u_t\\\\ y_t&=\\sum_n R_n s_{n,t}\\end{aligned}"}</MathBlock></div>

<Prose>{"Each "}<InlineMath>{"\\lambda_n"}</InlineMath>{" determines a mode’s retention and oscillation; "}<InlineMath>{"R_n"}</InlineMath>{" determines its contribution. A negative real pole alternates sign. Complex-conjugate pairs can produce real decaying oscillations. For an indefinitely sustained stable filter, poles inside the unit circle give decaying modes; a finite FIR remains well-defined without that infinite-horizon requirement."}</Prose>

<Prose>{"Take "}<InlineMath>{"R=[0.6,0.4]"}</InlineMath>{", "}<InlineMath>{"\\lambda=[0.5,-0.25]"}</InlineMath>{". The first six coefficients are "}<code>{"[1,0.2,0.175,0.06875,0.0390625,0.018359375]"}</code>{". For inputs "}<code>{"[1,-2,0.5,3,-1,2]"}</code>{", the output is "}<code>{"[1,-1.8,0.275,2.81875,-0.4109375,2.299609375]"}</code>{"."}</Prose>

<Prose>{"This complete NumPy program computes the recurrent output and independently checks convolution:"}</Prose>

<CodeBlock language={"python"} filename="two_mode_recurrence.py">{"import numpy as np\n\nvalues = np.array([1., -2., .5, 3., -1., 2.])\nresidues = np.array([.6, .4])\npoles = np.array([.5, -.25])\nstate = np.zeros(2)\noutputs = []\nfor value in values:\n    state = poles * state + value\n    outputs.append(residues @ state)\nkernel = (residues[:, None] * poles[:, None] ** np.arange(len(values))).sum(0)\nreference = np.convolve(values, kernel)[:len(values)]\nprint(np.round(outputs, 9))\nprint(np.allclose(outputs, reference, atol=1e-12))"}</CodeBlock>

<Prose>{"After the first three inputs, the state is "}<code>{"[-0.25,1.0625]"}</code>{". Carry that state into the remaining inputs to obtain the same continuation. Resetting it gives the different suffix "}<code>{"[3,-0.4,2.325]"}</code>{". State must travel across chunks just as convolution tails must travel across blocks."}</Prose>

<Prose>{"Inside a gated block, these modes accumulate the "}<strong>{"gated value"}</strong>{" "}<InlineMath>{"k_t v_t"}</InlineMath>{"; "}<InlineMath>{"q_t"}</InlineMath>{" multiplies the read afterward. Cache the short-convolution history as well. An attention layer elsewhere in a hybrid does not execute these updates on behalf of the convolution layers."}</Prose>

<Prose>{"Can you predict the next state? Step through the input "}<code>{"[2,0,-1,3,1,-.5]"}</code>{" one position at a time, then change the poles."}</Prose>

<StreamingLab/>

<Prose>{"What is lost if the state is forgotten between two chunks? Move the boundary and compare the two curves after it."}</Prose>

<StreamingLab view="carry"/>

<H3>{"When the recurrence is an approximation"}</H3>

<Prose>{"A general filter network need not output a small sum of exponentials. "}<a href={"https://proceedings.neurips.cc/paper_files/paper/2023/file/371355cd42caaf83412c3fbef4688979-Paper-Conference.pdf"}>{"Laughing Hyena Distillery"}</a>{" studies converting trained long filters into compact state-space approximations. The teaching idea is: choose a target state size, fit a recurrent filter to the original coefficients or transfer function, then check both the approximation and the model using it."}</Prose>

<Prose>{"If the filter is not exactly recurrent, what does replacing it lose? Compare identical lag positions and separate observed error from a bound."}</Prose>

<ApproximationFigure/>

<Prose>{"White rings mark the six taps of the full filter. Shortening it drops four of them. Contributions with opposite signs can cancel, so the actual error can be smaller than the bound. This analysis covers these six taps and one fixed route; it does not guarantee what later layers do."}</Prose>

<Prose>{"An elementary error bound explains what must be controlled. If "}<InlineMath>{"e=h-\\hat h"}</InlineMath>{" is the filter error, then"}</Prose>

<div className="neural-equation"><MathBlock>{"\\begin{aligned}|y_t-\\hat y_t|&=\\left|\\sum_{j\\le t}e_{t-j}u_j\\right|\\\\ &\\le\\|u\\|_\\infty\\sum_{r\\ge0}|e_r|=\\|u\\|_\\infty\\|e\\|_1\\end{aligned}"}</MathBlock></div>

<Prose>{"For one fixed-gate sandwich, multiply this bound by "}<InlineMath>{"\\|q\\|_\\infty\\|k\\|_\\infty"}</InlineMath>{". Later nonlinear layers and changing internal inputs require additional analysis; a small filter error alone is not a universal guarantee of unchanged predictions."}</Prose>

<Prose>{"Truncate our six-coefficient example after lag 1. Its omitted coefficient sum is 0.301171875 and the input’s largest magnitude is 3, so the bound is 0.903515625. The observed maximum output change is 0.499609375. The bound is conservative. Both filters can run quickly, but they do not compute the same result."}</Prose>

<Prose>{"How many taps are enough? Keep more of them and compare the actual error with its bound."}</Prose>

<StreamingLab view="truncate"/>

<Prose>{"What structure suggests a small state? Read coefficient anti-diagonals."}</Prose>

<HankelFigure/>

<Prose>{"Along these diagonals i + j is constant, unlike the Toeplitz matrix, where receiver minus sender is constant. The coefficients beyond lag 5 come from the known two-mode formula. If you only had six saved numbers, you could not invent the rest."}</Prose>

<Prose>{"For a deeper connection, extend this known analytic two-mode filter through lag 10 and arrange its coefficients into a "}<strong>{"Hankel matrix"}</strong>{", whose entries are constant on anti-diagonals: "}<InlineMath>{"A_{ij}=h_{i+j}"}</InlineMath>{". For a sum of "}<InlineMath>{"d"}</InlineMath>{" exponential modes, "}<InlineMath>{"A_{ij}=\\sum_n R_n\\lambda_n^i\\lambda_n^j"}</InlineMath>{", so it is a sum of at most "}<InlineMath>{"d"}</InlineMath>{" rank-one matrices. Our 6×6 example has two substantive singular values, about 1.08698 and 0.13949; the others are numerical roundoff below "}<InlineMath>{"10^{-16}"}</InlineMath>{". A rapidly decaying Hankel spectrum suggests that a smaller state may approximate a filter. It does not say that every neural filter has low rank or that one finite matrix certifies all future lags. The full system-realization theory refines the indexing, assumptions and minimal-state statement."}</Prose>

<Prose>{""}<strong>{"Try this before continuing."}</strong>{" In the last lab, find an input with at least two nonzero numbers for which dropping taps 2 to 5 causes no error at position 5. Then explain why the two filters are still different."}</Prose>

<H3>{"From a learned filter to a deployed recurrence"}</H3>

<Prose>{"The finite bound gives an approximation target. How could we find modal states rather than just cut taps? First make the immediate coefficient and delayed states agree on time indexing."}</Prose>

<DistillationFigure/>

<Prose>{"Our toy updates state and then reads, giving "}<InlineMath>{"h_r=\\sum_nR_n\\lambda_n^r"}</InlineMath>{", including lag 0. The "}<a href={"https://arxiv.org/html/2310.18780v1"}>{"Distillery paper"}</a>{" instead keeps a direct h₀ and models delayed coefficients by "}<InlineMath>{"h_r=\\sum_n\\widetilde R_n\\lambda_n^{r-1}"}</InlineMath>{" for r ≥ 1. Its output is "}<InlineMath>{"h_0u_t+\\sum_n\\widetilde R_ns_{n,t-1}"}</InlineMath>{", then states update. Convert our toy by keeping "}<InlineMath>{"h_0=\\sum_nR_n"}</InlineMath>{" and "}<InlineMath>{"\\widetilde R_n=R_n\\lambda_n"}</InlineMath>{". For R = "}<code>{"[.6,.4]"}</code>{", λ = "}<code>{"[.5,-.25]"}</code>{", this gives h₀ = 1 and delayed weights "}<code>{"[.3,-.1]"}</code>{"; lag 1 is 0.2 and lag 2 is 0.175. A zero pole contributes only to the immediate term. Moving the read without changing residues shifts the impulse response; either convention is valid if its indexing is explicit."}</Prose>

<Prose>{"For a learned filter, sample coefficients using their existing coordinate ruler. Pick candidate state orders, initialize poles/residues and minimize a declared discrepancy such as "}<InlineMath>{"\\sum_{r=1}^{K-1}|h_r-\\sum_n\\widetilde R_n\\lambda_n^{r-1}|^2"}</InlineMath>{". For fixed poles, fitting residues is linear least squares; optimizing poles is nonlinear. Pair complex poles with conjugates to produce real outputs. Compare reconstructed coefficients, full-model logits and task performance. A small filter discrepancy alone does not promise unchanged decisions."}</Prose>

<Prose>{"A transfer function collects delays into "}<InlineMath>{"H(z)=h_0+\\sum_{r\\ge1}h_rz^{-r}"}</InlineMath>{". Geometric modes make it rational, motivating rational interpolation and state realization. Polynomial-coefficient methods such as Prony and Padé can be ill-conditioned: close poles, tiny singular values and noise magnify errors. Hankel singular values suggest candidate orders; they do not guarantee an optimal state size. Evaluate each candidate on the stated reconstruction and deployment workload."}</Prose>

<Prose>{"Finite-window fitting and infinite-horizon stability differ. The paper's finite-horizon fits can use poles outside the unit circle; imposing stable poles can worsen finite fit. Indefinite deployment needs separately justified stability and extension assumptions. The ±0.95 pole range in our labs is a stable choice for a small example, not a universal distillation constraint. A finite Hankel sample cannot alone certify unseen future lags."}</Prose>

<Prose>{"Parallel prompt prefill must leave precisely the states incremental decoding will use. Specialized rational-filter prefill uses its own algebra; an arbitrary neural filter does not get compact-state prefill merely by applying an FFT. Carry each channel's modal registers, short-filter buffer and each attention layer’s keys and values separately. The saved splice filters here have not been distilled: the runnable toy derives an exact analytic recurrence; this branch explains the research workflow and required comparisons."}</Prose>

<H2>{"9. Deeper route: what the family adds"}</H2>

<H3>{"Different ways to specify a filter"}</H3>

<Prose>{"Which part of the mechanism differs? Compare what each one keeps, and which input can change coefficients."}</Prose>

<MechanismMapFigure/>

<Prose>{"A lag-only filter shares its distance rule. Surrounding gates change transmitted and received values. A selective transition changes the state update itself; attention computes normalized coefficients over allowed keys. A shared long-context goal does not make these operations identical."}</Prose>

<Prose>{"The "}<a href={"/learn/path/full-curriculum/state-space-models-s4-mamba-mamba-2?module=deep-learning-fundamentals"}>{"S4/Mamba lesson"}</a>{" showed how a time-invariant state-space system yields a convolution kernel. Hyena often starts with a direct neural function of lag. These parameterizations impose different structure. Once a model makes its state transition or input maps depend on the current token, the overall operator need not be one fixed convolution. Mamba’s selectivity and Hyena’s surrounding gates should be described by their actual equations rather than called interchangeable implementations."}</Prose>

<Prose>{"Continuous kernel convolution, or CKConv, developed the idea of evaluating a learned kernel function at relative positions. S4 supplied a structured state-space route to long kernels. H3 combined short shifts, longer state-space filters and multiplicative paths to support content-dependent mechanisms. SaShiMi explored multiscale state-space sequence modeling for audio. Hyena belongs to this set of ideas; the architectural differences concern which filters, gates, resolutions and states are used. "}<a href={"https://arxiv.org/abs/2102.02611"}>{"CKConv"}</a>{", "}<a href={"https://arxiv.org/abs/2212.14052"}>{"H3"}</a>{" and "}<a href={"https://arxiv.org/abs/2202.09729"}>{"SaShiMi"}</a>{" are useful primary pointers for those branches."}</Prose>

<Prose>{"For ordinary row-softmax attention, "}<InlineMath>{"A_{tj}\\propto\\exp(q_t^\\top k_j/\\sqrt{d_k})"}</InlineMath>{" over allowed positions. Its coefficients are nonnegative and normalized. Hyena’s signed distance-and-gate coefficients generally compute a different operator. "}<a href={"/learn/path/full-curriculum/sparse-linear-attention-variants?module=deep-learning-fundamentals"}>{"Sparse and linear attention"}</a>{" distinguishes changing an operator from finding a different algorithm for the same one."}</Prose>

<H3>{"Why genomics is an interesting application"}</H3>

<Prose>{"Single DNA-base resolution and long context can both matter: a local change and a distant regulatory region may affect what a model should infer. HyenaDNA pretrained a causal decoder on the human reference genome, using individual nucleotide symbols and special tokens, then adapted it to downstream tasks. Its method includes length warm-up, task-specific supervised adaptation and learned soft prompts. Appendix A3 places learned prompt vectors before embedded DNA and SEP; optimizing these vectors while freezing the backbone is learned adaptation, not an untrained prompt’s guaranteed classifier. Soft prompts are trainable input vectors; they are not newly observed DNA bases. The paper also studied a separately implemented bidirectional ablation. Its main pretrained architecture was not bidirectional. "}<a href={"https://arxiv.org/html/2306.15794v2"}>{"HyenaDNA"}</a>{""}</Prose>

<Prose>{"The practical workflow is to distinguish the pretraining task from your labeled downstream question, preserve the chosen tokenizer and positional conventions, train or validate the downstream head, and establish an appropriate biological split. A pretrained backbone does not arrive with a valid classifier for every possible new label. Our 60-base experiment demonstrates the trainable mechanism and model inspection; it does not reproduce the paper’s long-context experiments."}</Prose>

<H3>{"StripedHyena and StripedHyena 2"}</H3>

<Prose>{"Which history belongs to each layer of a hybrid? Follow the different ranges and storage."}</Prose>

<StripedFigure/>

<Prose>{"Finite short/medium filters keep recent values, modal filters keep registers, attention keeps keys and values. Each layer owns its history. Repeating one filter across a channel group does not itself mix channels. This conceptual range map is not an exact checkpoint schedule."}</Prose>

<Prose>{"StripedHyena’s 2023 release combined attention, gated convolutions and feed-forward layers. Its recurrent convolution representation and its attention KV cache coexist during generation. The "}<a href={"https://www.together.ai/blog/stripedhyena-7b"}>{"original release article"}</a>{" describes the architecture and the measured workloads of that release; its historical timing claims are not timings for the small program here."}</Prose>

<Prose>{"The 2025 StripedHyena 2 work takes a more specific mixture: short explicit filters for local mixing, medium explicit filters with decay regularization, and long implicit filters expressed using exponential modes, interleaved with attention. The long modal filters permit recurrent evaluation; finite short and medium filters keep a bounded input history. Filter sharing across channel groups helps organize hardware-efficient computation. These are deliberate choices of memory range and algorithm, rather than an assertion that every layer should use the longest possible filter. The work supports the Evo 2 genomic model family. "}<a href={"https://arxiv.org/html/2503.01868v1"}>{"StripedHyena 2 methods"}</a>{""}</Prose>

<H3>{"Complexity is a guide to what to measure"}</H3>

<Prose>{"How much work might these routes need? Count operations before treating a curve as a speed measurement."}</Prose>

<BenchmarkFigure/>

<Prose>{"The cyan bars grow with L² and the violet bars with L log₂ L. Projections, precision and memory traffic also affect running time, and no time is measured here."}</Prose>

<Prose>{"For "}<InlineMath>{"D"}</InlineMath>{" channels and a fixed small number of long-filter stages, convolution mixing has "}<InlineMath>{"O(DL\\log L)"}</InlineMath>{" work, while dense input/output projections and feed-forward updates add "}<InlineMath>{"O(LD^2)"}</InlineMath>{". Filter generation also costs work at every evaluated position. Attention’s pairwise mixing has "}<InlineMath>{"O(L^2D)"}</InlineMath>{" work, but optimized exact attention need not materialize an "}<InlineMath>{"L\\times L"}</InlineMath>{" score array in main device memory. A memory-efficient attention algorithm and a different sequence operator answer different questions."}</Prose>

<Prose>{"Where does the work go for a longer sequence or a wider model? Change one quantity and see which count grows fastest."}</Prose>

<HyenaWorkloadLab/>

<Prose>{"An operation-count sketch such as "}<InlineMath>{"L^2/(L\\log_2 L)=L/\\log_2 L"}</InlineMath>{" is not a speedup measurement. FFT workspaces, complex arithmetic, dtype, kernel fusion, hardware utilization, batch size and projections all affect wall time. "}<a href={"https://arxiv.org/abs/2311.05908"}>{"FlashFFTConv"}</a>{" investigates why FFT-based sequence convolutions need hardware-aware algorithms; later multi-hybrid work also uses blocked direct convolution for selected filter lengths."}</Prose>

<H3>{"Hardware-aware convolution still needs a shape contract"}</H3>

<Prose>{"The FFT count does not reveal whether a GPU computes efficiently or waits for memory. Read a small factorized transform before interpreting "}<a href={"https://arxiv.org/pdf/2311.05908"}>{"FlashFFTConv"}</a>{"."}</Prose>

<FlashFactorizationFigure/>

<Prose>{"Reshaping a sixteen-point transform reorganizes it into smaller transforms. Complex phase factors called twiddles join subproblems; output ordering must restore the intended frequency indices. Tensor-core matrix operations can perform those subtransforms. Fusion can combine input gates, transforms, products and output gates without repeatedly moving intermediates to global high-bandwidth memory. A tiled algorithm may recompute values to save storage: fewer transfers and fewer scalar operations are different objectives. More factorization does not always mean faster execution."}</Prose>

<Prose>{"The "}<a href={"https://github.com/HazyResearch/flash-fft-conv"}>{"official package"}</a>{" expects a contiguous "}<code>{"(N,D,L)"}</code>{" input and a "}<code>{"(D,L)"}</code>{" filter, while our streams are "}<code>{"(N,L,D)"}</code>{". Transpose them and make them contiguous first. As of 5 October 2026, its README lists selected power-of-two sizes from 256 to 4,194,304, half-precision long convolution (FP16 or BF16), channel counts divisible by 16 for sizes above 32,768, and conditions on the input length. Its short depthwise interface has separate limits, including a documented limitation on the BF16 backward pass. Check the version you install. The PyTorch and SciPy programs on this page ran on a CPU; nothing on this page was run on a GPU with that package. Dropping frequencies or shortening the filter changes the operator. Fusing the steps of the same operator does not."}</Prose>

<H3>{"Block matrices: derive support before dropping history"}</H3>

<Prose>{"Medium filters can use blocked matrix products instead of full FFTs. Read the already taught Toeplitz object in B×B blocks before assuming just the previous block matters."}</Prose>

<BlockToeplitzFigure/>

<Prose>{"For indices i and k inside a block, from 0 to B − 1, "}<InlineMath>{"H_j[i,k]=h[jB+i-k]"}</InlineMath>{", and any lag outside 0 to K − 1 has coefficient zero. H₀ uses history inside the block and H₁ uses the previous block. The smallest lag in H₂ is B + 1, so H₀ and H₁ are enough for every filter only when K ≤ B + 1. For B = 2 and K = 4, "}<InlineMath>{"H_2[0,1]=h_3"}</InlineMath>{" is not zero. The "}<a href={"https://arxiv.org/html/2503.01868v1"}>{"StripedHyena 2 paper"}</a>{" describes a two-stage matrix route and mentions K ≤ 2B, which is not enough in general. A longer filter needs more history blocks or a different decomposition."}</Prose>

<Prose>{"An exact causal filter split across devices needs up to K − 1 earlier input values. If they do not all fit on the previous device, several earlier devices may contribute. This is a convolution-history dependency, not an attention KV cache; Ring Attention next teaches another exact communication problem. StripedHyena 2’s short, medium and long mixture and context-extension training are architecture/training choices, not free outcomes of a long-filter formula."}</Prose>

<Prose>{"When diagnosing a model, distinguish an operator bug from a modeling problem. Padding, lag direction, shifted targets, short-filter causality and moving position coordinates can change the intended computation. A correct model can still underfit, overfit, exploit a shortcut or fail on a new context length. Inspect the data roles, learning curves and changed-input behavior before attributing a result to the architecture family."}</Prose>

<Prose>{"The next topic in this module is "}<a href={"/learn/path/full-curriculum/ring-attention-sequence-parallelism?module=deep-learning-fundamentals"}>{"Ring Attention & Sequence Parallelism"}</a>{". It changes how attention work is distributed across devices. Keep that distinction: Hyena changes the sequence mixer; Ring Attention distributes an attention computation. Later, "}<a href={"/learn/path/full-curriculum/hybrid-ssm-transformer-architectures-jamba?module=deep-learning-fundamentals"}>{"Hybrid SSM–Transformer Architectures"}</a>{" combines state and attention paths in one model."}</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"10. Practice: reason, calculate and transfer"}</H2>

<Prose>{"Try each task before opening its hint. The first six establish the core route. The final four develop architecture and streaming reasoning. A successful answer explains which computation or information boundary produced its result."}</Prose>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. Recover an unknown echo"}</H3>

<Prose>{"A room adds an echo with three taps. You play "}<code>{"[2,1,0,-1]"}</code>{" and record "}<code>{"[6,1,-5]"}</code>{" as the first three outputs. Find the three taps, then predict the fourth output."}</Prose>

<details><summary>Hint</summary>

<Prose>{"The first output involves one unknown tap. Each later output adds one more unknown."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The first output gives "}<InlineMath>{"2h_0=6"}</InlineMath>{", so "}<InlineMath>{"h_0=3"}</InlineMath>{". The second gives "}<InlineMath>{"3(1)+2h_1=1"}</InlineMath>{", so "}<InlineMath>{"h_1=-1"}</InlineMath>{". The third gives "}<InlineMath>{"3(0)-1(1)+2h_2=-5"}</InlineMath>{", so "}<InlineMath>{"h_2=-2"}</InlineMath>{". The fourth output is "}<InlineMath>{"3(-1)-1(0)-2(1)=-5"}</InlineMath>{". This works because the first input is not zero, so each output reveals one new tap."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. A transform of fixed size"}</H3>

<Prose>{"A chip offers only 512-point transforms. Your causal filter has 96 taps. What is the longest input block it can convolve without wraparound? A colleague uses blocks of 440 samples anyway. Which of the 512 results are wrong?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Count the outputs of the full convolution, then ask where the extra ones land."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The full result has "}<InlineMath>{"B+95"}</InlineMath>{" values and must fit in 512, so "}<InlineMath>{"B=417"}</InlineMath>{". With 440 samples there are 535 values. The last 23 wrap onto slots 0 to 22, so those 23 results are wrong and the other 489 are right."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Choose gates to get an output"}</H3>

<Prose>{"For "}<InlineMath>{"v=[1,-2,4]"}</InlineMath>{", "}<InlineMath>{"h=[1,0.5,-1]"}</InlineMath>{" and receiving gates "}<InlineMath>{"q=[1,-1,0.5]"}</InlineMath>{", choose sending gates k so that the output is "}<code>{"[4,-1,-1]"}</code>{". If the middle value were 0 instead of −2, which output could you no longer choose freely?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Undo the receiving gates first. Then work out what each position must send, starting from position 0."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Before the receiving gates the filter must deliver "}<code>{"[4,1,-2]"}</code>{". Position 0 must send 4. Position 1 must send "}<InlineMath>{"1-0.5(4)=-1"}</InlineMath>{". Position 2 must send "}<InlineMath>{"-2-0.5(-1)+1(4)=2.5"}</InlineMath>{". Divide by the values: "}<InlineMath>{"k=[4,0.5,0.625]"}</InlineMath>{". If the middle value were 0, position 1 would always send 0. Output 1 would then be fixed by what position 0 sends, and no choice of the middle gate could change it."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. A closed gate and an important symbol"}</H3>

<Prose>{"In the two-block DNA model, someone sets k at position 20 to zero in every channel of the first block. The class scores hardly move. They conclude that the symbol at position 20 does not matter. Use the drawing of the block to list two routes by which that symbol can still reach position 59. The edit lab in section 7 replaces a symbol and runs the whole model again on one window. Why is one such run still not enough to say whether position 20 matters, and what would you measure instead?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Look for paths that do not pass through k at position 20. Remember what the three-tap filters read."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"First, the residual path carries the features of position 20 to the second block, whose long filter can send them to position 59. Second, the three-tap filters let k and v at positions 21 and 22 read position 20, so their gated values still contain it. One window may simply not need that symbol, and one replacement may happen to act like the original. Replace it with each of the other symbols in many validation windows, and report how far the scores move on average and how often the chosen class changes. Do the same at a position you expect to be unimportant, so you know what a small change looks like."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Move the boundary"}</H3>

<Prose>{"You shift every training window by a random 0 to 9 bases, so the splice boundary is no longer in one place. Which model would you expect to lose more, the positional linear one or the gated one, and why? You then train 12 versions and report the lowest assessment error among them. What is wrong with that number?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Ask what each learned weight is tied to. Then ask how the lowest of 12 noisy numbers behaves."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The linear model ties each weight to one index, so a pattern that moves meets the wrong weights. The gated model reuses the same filters at every position, so it can in principle respond to the pattern wherever it lies. That is a reason to expect a smaller loss, not a result; you would have to train both. The lowest of 12 assessment errors is probably too good, because some of it is luck. Choose the version on the validation rows, then measure it once on rows that no choice has used."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. A leak that padding cannot fix"}</H3>

<Prose>{"A causal model uses correct padding and a fixed lag ruler. Before mixing, it subtracts from each gate the average of that gate over the whole sequence. Adding tokens at the end changes early outputs by about 0.2. Where is the leak? Give a test that isolates it, and a repair."}</Prose>

<details><summary>Hint</summary>

<Prose>{"Which quantity at position 0 depends on the last token?"}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The average includes later tokens, so every gate knows about the future. To isolate it, keep the length fixed, change only the last token and compare the gates at position 0 before any mixing happens. They will differ. Rounding errors are many orders of magnitude smaller than 0.2. To repair it, subtract the average of positions 0 to t only, or normalize each position on its own."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Recover a one-state filter"}</H3>

<Prose>{"A filter has one state: "}<InlineMath>{"h_r=R\\lambda^r"}</InlineMath>{". For inputs "}<code>{"[2,-1,3]"}</code>{" its first two outputs are 4 and −3. Find R, λ and the third output. A crash then loses the state just before the third input. How far off is the third output, and how many outputs after the crash are off by 0.01 or more?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Write the first two outputs with the recurrence "}<InlineMath>{"s_t=\\lambda s_{t-1}+u_t"}</InlineMath>{". After a crash, only the lost state is missing."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The first output gives "}<InlineMath>{"2R=4"}</InlineMath>{", so "}<InlineMath>{"R=2"}</InlineMath>{". The second gives "}<InlineMath>{"2(2\\lambda-1)=-3"}</InlineMath>{", so "}<InlineMath>{"\\lambda=-0.25"}</InlineMath>{". The state is then −1.5, the next state is "}<InlineMath>{"-0.25(-1.5)+3=3.375"}</InlineMath>{" and the third output is 6.75. Without the saved state the output is 6, which is off by 0.75. The error shrinks by a factor of 4 each step: 0.75, 0.1875, 0.0469, 0.0117, 0.0029. Four outputs are off by 0.01 or more."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"8. How short can the filter be?"}</H3>

<Prose>{"A filter is "}<code>{"[1,-0.6,0.3,-0.12,0.05,-0.02]"}</code>{". Inputs never exceed 2 in size, sending gates never exceed 3 and receiving gates never exceed 0.5. The output may be off by at most 0.3. How many taps must you keep to be certain? What is the largest error that can really occur then?"}</Prose>

<details><summary>Hint</summary>

<Prose>{"Turn the allowed output error into an allowed sum of dropped tap sizes."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The inputs and gates scale an error by at most "}<InlineMath>{"2\\times3\\times0.5=3"}</InlineMath>{", so the dropped taps may add up to 0.1 in size. Dropping the last two costs 0.07. Dropping the last three costs 0.19, which is too much. Keep four taps. The largest error is "}<InlineMath>{"3\\times0.07=0.21"}</InlineMath>{". It really occurs when both inputs have size 2 and opposite signs, and the gates are as large as allowed with the same sign."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"9. Two delays in one task"}</H3>

<Prose>{"Each sequence starts with a symbol that says “4” or “6”. After that, the model must copy every token from 4 or from 6 steps earlier, as the first symbol asked. Show that no single fixed filter can do this. Then build it from two filtered channels and gates."}</Prose>

<details><summary>Hint</summary>

<Prose>{"A fixed filter treats the tokens the same way whatever the first symbol says."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"Take the same tokens with the two different first symbols. A fixed filter is linear, so changing the first symbol changes its output by an amount that does not depend on the tokens. The two correct answers differ by an amount that does depend on them. One fixed filter therefore cannot give both."}</Prose>

<Prose>{"Use two blocks. Every later position must know the first symbol, and within one block it cannot: the receiving gates come from that block’s own input through the projection and the three-tap filter, so a position sees only itself and the two positions before it. So the first block carries the symbol. Give one channel the value 1 at the first symbol when it says 4, and 0 for every other symbol. Keep its gates at 1 and give it a long filter whose taps are all 1. Its output at every position is then c = 1 if the task asked for 4, or c = 0 if it asked for 6, and the residual sum passes c on."}</Prose>

<Prose>{"In the second block, one channel has a single tap at lag 4 and another a single tap at lag 6, and both send the tokens. The second block’s projection reads c, so it can set the receiving gates of the lag-4 channel to c and those of the lag-6 channel to 1 − c. Adding the two channels gives "}<InlineMath>{"c\\,x_{t-4}+(1-c)\\,x_{t-6}"}</InlineMath>{", which is the token from 4 steps earlier when c = 1 and from 6 steps earlier when c = 0."}</Prose>

</details></div>

<div className="lesson-exercise" data-lesson-exercise=""><H3>{"10. Question a speed claim"}</H3>

<Prose>{"A report says “our FFT mixer is 40 times faster than attention”. It timed the mixer without its projections. Its attention code stored the whole score matrix. The first call, which included compilation, was counted for attention only. The decoding speed was taken from a full-sequence pass. For each choice, say which way it pushes the result, or why it says nothing. Then describe a fair comparison."}</Prose>

<details><summary>Hint</summary>

<Prose>{"Treat training on whole sequences and producing one token at a time as two separate measurements."}</Prose>

</details>

<details><summary>Solution</summary>

<Prose>{"The missing projections make the mixer look faster. The stored score matrix and the compilation time make attention look slower. All three push the ratio up. The full-sequence pass says nothing about decoding, where the mixer must also keep and update its history. For a fair comparison, time complete layers of the same width, precision and batch size, use a good attention implementation, and warm both up first. Measure a full training step and one-token decoding separately, and report memory and prediction quality beside each time."}</Prose>

</details></div></section>

<section className="lesson-ending lesson-ending--resources" data-lesson-ending="resources"><H2>{"11. References and another way to learn"}</H2>

<Prose>{"These links supplement the self-contained route above. Read a resource for a particular question rather than treating every linked model as a prerequisite."}</Prose>

<ul><li>{""}<a href={"https://d2l.ai/chapter_convolutional-neural-networks/conv-layer.html"}>{"Dive into Deep Learning, convolution layers"}</a>{": canonical pictures and hand sums for cross-correlation, padding and shared filters. Map its orientation to our lag coefficients."}</li><li>{""}<a href={"https://ccrma.stanford.edu/~jos/mdft/Convolution.html"}>{"Julius O. Smith, DFT convolution"}</a>{" and "}<a href={"https://ccrma.stanford.edu/~jos/mdft/Graphical_Convolution.html"}>{"graphical convolution"}</a>{": another standard treatment of shifted contributions and the cyclic domain; follow it after the four-sample basis."}</li><li>{""}<a href={"https://numpy.org/doc/stable/reference/generated/numpy.fft.rfft.html"}>{"NumPy rfft"}</a>{" and "}<a href={"https://numpy.org/doc/stable/reference/generated/numpy.fft.irfft.html"}>{"irfft"}</a>{": how to set the length, the normalization and an odd output size."}</li><li>{""}<a href={"/learn-code/hyena-long-convolution-models/gated_convolution_gradients.py"}>{"Gradients of the gated convolution"}</a>{": the forward and backward passes, checked against direct sums, PyTorch and numerical nudges."}</li></ul>

<ul><li>{""}<a href={"https://arxiv.org/html/2302.10866v2"}>{"Hyena Hierarchy — original paper"}</a>{": the formal hierarchy, synthetic task design, filter parameterization and matrix interpretation. Read §3 after the gate example; Appendix B derives the conditional matrix, and Appendix D explains frequency-rich initialization."}</li><li>{""}<a href={"https://hazyresearch.stanford.edu/blog/2023-03-07-hyena"}>{"Hazy Research’s illustrated Hyena introduction"}</a>{": a more informal creator explanation of why gating and long filters were combined. Its reported comparisons describe the 2023 experiments."}</li><li>{""}<a href={"https://icml.cc/virtual/2023/poster/24143"}>{"ICML 2023 Hyena presentation page"}</a>{": the conference page identifies the paper, authors, poster and a video section. It offers a presentation route alongside the article. The recording may not be available everywhere."}</li><li>{""}<a href={"https://arxiv.org/html/2306.15794v2"}>{"HyenaDNA paper"}</a>{" and "}<a href={"https://github.com/HazyResearch/hyena-dna/blob/main/standalone_hyenadna.py"}>{"standalone author implementation"}</a>{": read method §3 for the practical gate-filter-gate operator, tokenization, length warm-up and adaptation. In code, inspect "}<code>{"fftconv"}</code>{", "}<code>{"PositionalEmbedding"}</code>{", "}<code>{"HyenaFilter"}</code>{" and "}<code>{"HyenaOperator"}</code>{" with the actual maximum-length contract."}</li><li>{""}<a href={"https://proceedings.neurips.cc/paper_files/paper/2023/file/371355cd42caaf83412c3fbef4688979-Paper-Conference.pdf"}>{"Laughing Hyena Distillery"}</a>{": the deeper path from a trained convolution to a compact recurrence, including approximation objectives, modal interpolation, Hankel spectra and deployment. Our two-mode example supplies the prerequisite intuition."}</li><li>{""}<a href={"https://www.together.ai/blog/stripedhyena-7b"}>{"StripedHyena release"}</a>{" and "}<a href={"https://arxiv.org/html/2503.01868v1"}>{"StripedHyena 2 methods"}</a>{": read the architectural design and storage contracts before the dated benchmark tables. The second paper explains short, medium and long filters plus blocked/context-parallel algorithms."}</li><li>{""}<a href={"https://arxiv.org/abs/2311.05908"}>{"FlashFFTConv"}</a>{": an advanced systems branch about tensor-core use and memory traffic in sequence convolutions. Its speed measurements are not repeated here."}</li><li>{""}<a href={"https://docs.pytorch.org/docs/main/generated/torch.fft.rfft.html"}>{"PyTorch real FFT reference"}</a>{": normalization, dimensions, padding/trim behavior and supported device/dtype combinations. Consult the documentation matching your installed version."}</li><li>{""}<a href={"https://archive.ics.uci.edu/dataset/69/molecular%2Bbiology%2Bsplice%2Bjunction%2Bgene%2Bsequences"}>{"UCI splice data and license"}</a>{", "}<a href={"https://www.genome.gov/about-genomics/educational-resources/fact-sheets/ribonucleic-acid-fact-sheet"}>{"NHGRI RNA background"}</a>{", and "}<a href={"/learn-code/hyena-long-convolution-models/data-provenance.md"}>{"how the data was prepared"}</a>{": the biology, the historical records and the exact split used here."}</li><li>{""}<a href={"/learn-code/hyena-long-convolution-models/splice_models.py"}>{"Complete experiment"}</a>{", "}<a href={"/learn-code/hyena-long-convolution-models/convolution_mechanisms.py"}>{"mechanism calculations"}</a>{", and "}<a href={"/learn-code/hyena-long-convolution-models/inspect_saved_models.py"}>{"saved-model checks"}</a>{": runnable companions for reproducing the numbers and investigating your own inputs. After running the training program, place these companions beside it and run "}<code>{"python convolution_mechanisms.py"}</code>{" or "}<code>{"python inspect_saved_models.py"}</code>{"; the mechanism companion also needs SciPy ("}<code>{"python -m pip install scipy"}</code>{")."}</li></ul></section>
</div>};
