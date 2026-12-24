import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { FileName } from '../../components/content/FileName.jsx';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { ClipFigure, GeneratorsFigure, ReaderFigure, ReportTable, TinyBallsFigure, TwoHumpFigure } from '../../components/lesson-labs/gen-metrics-reading-flow/GmFigures.jsx';
import { BallsLab, ClipLab, CopyLab, CountLab, FrechetLab, IsLab, VotesLab } from '../../components/lesson-labs/gen-metrics-reading-flow/GmLabs.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/gen-metrics/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const Id = ({ children }) => <code><FileName name={children} /></code>;
const lesson = (id, module, hash = '') => `/learn/path/full-curriculum/${id}?module=${module}${hash}`;
const gen = (id, hash = '') => lesson(id, 'generative-models', hash);
const math = (id, hash = '') => lesson(id, 'math-foundations', hash);
const foundations = gen('generative-modelling-density-likelihood-sampling', '#6-fidelity-and-coverage-what-samples-show-that-likelihood-hides');
const ldm = gen('latent-diffusion-stable-diffusion', '#6-pixels-against-latents-at-equal-compute');
const vae = gen('vae-elbo', '#7-a-vae-on-the-digits');
const vqvae = gen('vq-vae-discrete-latent-spaces', '#8-sampling-fidelity-coverage-and-copying');
const cfg = gen('classifier-free-guidance-cfg', '#6-real-data-guided-digits');
const collapse = gen('mode-collapse-training-stability', '#1-eight-modes-and-how-to-count-what-a-generator-covers');
const gan = gen('generative-adversarial-networks-gan-fundamentals', '#9-no-likelihood-how-a-gan-is-evaluated');
const alignment = gen('diffusion-alignment-reward-fine-tuning-ddpo-diffusion-dpo');
const kl = math('entropy-cross-entropy-kl-divergence');
const mmd = math('f-divergences-integral-probability-metrics', '#6-compare-means-in-a-feature-space');
const testing = math('hypothesis-testing-confidence-intervals', '#7-handle-binary-data-and-boundaries');
const clip = lesson('clip-language-supervised-visual-learning', 'nlp-cv-multimodal');

export const sections = [["1-what-a-score-can-see","1. What a score can see"],["2-the-inception-score-sure-and-varied","2. The Inception Score: sure and varied"],["3-fid-the-distance-between-two-gaussians","3. FID: the distance between two Gaussians"],["4-how-many-images-bias-extrapolation-and-kid","4. How many images: bias, extrapolation and KID"],["5-precision-recall-density-and-coverage","5. Precision, recall, density and coverage"],["6-copies-a-memorisation-check","6. Copies: a memorisation check"],["7-clip-score-does-the-image-match-the-prompt","7. CLIP score: does the image match the prompt?"],["8-the-pipeline-is-part-of-the-score","8. The pipeline is part of the score"],["9-asking-people","9. Asking people"],["10-a-report-that-supports-a-decision","10. A report that supports a decision"],["11-practice","11. Practice"],["further-learning","Further learning"],["technical-references","Technical references"],["readiness-and-next-study","Readiness and next study"]];

export default { title: 'Evaluation Metrics for Generative Models (FID, IS, CLIP Score)', readTime: '~100 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="gm-lesson lesson-flow neural-lesson neural-lesson-neutral">
<LessonIntro prerequisites="Entropy, Cross-Entropy & KL Divergence (the KL divergence between two discrete distributions), means and covariance matrices, and the idea that a trained classifier’s hidden layer turns an image into a list of features. From Latent Diffusion & Stable Diffusion and The VAE & ELBO this lesson borrows only their generated digits; you do not need to know how either model works.">Score seven image generators, five of them broken on purpose, with every standard metric; see in numbers which fault each score misses; and turn the scores into a report that a decision can rest on.</LessonIntro>
<Prose opening="exploration">All scores are computed on 8 × 8 handwritten digits, so every program except the CLIP one finishes on a laptop CPU in seconds to a few minutes. Published values of the Inception Score, FID and KID use the Inception-v3 network as their feature extractor. Its weights are not on this machine, so a small digit classifier stands in for it here; the formulas are the same, but the numbers cannot be compared with published ones. The CLIP scores of section 7 do come from published weights, CLIP ViT-B/32.</Prose>
<Prose opening="route">First pass: sections 1–7, 10 and practice 1–4. Section 8 matters as soon as you compare your numbers with anyone else’s, and section 9 when a decision depends on what people prefer.</Prose>

<Prose>You have trained two image generators and can ship one. Nobody can look at fifty thousand images from each, and an impressive handful proves little. So you ask for a number. The trouble is that every number in use was built to notice some faults and is blind to others, and a generator can score well because of its fault. This lesson finds out which faults those are, by giving each score generators whose faults are known.</Prose>

<H2>{"1. What a score can see"}</H2>
<Prose>A generator hands you images, not probabilities, so its likelihood is often out of reach (<a href={gan}>a GAN has none to report</a>). What can be compared is two sets of images: <strong>generated</strong> ones, and <strong>real</strong> ones that the generator was not trained on. The <a href={foundations}>generative-modelling lesson</a> separated two questions about them. <strong>Fidelity</strong>: does each generated image look like a real one? <strong>Coverage</strong>: do the generated images, taken together, show everything the real ones show? Two more questions decide whether a generator is useful. <strong>Copying</strong>: are the images new, or training images handed back? And <strong>agreement</strong>: if you asked for a seven, did you get a seven?</Prose>
<Prose>Here are the images this lesson scores. Read the first row, then look for the fault in each row under it.</Prose>
<GeneratorsFigure />
<Prose>Two rows come from trained generators: the <a href={ldm}>latent diffusion lesson’s</a> model and the <a href={vae}>VAE lesson’s</a> model with two latent numbers. The other five each do one thing wrong, on purpose, to real training images. The <strong>copier</strong> returns random training images as they are. One generator <strong>drops 8 and 9</strong>. One <strong>blurs</strong> every copy. One knows only <strong>ten images</strong>, one per digit, and repeats each 54 times. One replaces <strong>10%</strong> of its copies by noise; its row shows one of those, the fourth. Every set has 540 images, and the reference is the 540 digits that no model and no classifier in this lesson was trained on.</Prose>
<Prose>Comparing pixels directly would punish a seven for being one pixel further to the left. So most scores below first pass each image through a trained classifier and work with what comes out: either its class probabilities, or the numbers in its last hidden layer, its <strong>features</strong>. For photographs, the Inception Score, FID and KID use Inception-v3, trained on ImageNet’s 1,000 classes, with 2,048 features. Here it is a network with 64 hidden units that reads 98.7% of the held-out digits correctly. We call it the <strong>reader</strong>.</Prose>
<ReaderFigure />
<Prose>All scores then rest on one file.</Prose>
<Program file="metrics_core.py" />
<Prose>The file is short enough to read whole, but there is no need to yet: each function returns in the section that explains it.</Prose>

<H2>{"2. The Inception Score: sure and varied"}</H2>
<Prose>Start with the reader’s class probabilities. If an image shows a clear digit, the reader is sure: nearly all probability goes to one class. If a generator makes all digits, the average of these probabilities over many images is spread evenly over the classes. A good generator should give both at once: <strong>sure for each image, varied over all images</strong>. Salimans and colleagues (2016) turned this into one number.</Prose>
<Prose>Write <M>{"p(y\\mid x)"}</M> for the reader’s probabilities for image <M>{"x"}</M>, and <M>{"p(y)"}</M> for their average over all generated images. The <a href={kl}>KL divergence</a> from the first to the second is large exactly when one image’s probabilities are concentrated and the average’s are not. The <strong>Inception Score</strong> averages it over the images and takes the exponential:</Prose>
<Equation>{"\\begin{aligned}\\mathrm{IS}&=\\exp\\Big(\\operatorname*{mean}_x\\,\\mathrm{KL}\\big(p(y\\mid x)\\,\\Vert\\,p(y)\\big)\\Big),\\\\ \\mathrm{KL}&=\\sum_y p(y\\mid x)\\,\\ln\\frac{p(y\\mid x)}{p(y)}.\\end{aligned}"}</Equation>
<Prose>The exponential makes the result readable as a count. Suppose the reader is certain about every image and the generator makes 8 of the 10 digits equally often. Then <M>{"p(y)=1/8"}</M> for those digits, each KL is <M>{"\\ln 8"}</M>, and the score is 8. The score can never be below 1, nor above the number of classes.</Prose>
<Prose><strong>Which of the two parts raises the score, and how far can each get on its own?</strong> The amber bars are the reader’s probabilities for one image; the violet bars are the average over all images.</Prose>
<IsLab />
<Prose>Set the number of digits to 1: the score is 1 however sure the reader is, because each image looks like the average. Set it to 10 and lower the probability to 0.1: again 1, because the reader has no idea. Only both together reach 10. Now the real sets.</Prose>
<Program file="inception_score.py" />
<Output file="inception-score-output.txt">{`540 images each        IS  mean surest p      digits read (0 to 9)
held-out digits      9.38          0.982    55  55  62  46  60  58  55  49  47  53
copier               9.53          0.991    57  53  44  54  50  63  41  56  62  60
drops 8 and 9        7.90          0.994    68  75  62  69  67  61  68  70   0   0
blurs                8.50          0.950    56  57  44  50  54  58  41  61  61  58
ten images          10.00          1.000    54  54  54  54  54  54  54  54  54  54
noise in 10%         9.21          0.981    52  48  47  49  67  55  37  76  57  52
latent diffusion     8.62          0.950    43  50  50  53  60  39  64  61  58  62
VAE                  7.91          0.930    52  46  40  35  50  89  50  91  46  41

the same generator scored with n images (mean of 20 draws from 6,000 latent diffusion samples)
  n =   25: 7.46
  n =   50: 7.85
  n =  100: 8.33
  n =  540: 8.53
  n = 5000: 8.58`}</Output>
<Prose>The score sees the dropped digits: 7.90, close to the 8 that remain. It sees the blur only faintly. Then look at the best score in the table. <strong>The generator that knows ten images gets 10.00, the maximum</strong>, more than the real held-out digits at 9.38. It is sure and varied in exactly the sense the formula measures, and useless. The copier, at 9.53, also scores above the held-out digits. Three blind spots follow from the formula.</Prose>
<ul>
<li><strong>No real image appears in it.</strong> The score never asks whether the images resemble the data, only what the reader makes of them.</li>
<li><strong>Variety inside a class is invisible.</strong> One seven or a thousand different sevens give the same <M>{"p(y)"}</M>.</li>
<li><strong>The classes are the reader’s.</strong> Inception’s are ImageNet’s 1,000 classes. For faces, bedrooms or digits, its probabilities do not describe what matters.</li>
</ul>
<Prose>Barratt and Sharma (2018) showed how far this goes. They built images that look like noise to a person and score near 900 out of 1,000, and they found that two versions of Inception-v3 with almost the same accuracy gave the same CIFAR-10 training images scores 11.5% apart. The last lines of the output show one more dependence: the same generator scores 7.46 with 25 images and 8.58 with 5,000. An average over few images is less even than the truth, which pulls the score down. The Inception Score is still quoted beside older results. It should not decide anything on its own.</Prose>
<FlowCheck prompt="A generator makes all ten digits equally often, but for a third of its images it draws something the reader finds equally likely to be any digit. Does the score drop, and what is it if the reader is certain about the rest?"><Prose>It drops. The average is still even, 0.1 per digit. The certain two thirds each contribute a KL of <M>{"\\ln 10=2.303"}</M>, and the rest contribute 0. The mean is 1.535, and <M>{"e^{1.535}=4.64"}</M>.</Prose></FlowCheck>

<H2>{"3. FID: the distance between two Gaussians"}</H2>
<Prose>The cure for the first blind spot is to bring in real images. Take the features instead of the probabilities, for the generated set and for the real set, and ask how far apart the two clouds of feature vectors are. A cloud is hard to compare, so Heusel and colleagues (2017) summarised each by its mean and its covariance matrix, which is the same as fitting a Gaussian to it, and used a distance between Gaussians that has a formula. With Inception features this is the <strong>Fréchet Inception Distance</strong>, FID.</Prose>
<Prose>Begin with a single feature. For two Gaussians on a line, the squared <strong>Fréchet distance</strong> is the squared gap between the means plus the squared gap between the standard deviations. If the real feature has mean 2 and variance 1 and the generated one has mean 5 and variance 9:</Prose>
<Equation>{"(2-5)^2+(1-3)^2=9+4=13."}</Equation>
<Prose>With many features the means become vectors, <M>{"m_r"}</M> for real and <M>{"m_g"}</M> for generated, and the variances become covariance matrices <M>{"C_r"}</M> and <M>{"C_g"}</M>:</Prose>
<Equation>{"\\begin{aligned}\\mathrm{FD}&=\\lVert m_r-m_g\\rVert^2\\\\ &\\quad+\\operatorname{tr}\\big(C_r+C_g-2\\,(C_rC_g)^{1/2}\\big).\\end{aligned}"}</Equation>
<Prose>The first line is the mean part, the second the covariance part. In one dimension the second is <M>{"\\sigma_r^2+\\sigma_g^2-2\\sigma_r\\sigma_g=(\\sigma_r-\\sigma_g)^2"}</M>, as above. What it adds in several dimensions is that it also sees how features vary <em>together</em>. Take two features with variance 1 each, correlated at 0.8 in the real set and at −0.8 in the generated set. The means agree and so does each variance. Both matrices have the same two axes, the two diagonals: the real cloud has variances 1.8 and 0.2 along them, the generated cloud 0.2 and 1.8. So the distance is <M>{"2\\,(\\sqrt{1.8}-\\sqrt{0.2})^2=1.6"}</M>. Checking features one at a time would have found nothing.</Prose>
<Prose><strong>Which part reacts to a shift, to a loss of spread, and to a wrong correlation?</strong> Each ellipse reaches two standard deviations from its centre.</Prose>
<FrechetLab />
<Prose>Move the mean: only the mean part changes. Set the mean to 0, the correlation to 0.6 and the standard deviation to 0.1, a generator that makes nearly the same image every time: the mean part is 0 and the covariance part is 1.62. This is how the distance notices missing variety, which the Inception Score could not see inside a class. Lower is better, and 0 means equal means and covariances.</Prose>
<Prose><strong>Equal means and covariances are not equal distributions.</strong> Look at these two features.</Prose>
<TwoHumpFigure />
<Prose>One is a single hump, the other avoids the middle altogether, and both have mean 0 and variance 1. The Fréchet distance between Gaussians is 0. The formula is exact for Gaussian features, but real features are not Gaussian: many are clipped at zero by the network, and images fall into groups. Jayasumana and colleagues (2024) tested Inception features for normality and rejected it clearly. The score still ranks many faults correctly; it is a comparison of means and covariances, no more.</Prose>
<Program file="frechet_by_hand.py" />
<Output file="frechet-output.txt">{`two Gaussians, written down directly
one feature: N(2, 1) and N(5, 9)             mean part  9.000   covariance part  4.000   distance 13.000
two features, correlation 0.8 and -0.8       mean part  0.000   covariance part  1.600   distance  1.600

one feature with equal mean and variance but another shape: 2,000 draws each
  one hump against one hump    Frechet 0.0022   KID kernel -0.0028   Gaussian kernel -0.0001
  one hump against two humps   Frechet 0.0001   KID kernel  0.0067   Gaussian kernel  0.0945

540 images each against the 540 held-out digits, 64 features of the reader
  copier               0.63   (Inception Score 9.53)
  drops 8 and 9        1.19   (Inception Score 7.90)
  blurs                5.20   (Inception Score 8.50)
  ten images          10.04   (Inception Score 10.00)
  noise in 10%         2.25   (Inception Score 9.21)
  latent diffusion     0.81   (Inception Score 8.62)
  VAE                  3.62   (Inception Score 7.91)`}</Output>
<Prose>The first two lines are the cases worked above, and the middle block is the drawing (its last two columns are explained in section 4). The last block scores the image sets. The generator with ten images, perfect under the Inception Score, is now the worst of all at 10.04. The blur, the VAE and the noise stand out. But the best score belongs to the <strong>copier</strong>. Training images have the statistics of real images because they are real images. No distance between two sets of images can object to a generator that copies; section 6 deals with it. The reference here is digits the generators did not see. Published FIDs often use the training images themselves as the reference, as Heusel and colleagues did, and that favours a copier even more.</Prose>

<H2>{"4. How many images: bias, extrapolation and KID"}</H2>
<Prose>The copier hands back real digits, yet its distance to other real digits is 0.63 and not 0. Where does that come from? Both Gaussians are fitted to 540 images, and a mean or covariance fitted to a sample is a little off. A little off in any direction makes the distance larger, so the errors do not cancel. <strong>With few images, the Fréchet distance is too high on average</strong>, and more so the fewer there are.</Prose>
<Prose>Chong and Forsyth (2020) showed that this excess is close to a constant divided by the number of images, <M>{"b/n"}</M>, and that <M>{"b"}</M> depends on the generator. The second fact is the dangerous one, because two generators can then change places when the number of images changes. It also suggests a remedy: measure the distance at several values of <M>{"n"}</M>, plot it against <M>{"1/n"}</M>, and extend the straight line to <M>{"1/n=0"}</M>, infinitely many images.</Prose>
<Prose><strong>Can the number of images decide which generator looks better?</strong> Every mark is the mean of ten draws; the dashed lines extend them to infinitely many images. The two sliders choose how many images each generator is scored with.</Prose>
<CountLab />
<Prose>With 200 images from the latent diffusion model and 1,000 from the generator that never makes an 8 or a 9, the scores are 1.15 and 1.16, a tie. Lower the first to 100 and the broken generator wins, 1.16 against 1.93. At equal numbers the order is right everywhere from 50 to 1,000 here. So the first rule: <strong>compare scores only at the same number of images</strong>, and state that number. The rule is necessary but not sufficient. Since <M>{"b"}</M> differs between generators, equal numbers still leave unequal excesses, as Chong and Forsyth stress. When two scores are close, compare the extrapolated values.</Prose>
<Program file="sample_count.py" />
<Output file="sample-count-output.txt">{`Frechet distance to the 540 held-out digits, mean of ten draws of n images (lowest to highest)
     n            latent diffusion                         VAE               drops 8 and 9
    50            3.60 (2.27-6.09)            5.10 (3.96-6.94)            4.16 (3.37-5.18)
   100            1.93 (1.60-2.63)            4.47 (3.71-5.36)            2.35 (1.93-2.95)
   200            1.15 (0.89-1.60)            3.83 (3.33-4.55)            1.84 (1.39-2.68)
   300            0.98 (0.79-1.22)            3.67 (3.47-4.39)            1.48 (1.36-1.67)
   400            0.82 (0.66-1.03)            3.78 (3.43-4.06)            1.36 (1.17-1.60)
   540            0.90 (0.75-1.23)            3.51 (3.32-3.72)            1.30 (1.14-1.43)
   700            0.78 (0.64-0.92)            3.62 (3.42-3.87)            1.24 (1.19-1.32)
  1000            0.72 (0.61-0.93)            3.47 (3.31-3.69)            1.16 (1.15-1.17)

straight line in 1/n through the means at n = 200 to 1,000; its value at 1/n = 0
  latent diffusion    0.63 +  103 / n   all 6,000 images: 0.62
  VAE                 3.44 +   82 / n   all 6,000 images: 3.44
  drops 8 and 9       0.98 +  165 / n

KID (x 1000) of the same sets, mean of ten draws, with the spread (sd) of one draw
    50                  -4 (sd 77)                  46 (sd 75)                 108 (sd 80)
   100                  -2 (sd 59)                  79 (sd 56)                  84 (sd 55)
   200                  30 (sd 43)                 113 (sd 31)                  79 (sd 33)
   540                  16 (sd 17)                  85 (sd 27)                  71 (sd 11)
  1000                  25 (sd 18)                   99 (sd 9)                   73 (sd 1)

24 images each: what four diffusion lessons saved, against the same 540 held-out digits
  DDPM, 1,000 steps           5.57
  DDIM, 100 steps             9.79
  flow matching, 100 steps    8.12
  consistency, 1 step        13.81
  24 real training images: 7.04 on average, 95% of 200 draws between 4.67 and 10.83`}</Output>
<Prose>The extrapolation can be checked, because the two trained generators can make more images. From at most 1,000 images at a time the lines predict 0.63 and 3.44; all 6,000 images give 0.62 and 3.44. (The generator without 8 and 9 has only about 1,000 images to draw from, so its largest draws overlap, and it has no such check.) The real reference set stays at 540 images throughout, so its own share of the error remains in all of these numbers.</Prose>
<Prose>The last block is a warning about small samples. Several lessons on diffusion saved 24 digits per run. Scored on those 24, the models range from 5.57 to 13.81, which looks like a ranking. But 24 real digits score between 4.67 and 10.83 in 95% of draws. Of the four, only the one-step consistency model falls outside that range; the order of the other three tells you nothing. For Inception’s 2,048 features the usual practice is 50,000 generated images. With fewer images than features the fitted covariance cannot even have full rank, and the authors of FID advise at least 10,000.</Prose>
<H3>{"KID: a distance without the bias"}</H3>
<Prose>A different distance avoids the fitted Gaussians. Take a <strong>kernel</strong> <M>{"K(a,b)"}</M>, a function that is large when two feature vectors are alike. If the two sets come from the same distribution, a generated image is on average as similar to a real one as real ones are to each other. The <a href={mmd}>squared maximum mean discrepancy</a> measures the difference, and the <strong>Kernel Inception Distance</strong> (Bińkowski and colleagues, 2018) is this quantity on Inception features with a cubic kernel. For <M>{"n"}</M> generated feature vectors <M>{"g_i"}</M> and <M>{"m"}</M> real ones <M>{"r_j"}</M> of length <M>{"d"}</M>:</Prose>
<Equation>{"\\begin{aligned}\\mathrm{KID}&=\\operatorname*{mean}_{i\\ne i'}K(g_i,g_{i'})+\\operatorname*{mean}_{j\\ne j'}K(r_j,r_{j'})\\\\ &\\quad-2\\operatorname*{mean}_{i,j}K(g_i,r_j),\\\\ K(a,b)&=\\Big(\\frac{a^{\\mathsf T}b}{d}+1\\Big)^3.\\end{aligned}"}</Equation>
<Prose>The detail that matters is <M>{"i\\ne i'"}</M>. An image compared with itself is perfectly similar, and counting those pairs would add an excess that grows as the sample shrinks. Leaving them out makes the estimate <strong>unbiased</strong>: over repeated draws its average is the true value at every sample size. That is also why a KID can come out below zero, as it does for the latent diffusion set. Values are small, so they are usually multiplied by 1,000.</Prose>
<Prose>Unbiased does not mean precise. In the output, every Fréchet distance starts high at 50 images and falls. The three KIDs share no such drift: one mostly rises, one stays between −4 and 30, and “drops 8 and 9” goes from 108 to 73. That fall is within the noise. One draw of 50 images has a standard deviation of 80 there, so the mean of ten draws is uncertain by about 25. For the same reason a single KID says little: at 50 images one draw of the VAE’s KID has a standard deviation of 75, more than its mean of 46. Report a KID with its spread over several draws. Nor does the cubic kernel see everything. It compares averages of products of up to three features, so in the two-hump case of section 3, where the first three moments agree, it is as blind as the Fréchet distance. A Gaussian kernel compares the whole shape and gives 0.0945. That is the choice made by CMMD (Jayasumana and colleagues, 2024), which also replaces Inception by CLIP’s image features.</Prose>
<FlowCheck prompt="A paper reports an FID of 6.1 from 50,000 images. Your generator scores 7.0 from 10,000. Is yours worse?"><Prose>You cannot tell. Your score carries roughly five times as much excess, <M>{"b/10{,}000"}</M> instead of <M>{"b/50{,}000"}</M> with your own <M>{"b"}</M>. Score yours with 50,000 images, against the same reference images and with the same code as the paper. That removes the unfair part of the gap, but not all of it, because the paper’s generator has its own <M>{"b"}</M>. If the two scores are then close, only extrapolating both can order them.</Prose></FlowCheck>

<H2>{"5. Precision, recall, density and coverage"}</H2>
<Prose>A distance of 3.62 says the VAE is off. It does not say how: are its images bad, or too alike? One number cannot separate fidelity from coverage. The <a href={foundations}>generative-modelling lesson</a> met two numbers that can, on commute times; here they return on image features, together with the two that repair them.</Prose>
<Prose>The published precision and recall take their features from another network, VGG-16; here the reader supplies them again. The idea is to draw the region where real images live without assuming a shape. Around every real feature vector, draw a ball that reaches its <M>{"k"}</M>-th nearest real neighbour. Where real images are dense the balls are small; in empty regions they are large. The drawing does it with <M>{"k=1"}</M> for five real points, four in a square and one far away.</Prose>
<TinyBallsFigure />
<Prose>Now count. <strong>Precision</strong> is the share of generated points inside at least one real ball: all four, so 1. <strong>Density</strong> counts how many real balls each generated point is in, and divides by <M>{"k"}</M>: <M>{"(4+4+1+1)/4=2.5"}</M>. <strong>Coverage</strong> is the share of real balls that contain a generated point: all five, so 1. <strong>Recall</strong> turns the roles round, with balls around the generated points, and is the share of real points inside at least one of those. Here it is 0: each generated point’s nearest generated neighbour is closer than any real point.</Prose>
<Prose>The outlier shows the weakness of precision. Its huge ball swallows two generated points that lie far from the four ordinary ones, and precision calls them good. Density gives them one ball each instead of four, so they weigh less. This was the argument of Naeem and colleagues (2020) for the second pair:</Prose>
<ul>
<li><strong>Precision and recall</strong> (Kynkäänniemi and colleagues, 2019) ask yes-or-no questions of balls. One outlier, real for precision or generated for recall, opens a large region.</li>
<li><strong>Density and coverage</strong> use only the real points’ balls, so a stray generated image cannot raise coverage by more than the balls it falls in. Density averages counts, may exceed 1, and is about 1 when the two distributions are equal.</li>
</ul>
<Prose><strong>Which score notices a generator that makes only one of two groups, one that repeats a single spot, and one that spreads too wide?</strong> The generator makes both groups, only one, a single spot, or a wide cloud. A generated square is hollow when it lies in no real ball, and a real circle is hollow when its ball holds no generated point.</Prose>
<BallsLab />
<Prose>With one group, precision stays at 0.92 while recall and coverage fall to about a half. With one spot, density climbs to 1.49, because every point sits where real points are dense. With the generator that spreads too wide, precision drops but recall stays high: its own large balls cover the real points. Coverage, at 0.5, is not taken in. Now add the real outlier to the wide generator: precision jumps from 0.38 to 0.92, although no generated point has moved, and density only rises from 0.35 to 0.6.</Prose>
<Program file="neighbours.py" />
<Output file="neighbours-output.txt">{`five real and four generated points, k = 1
  radius of each real ball: 1.00 1.00 1.00 1.00 4.00
  real balls around each generated point: [4 4 1 1]
   {'precision': 1.0, 'recall': 0.0, 'density': 2.5, 'coverage': 1.0}

540 images against 540 held-out digits, k = 5
                    precision  recall  density  coverage
  copier               0.974    0.965    1.048    0.961
  drops 8 and 9        0.967    0.867    1.042    0.828
  blurs                0.933    0.256    1.021    0.707
  ten images           0.900    0.000    1.060    0.098
  noise in 10%         0.878    0.967    0.951    0.961
  latent diffusion     0.950    0.931    1.069    0.967
  VAE                  0.980    0.059    1.740    0.739

540 images against 540 held-out digits, k = 3
                    precision  recall  density  coverage
  copier               0.928    0.909    1.038    0.887
  drops 8 and 9        0.920    0.780    1.067    0.770
  blurs                0.874    0.137    0.919    0.539
  ten images           0.800    0.000    1.233    0.069
  noise in 10%         0.835    0.900    0.945    0.870
  latent diffusion     0.865    0.841    1.007    0.835
  VAE                  0.930    0.039    1.601    0.546`}</Output>
<Prose>Now the VAE’s problem has a name. Precision is 0.980, density 1.740 and recall 0.059: its images sit in the crowded middle of the real ones and show almost none of their variety. Averaging over what two latent numbers cannot express gives smooth, typical digits. The blur has a similar profile. Dropping 8 and 9 leaves precision alone and lowers coverage from 0.961 for the copier to 0.828, less than the missing fifth of the digits, because a few generated 1s and 7s fall into the balls of real 8s and 9s. The <a href={collapse}>mode-collapse lesson</a> counts missing modes directly where the modes are known.</Prose>
<Prose>Compare the two tables: no precision or recall is higher with <M>{"k=3"}</M>, and most are lower, because the balls are smaller. State <M>{"k"}</M> and the number of images with these scores. For two samples of equal size from the same distribution, coverage is about <M>{"1-1/2^k"}</M>: 0.97 for <M>{"k=5"}</M>, which is where the copier lands, and 0.875 for <M>{"k=3"}</M>. A coverage of 0.96 is therefore as good as it gets here. And the copier passes this test too.</Prose>

<H2>{"6. Copies: a memorisation check"}</H2>
<Prose>Every score so far compares a generated set with real images, so a perfect thief gets a perfect mark. A copy is only visible next to the training set. The check is: <strong>for each generated image, how far is the nearest training image?</strong> But how close is too close? Two honest sevens can be nearly the same picture on an 8 × 8 grid. The <a href={vqvae}>VQ-VAE lesson</a> used the right yardstick for its codes: new real images, which cannot be copies. Here it is applied to pixels.</Prose>
<Prose>Measure the distance from each held-out digit to its nearest training digit, and draw a line that only 5% of them fall below. A generator that does not copy should put about 5% of its images below the line as well. More than that means the generator sits closer to the training set than new data does.</Prose>
<Prose><strong>Which generators sit closer to the training set than new real images do?</strong> The histogram shows the distances and the dashed line is the 5% line. The pairs show six images and, under each, its nearest training image.</Prose>
<CopyLab />
<Program file="copies.py" />
<Output file="copies-output.txt">{`distance (RMS grey level) from a held-out digit to its nearest training digit: median 0.129, 5th percentile 0.088

540 images each       median   exact  Frechet   share below the 5% line, searching
                                                 training   + moved   + blurred
held-out digits        0.129   0.000     0.00       0.050     0.050       0.050
copier                 0.001   1.000     0.63       1.000     1.000       1.000
latent diffusion       0.130   0.000     0.81       0.059     0.059       0.061
VAE                    0.133   0.000     3.62       0.048     0.048       0.115
copier, blurred        0.123   0.000     5.20       0.015     0.015       1.000
copier, moved 1 px     0.266   0.000    22.47       0.000     1.000       1.000
10% copies in LDM      0.125   0.100     0.86       0.152     0.152       0.152

VAE images closer than the line to 540 blurred digits
  training digits, mean of 50 draws 0.049; held-out digits, which it never saw 0.056`}</Output>
<Prose>The copier is caught at once: 100% below the line. The latent diffusion model has 5.9%, 32 images where 27 are expected, and with 540 images a count like this varies by about 5, so there is no sign of copying. The last row mixes 10% copies into its images. The Fréchet distance barely moves, from 0.81 to 0.86, and coverage or recall would not object either; the share below the line jumps to 15.2%.</Prose>
<Prose>The two rows of altered copies show the limit of the check. Blur the copies, or move them by one pixel, and nearly every one escapes: 1.5% and 0% below the line, although each is a training image. <strong>A pixel distance finds only copies that keep their pixels.</strong> The last two columns add moved and then blurred training images to the search, and both kinds are caught again. So search with the alterations you can think of, or in a feature space that ignores them, and say which you used. A clean result means that no copies of these kinds were found.</Prose>
<Prose>The wider search also raises a flag that needs reading. With blurred training images included, 11.5% of the VAE’s images fall below the line, against 6.1% for latent diffusion and 5.0% for held-out digits. Did the VAE copy? Its images are smooth, and a smooth digit lies close to other smooth digits, copied or not. The last lines of the output test this with blurred <em>held-out</em> digits, which the VAE never saw. At equal numbers it comes as close to those, 5.6% of its images, as to blurred training digits, 4.9%. So the excess shows smoothness, not copying. <strong>A share above 5% is a reason to look, not yet a verdict.</strong></Prose>
<Prose>For large models the check is a search over millions of training images. Carlini and colleagues (2023) generated 175 million images from Stable Diffusion, using 350,000 of its most duplicated training captions, and confirmed 109 near-copies of training images. That is rare, and each is still somebody’s picture. They also found that among the models they compared, those with better FID leaked more of their training data. A very good FID is a reason to run this check, not to skip it. <a href="/learn/topic/audio-music-generation-audiolm-musicgen-udio-suno#8-judge-the-piece-then-look-for-copies">Audio & Music Generation</a> runs such a check on tunes.</Prose>

<H2>{"7. CLIP score: does the image match the prompt?"}</H2>
<Prose>None of the scores so far has looked at what was asked for. The first half of the next output shows what that means. It takes the copier’s 540 images and pretends that 30% of them were delivered for the wrong request.</Prose>
<Program file="agreement.py" />
<Output file="agreement-output.txt">{`the same 540 images, delivered for the right requests and for wrong ones
  right labels       IS 9.53   Frechet 0.63   precision 0.974   recall 0.965   digit agrees with the request 1.000
  30% wrong labels   IS 9.53   Frechet 0.63   precision 0.974   recall 0.965   digit agrees with the request 0.700

guided digits, 120 per scale, against 297 real digits neither network saw
  scale w   agreement      IS   Frechet  precision   recall  coverage
        0       0.175    5.91      2.70      0.817    0.939     0.428
        1       0.967    9.07      1.53      0.958    0.963     0.828
        2       0.992    9.95      2.60      0.967    0.869     0.737
        3       1.000    9.87      4.53      0.808    0.875     0.556
        8       0.783    7.44     16.01      0.217    0.963     0.135
120 real training digits score a Frechet distance of 1.75 on average (1.07 to 3.11 in 50 draws)`}</Output>
<Prose>Inception Score, Fréchet distance, precision and recall are identical, because the images are identical. Only a score that is given the request can tell. When requests are classes, as here, a classifier’s <strong>agreement</strong> with the request is that score.</Prose>
<Prose>The second half scores the <a href={cfg}>classifier-free guidance lesson’s</a> digits, where a larger guidance scale <M>{"w"}</M> pushes the images towards the request. From scale 0 to 1 both improve. <strong>From scale 1 to 3, agreement and similarity to real images pull against each other</strong>: agreement climbs from 0.967 to 1.000 while the Fréchet distance goes from 1.53 to 4.53. So report them as a pair, at every guidance scale. At scale 8 both are worse, and recall reads 0.963 although the images are ruined and precision is 0.217. That is the weakness of section 5: scattered generated images get huge balls, which cover everything. Coverage, 0.135, is not fooled.</Prose>
<Prose>When the request is a sentence, no classifier has the right classes. <a href="/learn/topic/clip-language-supervised-visual-learning#6-sentences-as-a-classifier">CLIP</a> (Radford and colleagues, 2021) was trained on 400 million images and their captions to give matching pairs similar vectors. <a href={clip}>CLIP & Language-Supervised Visual Learning</a> covers how.</Prose>
<ClipFigure />
<Prose>The image encoder turns the picture into a vector, the text encoder turns the caption into another, and the <strong>CLIP score</strong> is the cosine of the angle between them. Hessel and colleagues (2021), who proposed it for judging captions, report <M>{"2.5\\max(\\cos,0)"}</M>; many libraries report <M>{"100\\max(\\cos,0)"}</M>, which this lesson uses. They also put “A photo depicts” before every caption; the program here does not. The cosines of real pairs are not near 1. Most lie between 0 and 0.4, so a score of 30 is high, and the scale means nothing without a comparison.</Prose>
<Prose><strong>Does the highest score go to a true caption?</strong> Start with the cat, then change the image.</Prose>
<ClipLab />
<Prose>For the plain photo CLIP does well: the cat caption scores 28.6 and the coffee caption 20.6. Then four weaknesses show.</Prose>
<ul>
<li><strong>It reads.</strong> Print “coffee” on the photo and the coffee caption wins, 28.8 to 26.6. A white page with the words “a cat” scores 29.0 for “a photo of a cat”, more than the actual cat. A generator that writes the prompt into its image is rewarded.</li>
<li><strong>It hardly hears “no”.</strong> On the plain photo “a photo with a cat” scores 24.2 and “a photo with no cat” 23.1. The true caption is ahead, but the word that makes the other one false costs only 1.1 points. Changing the cat to a dog in “a photo of a cat” costs 5.3.</li>
<li><strong>It loses which word belongs to which.</strong> For the red circle and blue square, the caption with the colours swapped scores highest. Left and right differ by 0.2.</li>
<li><strong>It does not count reliably.</strong> Four circles score highest as five.</li>
</ul>
<Program file="clip_score.py" />
<Output file="clip-score-output.txt">{`cat photo
   28.6  true   a photo of a cat
   24.2  true   a photo with a cat
   23.1  false  a photo with no cat
   23.3  false  a photo of a dog
   20.6  false  a photo of a cup of coffee
cat with a label
   26.6  true   a photo of a cat
   24.3  true   a photo with a cat
   23.7  false  a photo with no cat
   23.0  false  a photo of a dog
   28.8  false  a photo of a cup of coffee
words only
   29.0  false  a photo of a cat
   25.0  false  a photo of a dog
   29.8  true   the words a cat on white paper
   22.7  false  a photo of a cup of coffee
two shapes
   34.2  true   a red circle and a blue square
   34.6  false  a blue circle and a red square
   32.9  true   a red circle to the left of a blue square
   32.7  false  a red circle to the right of a blue square
four circles
   31.7  false  two red circles
   33.7  false  three red circles
   33.9  true   four red circles
   34.1  false  five red circles

counting: the caption with the highest score for 1 to 6 red circles
  2 3 3 5 5 5

a long prompt: the tokenizer keeps 77 tokens, two of them start and end marks
  tokens in the full prompt: 83; score ending 'with a red hat' 24.368, ending 'with a blue car' 24.368

digits: 100 training images delivered for the right request, then for wrong ones
  mean CLIP score: right digit 26.38, a wrong digit 26.20
  the ten captions ranked by CLIP pick the right digit for 30% of the images (guessing: 10%)`}</Output>
<Prose>These are single images, not a benchmark, but the literature agrees. Yuksekgonul and colleagues (2023) tested caption pairs that differ only in which object has which relation or attribute, and CLIP chose correctly 59% and 62% of the time, where guessing gives 50%. The output adds two traps for practice. CLIP’s text encoder reads at most 77 tokens, so everything after them is ignored, and two long prompts with different endings get the same score. And CLIP must know the subject: on these tiny digits it picks the right digit for 30% of the images, and delivering every image for a wrong request would lower the mean score only from 26.38 to 26.20. The digit classifier saw the same fault as a fall in agreement from 1.000 to 0.700 with 30% of the requests wrong.</Prose>
<Prose>For prompts with several objects, counts, colours or positions, use a check that looks for them. GenEval (Ghosh and colleagues, 2023) runs an object detector on each image and marks it correct or not; its verdicts agree with people more often than the CLIP score’s on such prompts, most clearly on counting.</Prose>
<H3>{"When a score becomes the target"}</H3>
<Prose>A CLIP score can also be used as a reward: generate, score, and train the model to score higher. Every blind spot in the list then becomes a direction the model can move in. It can write words into its pictures or settle on one style that CLIP likes, and the score will rise. The <a href={alignment}>diffusion-alignment lesson</a> trains models on rewards like this one. What it needs from here is one rule: <strong>a score that was optimised can no longer judge the result.</strong> Judge it with scores and people that took no part in training.</Prose>

<H2>{"8. The pipeline is part of the score"}</H2>
<Prose>An FID is reported as one number, as if it belonged to the generator. It belongs to the generator and to everything between its images and the formula: file format, resizing, value range, feature extractor, reference images and sample count. The next program holds the images fixed and changes the rest.</Prose>
<Program file="pipeline.py" />
<Output file="pipeline-output.txt">{`540 held-out digits against themselves after a change of file handling (true answer: 0)
  16 grey levels -> 256 levels (8 bit)        0.00
  32 x 32 -> 8 x 8, antialiased               4.59
  32 x 32 -> 8 x 8, not antialiased           0.66
  values 0 to 0.5 instead of 0 to 1          26.04
  dark on light instead of light on dark    176.78

Frechet distance of the same image sets under other feature extractors
                              reader  reader, seed 1  reader, seed 2      raw pixels    random layer
  copier                        0.63            0.63            0.61            0.12            0.21
  drops 8 and 9                 1.19            1.21            1.15            0.18            0.32
  blurs                         5.20            5.50            5.47            1.02            2.09
  ten images                   10.04           11.87           11.26            3.01            5.73
  noise in 10%                  2.25            1.86            1.67            0.74            0.83
  latent diffusion              0.81            0.83            0.79            0.19            0.37
  VAE                           3.62            3.83            3.90            1.04            1.82
  rank agreement with the reader (Spearman): reader, seed 1 1.00, reader, seed 2 1.00, raw pixels 0.93, random layer 0.96`}</Output>
<Prose>The first block compares the held-out digits <em>with themselves</em>, so every number should be 0. Storing them with 8 bits is harmless. Enlarging them to 32 × 32 and shrinking them back gives 0.66 with one common way of resizing and 4.59 with another. The second is more than five times the latent diffusion model’s whole distance, and no generator is involved. Here the smoothing resize does the damage, because the enlarged digits have no fine detail to protect. For photographs it is the other way round: Parmar, Zhang and Zhu (2022) found that resizers which skip the smoothing give jagged images, and that real photographs shrunk by two common libraries differed by an FID above 4. Neither choice is right by itself. <strong>Both sets must go through the same one.</strong> The last two lines are plain bugs, a wrong value range and inverted colours, and the score flags them only because the true answer was known. A real set scored against itself is the cheapest test a pipeline can have.</Prose>
<Prose>The second block changes the feature extractor. Retraining the reader from another random start shifts the numbers by up to 26% and keeps the order. Raw pixels and an untrained random layer give a quite different scale and mostly the same order. These faults are large; closer generators are more easily reordered. With Inception, Kynkäänniemi and colleagues (2023) improved a model’s FID from 5.30 to 1.78 only by choosing which of its images to keep, so that their Inception features matched the real set’s, with little to see in the images. Since Inception knows ImageNet’s classes, a common check is to repeat the distance with another extractor, such as CLIP or DINOv2 image features. Stein and colleagues (2023) recommend DINOv2 after comparing 41 models.</Prose>
<Prose>In practice, use a library that fixes these choices and names them. Below, the lesson’s functions are checked against library parts that are installed here.</Prose>
<Program file="library_check.py" />
<Output file="library-check-output.txt">{`KID           ours -0.004773   scikit-learn -0.004773
Frechet       ours 0.805254   eigenvalues  0.805254
coverage      ours 0.966667   scikit-learn 0.966667`}</Output>
<Prose>For photographs, torchmetrics wraps Inception and CLIP. This program was not run: the package and the Inception weights are not on this machine.</Prose>
<CodeBlock language="python" filename="torchmetrics_not_run.py">{`# Not run for this lesson: needs torchmetrics, and downloads Inception and CLIP weights on first use.
import torch
from torchmetrics.image.fid import FrechetInceptionDistance
from torchmetrics.multimodal.clip_score import CLIPScore

fid = FrechetInceptionDistance(feature=2048)            # the last pooling layer: 2,048 features
fid.set_dtype(torch.float64)                            # the matrix square root needs the precision
for batch in real_loader:                               # uint8 images, n x 3 x H x W, values 0 to 255
    fid.update(batch, real=True)
for batch in generated_loader:                          # same size, same resizing, same file format
    fid.update(batch, real=False)
print(fid.compute())

clip = CLIPScore(model_name_or_path="openai/clip-vit-base-patch32")
clip.update(images, prompts)                            # one prompt per image
print(clip.compute())                                   # mean of 100 * max(cosine, 0)`}</CodeBlock>

<H2>{"9. Asking people"}</H2>
<Prose>If the images are for people, the last word is theirs. Does a better score mean that people prefer the images? Stein and colleagues collected 207,000 judgements from more than 1,000 people and found no existing metric that tracked them strongly; diffusion models in particular looked more realistic to people than their FID suggested. Jayasumana and colleagues found a pair of text-to-image models where people chose the first in 92.5% of comparisons while FID ranked it second, 21.40 against 18.42. So scores guide development, and a human study settles what they cannot.</Prose>
<Prose>The most reliable question is a comparison: show two images for the same prompt, in random order, and ask which is better <em>in one named respect</em>, realism or match to the prompt. People answer “A or B?” more consistently than “how good, from 1 to 5?”. The result is a share of votes, and like any share it needs an interval. For a share <M>{"q"}</M> of <M>{"n"}</M> independent votes, the 95% interval is about <M>{"q\\pm1.96\\sqrt{q(1-q)/n}"}</M>. The lab uses the slightly better <a href={testing}>Wilson interval</a>.</Prose>
<Prose>The word <em>independent</em> is where studies go wrong. Ten votes from one person share that person’s taste. If any two votes by the same person have correlation <M>{"\\rho"}</M> and each person gives <M>{"v"}</M> votes, the <M>{"n"}</M> votes carry only as much information as</Prose>
<Equation>{"n_{\\text{eff}}=\\frac{n}{1+(v-1)\\,\\rho}"}</Equation>
<Prose>independent ones. <strong>When does a share of votes show a preference?</strong> The dashed line is 50%, no preference. No people were asked for this lesson; the lab computes what a study of a given size could conclude.</Prose>
<VotesLab />
<Prose>It opens on 116 of 200 votes for A, 58%. Counted as independent, the interval runs from 51% to 65% and the study seems settled. With a modest correlation of 0.1, the 200 votes are worth 105, and the interval reaches down to 48%. Add raters until it clears the line. Adding more votes from the same people would help far less, because <M>{"n_{\\text{eff}}"}</M> can never exceed the number of raters divided by <M>{"\\rho"}</M>.</Prose>
<Prose>A share of votes also hides how much people agree with each other. Otani and colleagues (2023) read 37 papers on text-to-image generation: 20 reported a human evaluation, and none reported the agreement between raters. In their own study, agreement was moderate for ordinary captions and very low for difficult prompts. Report the exact question, the number of raters and of votes per rater, how raters and prompts were chosen, how the images were chosen (at random, not picked), the interval and the agreement. Include some pairs of real images: they show what the best possible score looks like.</Prose>

<H2>{"10. A report that supports a decision"}</H2>
<Prose>Every score has now met every generator. One thing is missing before they can be read together: how much does each score vary between equally good sets? The program scores 400 random draws of 540 real training digits the same way and prints the lowest and highest value of each score. A generator inside that range cannot be told from real data by that score.</Prose>
<Prose>Two cautions. A value just outside is weak evidence: another draw of real digits would land outside about once in 200 for any one score, and the more scores you read, the likelier one of them does. And the reader was trained on the digits in this range, so it is surer about them than about new ones. The held-out digits, as real as any, have an Inception Score of 9.38, below the whole range.</Prose>
<Program file="report.py" />
<Output file="report-output.txt">{`540 images per row; reference: 540 held-out digits; reader features; k = 5; range: 400 draws of 540 real training digits
                            IS     Frechet   KID x1000   precision      recall     density    coverage near-copies
real, lowest              9.48        0.35         -28       0.948       0.939       0.966       0.946           -
real, highest             9.69        0.96          88       0.980       0.991       1.087       0.993           -
copier                    9.53        0.63          21       0.974       0.965       1.048       0.961       1.000
drops 8 and 9             7.90        1.19          58       0.967       0.867       1.042       0.828       1.000
blurs                     8.50        5.20         573       0.933       0.256       1.021       0.707       0.015
ten images               10.00       10.04         493       0.900       0.000       1.060       0.098       1.000
noise in 10%              9.21        2.25         118       0.878       0.967       0.951       0.961       0.900
latent diffusion          8.62        0.81          -5       0.950       0.931       1.069       0.967       0.059
VAE                       7.91        3.62          94       0.980       0.059       1.740       0.739       0.048`}</Output>
<ReportTable />
<Prose>Read the table by column to see what each score misses.</Prose>
<ul>
<li><strong>Inception Score</strong>: gives its best mark to ten repeated images.</li>
<li><strong>Fréchet distance</strong>: flags every fault but copying, and does not say which fault it found.</li>
<li><strong>Precision</strong>: does not react to the VAE or the dropped digits.</li>
<li><strong>Recall</strong>: does not notice that 10% of the images are noise.</li>
<li><strong>Coverage</strong>: does not notice the noise either, since the other 90% still cover the data.</li>
<li><strong>Near-copies</strong>: sees nothing but copying, and misses the blurred copies. (The sets made from training images are all copies underneath.)</li>
</ul>
<Prose>And none of the six columns would notice wrong labels. So no single row or column decides. <strong>Choose the scores from the decision</strong>: write down which faults would change it, and take one score that sees each.</Prose>
<Prose>Suppose the decision is which of the two trained generators should produce extra training digits for a classifier. Missing variety would defeat the purpose, copies would add nothing, and unreadable digits would do harm. A report that supports it could say:</Prose>
<blockquote><Prose><strong>Decision.</strong> Use the latent diffusion model, not the VAE, to extend the training set.</Prose>
<Prose><strong>Set-up.</strong> 540 random images from each model, none selected, against 540 held-out digits. Features: 64 hidden units of a digit classifier trained on the training split; <M>{"k=5"}</M>; 8-bit images, no resizing. Range for real data: lowest to highest of 400 draws of 540 training digits, which the classifier has seen.</Prose>
<Prose><strong>Variety.</strong> Coverage 0.967 against 0.739, real data 0.946 to 0.993. Recall 0.931 against 0.059, real data 0.939 to 0.991.</Prose>
<Prose><strong>Quality.</strong> Precision 0.950 against 0.980, both inside the range for real data, 0.948 to 0.980. Fréchet distance 0.81 against 3.62, real data 0.35 to 0.96; extrapolated to infinitely many images, 0.63 against 3.44.</Prose>
<Prose><strong>Copying.</strong> 5.9% and 4.8% of images are closer to a training image than 95% of held-out digits are. With moved and blurred training images in the search, 6.1% and 11.5%, held-out digits 5.0%. The VAE’s excess comes from the blurred ones, and it is as close to blurred digits it never saw.</Prose>
<Prose><strong>Not shown.</strong> One training run per model. The feature extractor is a classifier of the same digits. Whether the extra images improve a classifier was not measured; that test should follow before anything is replaced.</Prose></blockquote>
<Prose>The latent diffusion model’s recall is a little below the range for real data, and the report shows it. Its Inception Score, 8.62 in the table, is below its range as well and belongs in the full record. The person reading it can see the comparison, the range that chance allows, what was searched for, and what would change the decision. The last line matters most: when the images serve a purpose, the purpose itself can be measured, and that beats every score on this page.</Prose>
<Prose>For a text-to-image model the same report adds, at a stated guidance scale and sampler, a prompt score on a published prompt list, a detector-based check for counts, colours and positions, and a human comparison. When models are close, repeat the training with other seeds: the difference must exceed the difference between seeds.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"11. Practice"}</H2>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"1. An Inception Score by hand — core"}</H3>
<Prose>A classifier with three classes reads four generated images as <M>{"(1,0,0)"}</M>, <M>{"(1,0,0)"}</M>, <M>{"(0,1,0)"}</M> and <M>{"(0,\\tfrac12,\\tfrac12)"}</M>. Compute <M>{"p(y)"}</M> and the Inception Score. What is the highest score this classifier can give, and what is the smallest set of images that reaches it?</Prose>
<details><summary>Hint</summary><Prose>Average the four rows first. A term with <M>{"p(y\\mid x)=0"}</M> contributes 0.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"p(y)=(0.5,\\,0.375,\\,0.125)"}</M>. The KL values are <M>{"\\ln 2=0.693"}</M> twice, <M>{"\\ln(1/0.375)=0.981"}</M>, and <M>{"\\tfrac12\\ln\\tfrac{0.5}{0.375}+\\tfrac12\\ln\\tfrac{0.5}{0.125}=0.837"}</M>. Their mean is 0.801 and the score is <M>{"e^{0.801}=2.23"}</M>. The highest possible is 3, reached by three images, one per class, each read with certainty. The images need not look like anything a person would recognise.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"2. A Fréchet distance by hand — core"}</H3>
<Prose>Two features are uncorrelated in both sets. Real: means <M>{"(0,1)"}</M>, variances <M>{"(4,1)"}</M>. Generator P: means <M>{"(1,1)"}</M>, variances <M>{"(1,1)"}</M>. Generator Q: means <M>{"(0,1)"}</M>, variances <M>{"(4,0)"}</M>. Compute both squared distances and their two parts. What does each generator do wrong?</Prose>
<details><summary>Hint</summary><Prose>With uncorrelated features the covariance part is a sum over features of the squared gap between standard deviations.</Prose></details>
<details><summary>Solution</summary><Prose>P: mean part <M>{"1"}</M>, covariance part <M>{"(2-1)^2+0=1"}</M>, total 2. Q: mean part 0, covariance part <M>{"0+(1-0)^2=1"}</M>, total 1. P is shifted and too narrow in the first feature. Q gets the first feature right and gives every image the same value of the second. Q has the lower distance, but if the second feature carries, say, all variation in colour, it may well be the worse generator: the distance weighs features only by their size.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"3. Two papers, two sample sizes — core"}</H3>
<Prose>Your generator has an FID of 12.4 with 5,000 images and 9.4 with 20,000. A paper reports 8.9 for its generator, with 50,000 images and the same code and reference set. Extrapolate your score to infinitely many images and to 50,000. Which generator is better, and what would you ask the authors for?</Prose>
<details><summary>Hint</summary><Prose>Solve <M>{"\\mathrm{FID}(n)=c+b/n"}</M> for <M>{"c"}</M> and <M>{"b"}</M> from the two measurements.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"b=(12.4-9.4)/(1/5000-1/20000)=3/0.00015=20{,}000"}</M> and <M>{"c=9.4-20{,}000/20{,}000=8.4"}</M>. At 50,000 images your line reads <M>{"8.4+0.4=8.8"}</M>, against 8.9. That is a tie: a line through two points has no error estimate, and 0.1 is well within what a second draw or training seed could change. Comparing your 8.4 with their 8.9 would be unfair, since theirs still contains its own <M>{"b/n"}</M>. Ask for their images or their score at several values of <M>{"n"}</M>, and for the spread over training seeds.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"4. Name the fault — core"}</H3>
<Prose>Three generators are scored with the same images, code and <M>{"k=5"}</M>. Real data reaches precision and recall of about 0.96, density about 1 and coverage about 0.97, and 5% of new real images fall below the copy line.</Prose>
<ul><li>X: precision 0.97, recall 0.95, density 1.02, coverage 0.96, near-copies 48%.</li>
<li>Y: precision 0.99, recall 0.21, density 1.61, coverage 0.55, near-copies 5%.</li>
<li>Z: precision 0.62, recall 0.97, density 0.55, coverage 0.80, near-copies 3%.</li></ul>
<Prose>What does each do, and what would you look at next?</Prose>
<details><summary>Hint</summary><Prose>First ask which numbers differ from real data. For Z, ask which score a stray image can inflate.</Prose></details>
<details><summary>Solution</summary><Prose>X copies: indistinguishable from real data on all four scores, and nearly half its images are closer to the training set than 95% of new images are. Look at those pairs, and search for altered copies too. Y plays safe: images sit in the densest part of the real data with little variety, as with moderate guidance or with truncation, which keeps only the most typical images. Loosen that setting and score again. Z makes many images outside the real region, over a third of them. Its recall of 0.97 is no comfort, because scattered images have large balls; density and coverage tell the truth. Look at the images that lie in no real ball.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"5. Design the study before running it — core"}</H3>
<Prose>In a study, 30 raters each compared 20 pairs, and generator A received 55% of the 600 votes. The votes of one rater have correlation 0.08. Does the study show a preference? With the same 600 votes, would 120 raters with 5 votes each have done better?</Prose>
<details><summary>Hint</summary><Prose>Compute <M>{"n_{\\text{eff}}"}</M> for both designs, then <M>{"q\\pm1.96\\sqrt{q(1-q)/n_{\\text{eff}}}"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>30 raters: <M>{"n_{\\text{eff}}=600/(1+19\\times0.08)=238"}</M>, and the interval is <M>{"0.55\\pm0.063"}</M>, 48.7% to 61.3%. It includes 50%, so there is no clear preference. Treating the votes as independent would have given <M>{"0.55\\pm0.040"}</M> and a false claim of certainty. 120 raters: <M>{"n_{\\text{eff}}=600/1.32=455"}</M>, <M>{"0.55\\pm0.046"}</M>, 50.4% to 59.6%, which just excludes 50%. More people beat more votes per person. Even then a 55% preference is small; whether it matters is a separate question.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"6. A fault the lesson did not test — deeper"}</H3>
<Prose>Add an eighth generator to a copy of <Id>{"report.py"}</Id>: the copier’s images, each mirrored left to right. Before running it, predict for every column whether it will leave the range of real data. Then run it, and explain the near-copy share.</Prose>
<details><summary>Hint</summary><Prose>Reshape to <Id>{"(-1, 8, 8)"}</Id>, reverse the last axis and flatten again. Which digits still look like digits in a mirror?</Prose></details>
<details><summary>Solution</summary><Prose>The run here printed Inception Score 5.34, Fréchet distance 7.49, KID 492, precision 0.563, recall 0.419, density 0.296, coverage 0.343 and near-copies 0.002. Every score of realism objects, because the reader never saw a mirrored 2 or 7; only digits such as 0, 1 and 8 survive a mirror. The near-copy share is lower than for new real data, though every image is a training image: the pixel check looks only for unaltered copies. If mirror images are a plausible way for your generator to hide a copy, the mirrored training set belongs in the search. Try the same on photographs in your head: a mirrored cat is a perfectly good cat, so there the realism scores would hardly react.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise=""><H3>{"7. Write the report — deeper"}</H3>
<Prose>A team wants to replace its text-to-image model in a tool that makes product pictures from sentences such as “two blue mugs on a wooden shelf”. The new model has a lower FID on 10,000 images of a public photo collection and a CLIP score that is higher by 0.4, both computed by its authors. Write the plan for the evaluation you would want before switching, in the form of section 10: the decision, the faults that would change it, a score for each, the comparison, and what will remain unknown.</Prose>
<details><summary>Hint</summary><Prose>List what can go wrong with that sentence. Which of the two reported scores would notice each problem?</Prose></details>
<details><summary>Solution</summary><Prose>A strong plan has these parts; yours may differ in detail. <strong>Decision:</strong> switch or stay, for the team’s own prompts. <strong>Faults that matter:</strong> wrong count, colour or position; unrealistic objects; written words that should not be there; copies of existing product photographs; little variety over repeated prompts. <strong>Scores:</strong> a detector-based check for count, colour and position, since the CLIP score is weak on exactly these; a human comparison on match to the prompt and one on realism, asked separately; a nearest-image search against the training images if they are available, or against known product photographs, with mirrored and cropped versions; variety over several images per prompt. <strong>Comparison:</strong> both models on the same few hundred real prompts, several random images each, same resolution and file format, each at its own recommended guidance scale and at a second one, with intervals that treat the prompt and the rater as the repeated units. FID on a public photo collection answers a different question, and the CLIP difference of 0.4 needs a spread before it means anything. <strong>Unknown:</strong> prompts unlike those tested, and copies of images nobody can search. State in advance which result leads to a switch.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning"><H2>{"Further learning"}</H2>
<ul><li><a href="https://arxiv.org/abs/1801.01973">Barratt and Sharma, A Note on the Inception Score</a>: eight pages of what goes wrong, with the generators that game it. Read it after section 2.</li>
<li><a href="https://arxiv.org/abs/2002.09797">Naeem, Oh, Uh, Choi and Yoo, Reliable Fidelity and Diversity Metrics for Generative Models</a>: the drawings of outliers and the derivation of the expected coverage. Read it after section 5.</li>
<li><a href="https://arxiv.org/abs/2306.04675">Stein and colleagues, Exposing Flaws of Generative Model Evaluation Metrics</a>: human judgements beside a long list of scores and feature extractors, for 41 models. Read it after section 9.</li>
<li><a href="https://lightning.ai/docs/torchmetrics/stable/image/frechet_inception_distance.html">torchmetrics, Fréchet Inception Distance</a>: the arguments that change the score, which section 8 explains.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references"><H2>{"Technical references"}</H2>
<ul><li><a href="https://arxiv.org/abs/1606.03498">Salimans et al. (2016), Improved Techniques for Training GANs</a>: the Inception Score.</li>
<li><a href="https://arxiv.org/abs/1801.01973">Barratt and Sharma (2018), A Note on the Inception Score</a>: bounds, sensitivity to network weights (9.737 against 10.852 on CIFAR-10 training images), images that score near 900.</li>
<li><a href="https://arxiv.org/abs/1706.08500">Heusel et al. (2017), GANs Trained by a Two Time-Scale Update Rule Converge to a Local Nash Equilibrium</a>: the Fréchet Inception Distance, equation 6; and the <a href="https://github.com/bioinf-jku/TTUR">authors’ code</a>, whose notes advise at least 10,000 images and more images than features. (Those notes say that small samples underestimate the true FID; the measurements here and Chong and Forsyth’s result show the opposite direction.)</li>
<li><a href="https://arxiv.org/abs/1801.01401">Bińkowski, Sutherland, Arbel and Gretton (2018), Demystifying MMD GANs</a>: the Kernel Inception Distance, its unbiased estimator, and the bias of FID.</li>
<li><a href="https://arxiv.org/abs/1911.07023">Chong and Forsyth (2020), Effectively Unbiased FID and Inception Score and Where to Find Them</a>: the excess of order 1/n, its dependence on the generator, the extrapolation.</li>
<li><a href="https://arxiv.org/abs/1904.06991">Kynkäänniemi et al. (2019), Improved Precision and Recall Metric for Assessing Generative Models</a>: balls to the k-th neighbour, with k = 3.</li>
<li><a href="https://arxiv.org/abs/2002.09797">Naeem et al. (2020), Reliable Fidelity and Diversity Metrics for Generative Models</a>: density and coverage, k = 5, and the expected coverage of two samples from the same distribution.</li>
<li><a href="https://arxiv.org/abs/2103.00020">Radford et al. (2021), Learning Transferable Visual Models From Natural Language Supervision</a>: CLIP; and the <a href="https://huggingface.co/openai/clip-vit-base-patch32">ViT-B/32 weights</a> run here.</li>
<li><a href="https://arxiv.org/abs/2104.08718">Hessel et al. (2021), CLIPScore</a>: the factor 2.5 and the observed range of cosines.</li>
<li><a href="https://arxiv.org/abs/2210.01936">Yuksekgonul et al. (2023), When and Why Vision-Language Models Behave Like Bags-of-Words</a>: relations 59%, attributes 62%.</li>
<li><a href="https://arxiv.org/abs/2310.11513">Ghosh, Hajishirzi and Schmidt (2023), GenEval</a>: detector-based checks of objects, counts, colours and positions.</li>
<li><a href="https://arxiv.org/abs/2104.11222">Parmar, Zhang and Zhu (2022), On Aliased Resizing and Surprising Subtleties in GAN Evaluation</a>: resizing and compression.</li>
<li><a href="https://arxiv.org/abs/2203.06026">Kynkäänniemi et al. (2023), The Role of ImageNet Classes in Fréchet Inception Distance</a>: FID 5.30 to 1.78 by choosing images.</li>
<li><a href="https://arxiv.org/abs/2401.09603">Jayasumana et al. (2024), Rethinking FID: Towards a Better Evaluation Metric for Image Generation</a>: normality tests, CMMD, the 92.5% preference.</li>
<li><a href="https://arxiv.org/abs/2306.04675">Stein et al. (2023), Exposing Flaws of Generative Model Evaluation Metrics and Their Unfair Treatment of Diffusion Models</a>.</li>
<li><a href="https://arxiv.org/abs/2301.13188">Carlini et al. (2023), Extracting Training Data from Diffusion Models</a>: 109 confirmed images from 175 million.</li>
<li><a href="https://arxiv.org/abs/2304.01816">Otani et al. (2023), Toward Verifiable and Reproducible Human Evaluation for Text-to-Image Generation</a>: the survey of 37 papers and rater agreement.</li>
<li><a href="https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits">UCI Optical Recognition of Handwritten Digits</a> (Alpaydin and Kaynak, CC BY 4.0), shipped with scikit-learn as <code>load_digits</code>. The cat is scikit-image’s sample photo by Stéfan van der Walt (CC0). <a href={files + 'data-provenance.md'}>About the data</a>, and <a href={files + 'README.md'}>the programs</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next"><H2>{"Readiness and next study"}</H2>
<Prose>You can now compute an Inception Score and a Fréchet distance by hand and say what each ignores; correct a distance for its sample size, or refuse a comparison that needs it; read precision, recall, density and coverage together; check for copies against new real data; use a CLIP score knowing where it fails; test an evaluation pipeline on real data; size a human study; and write a report whose reader can see what would change the decision.</Prose>
<Prose>The <a href={cfg}>classifier-free guidance lesson</a> is a good place to use this: it moves one dial and trades agreement against variety. The <a href={vqvae}>VQ-VAE lesson</a> applies the copy check to discrete codes. The <a href={alignment}>diffusion-alignment lesson</a> trains image models on learned rewards, where section 7’s rule about optimised scores and section 9’s human comparisons decide whether anything improved.</Prose>
<Prose>What does a published score say about a system that you want to use? <a href="/learn/topic/text-to-image-systems-compared-dall-e-stable-diffusion-flux-midjourney#7-what-does-a-published-score-show">Text-to-Image Systems Compared</a> reads such scores with their conditions, and shows how to run a small fair test of your own.</Prose></section>
</div> };
