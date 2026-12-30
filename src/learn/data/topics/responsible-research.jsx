import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { BiasPathFigure, ClaimFigure, ConsentPathFigure, CoverageFigure, FunnelFigure, JurisdictionFigure, LadderFigure, NoticeboardFigure, RecordFigure, TimelineFigure } from '../../components/lesson-labs/responsible-reading-flow/ResponsibleFigures.jsx';
import { GoPlaneLab, RecordLab } from '../../components/lesson-labs/responsible-reading-flow/ResponsibleLabs.jsx';
import { Table } from '../../components/lesson-labs/responsible-reading-flow/ResponsibleShared.jsx';
import { cell, labRecords, meta } from '../responsible-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/responsible/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const comparative = topic('comparative-neural-systems-model-organisms-and-translation'), design = topic('neuroscience-experimental-design-pseudoreplication-and-statistical-power'), opener = topic('neural-engineering-from-biological-questions-to-engineered-systems'), glia = topic('neural-cell-biology-glia-myelin-metabolism-and-the-blood-brain-barrier'), intervals = topic('hypothesis-testing-confidence-intervals'), psycho = topic('psychophysics-and-signal-detection-for-neural-engineering'), invivo = topic('in-vivo-awake-behaving-electrophysiology');

/* Every simulated number is read from responsible-results.js and rounded once, here. */
const p3 = v => (v >= 0.9995 ? v.toFixed(3) : v.toFixed(3).replace(/^0\./, '.'));
const pc = v => `${(100 * v).toFixed(1)}%`;
const goF = (c, r) => p3(c.useless.go[r]), goT = (c, r) => p3(c.real.go[r]);
const barF = c => p3(c.useless.bar[String(meta.tuned_bar)]), barT = c => p3(c.real.bar[String(meta.tuned_bar)]);
const pair = (c, r) => `${goF(c, r)} and ${goT(c, r)}`;
const A = cell(0.25, 0.16, 0.1), S = cell(0.25, 0.16, 0.8), A10 = cell(0.1, 0.16, 0.1), S10 = cell(0.1, 0.16, 0.8);
const B30 = cell(0.25, 0.3, 0.1), S30 = cell(0.25, 0.3, 0.8), B30e = cell(0.25, 0.3, 0.1, 0.5), Z0 = cell(0.25, 0, 0.1), B07 = cell(0.25, 0.07, 0.1);
const SENA_FOUND = 1359, SENA_MISSING = 214, senaShare = SENA_MISSING / (SENA_FOUND + SENA_MISSING);
const median = c => Math.round(c.useless.median_published);
const runs = meta.runs.toLocaleString('en-US');
const overstate = c => (c.real.mean_pooled_published - c.real.mean_drawer_opened) / c.real.mean_pooled_published;
const demo = labRecords['0.16|0.1'].find(r => r.effect === 0 && r.run === 0);
const labGo = (key, effect) => labRecords[key].filter(r => r.effect === effect && r.readers.pool_published[1] > 0).length;
const words = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'all eight'];
const Nd = cell(0.25, 0.16, 1);

const readerRows = c => [
  ['pool everything published', pair(c, 'pool_published'), 'the published studies'],
  ['bar tuned where the truth was known (0.20 SMD)', `${barF(c)} and ${barT(c)}`, 'the published studies, and a bar set on records known to be useless: told the truth'],
  ['adjust by the published bias', pair(c, 'adjust_by_published_bias'), 'the published studies and Hirst’s 0.16 SMD'],
  ['checklist only', pair(c, 'checklist_only'), 'the published studies that report randomisation and blinding'],
  ['random pile, checklist size', pair(c, 'random_same_size_as_checklist'), 'as many published studies, drawn at random (a control)'],
  ['registered only', pair(c, 'registered_only'), 'the published studies that were registered'],
  ['random pile, registered size', pair(c, 'random_same_size_as_registered'), 'a control'],
  ['checklist and registered', pair(c, 'checklist_and_registered'), 'both filters'],
  ['trim and fill (outside its condition here, see Deeper in section 8)', pair(c, 'trim_fill_published'), 'the published studies'],
  ['largest study alone', pair(c, 'largest_study'), 'the published study with most animals'],
  ['say no', '0 and 0', 'nothing'],
  ['drawer opened (a policy, not a reader)', pair(c, 'drawer_opened'), 'every study ever run'],
  ['limit (not a reader: it reads the simulation)', pair(c, 'limit'), 'every study ever run, drawn again without design bias'],
];
const readerHead = ['reader', 'false go (useless) and true go (real)', 'what it is told'];

export default {
  title: 'Responsible Animal, Human-Tissue and Preclinical Neural Research',
  readTime: '~45 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="neuro-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Comparative Neural Systems, Model Organisms and Translation (which animal answers which question) and Neuroscience Experimental Design, Pseudoreplication and Statistical Power (what one sample is, and how many animals a study needs). A 95% interval is used as in Hypothesis Testing & Confidence Intervals.">Learn the rules around animal work and human tissue as named rules with their place and date, and learn to read a record of animal studies before anyone starts a human study: what a reporting checklist can and cannot tell you, what is missing from a record, and what each simple reading costs.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 10 without the parts marked “Deeper”.</Prose>

<Prose>A new coating for brain electrodes is said to keep more recordable cells alive around an implant. Rat studies say so. Before anyone puts that coating into a person, two questions have to be answered: <strong>what are you allowed to do to get the evidence, and what must the evidence look like before it counts?</strong></Prose>

<ClaimFigure />

<Prose>Read the drawing from the top. The rat carries a <strong>head cap</strong> of cement over its skull, and under the cap the electrode goes down into the brain. The circle on the cap is enlarged below: a slab of the rat’s cortex, cut at right angles to the <strong>brain surface</strong>, with the <strong>electrode shank</strong> running down through its layers. The pale sleeve round the shank is the <strong>coating</strong>. The cells with a triangular body and a long dendrite rising to the surface are pyramidal <strong>neurons near it</strong>: the cells an electrode records from. Pressed against the shank are the smaller, bushy cells of the <strong>glial scar</strong>, reactive astrocytes and microglia, which the body gathers round anything foreign (<a href={glia}>Neural Cell Biology</a> explains them). The claim is about this bottom half: with the coating, more of the neurons near the shank are still there weeks later. Every piece of evidence for it, in a rat or anywhere else, is a count of those cells, and the rest of the page is about how that count is allowed to be made and how it must be read.</Prose>

<Prose><strong>Nothing on this page is legal or clinical advice, and nothing here says what any device does for any person.</strong> Rules are quoted briefly, with whose rule it is, where it applies and its date; where we could not read a rule, the page says so. The record of studies below is a simulation of ours, of a fictional treatment. The page marks where each number comes from: <strong>[source: …]</strong> names the paper or rule, linked to its entry in Technical references; <strong>[choice]</strong> marks a number we picked, and <strong>[ours]</strong> our own arithmetic or simulation.</Prose>

<Prose>In brief. <strong>The rules come first, and they differ by place.</strong> Several of the texts we read ask, in their own words, whether a question could be answered without animals, with fewer, or with less suffering (the 3Rs): the NC3Rs in the UK, EU law (Directive 2010/63/EU), UK law (the Animals (Scientific Procedures) Act 1986), and the US Food and Drug Administration in a nonbinding guidance on brain implants. Which animals a law reaches differs too: a purpose-bred rat is outside the US Animal Welfare Act’s definition and inside the US Public Health Service’s policy, and what a checklist for reporting asks is a different thing again from what a committee approves.</Prose>

<Prose><strong>Then the record.</strong> In our simulation, 60 small studies of each treatment are attempted. A quarter randomise and blind and say so; the others carry an extra 0.16 SMD of bias, the size Hirst and colleagues found for failing to randomise in an analysis that ignored the direction of the effects. If a dull result is published one time in ten, about {median(A)} of the 60 reach print, and pooling them sends a treatment that does <em>nothing</em> on to a human study in <strong>{goF(A, 'pool_published')}</strong> of {runs} records. If dull results are published eight times in ten, which leaves about one study in {(1 / S.useless.drawer_studies).toFixed(1)} unpublished (Sena and colleagues estimate about one in {(1 / senaShare).toFixed(1)} for stroke studies in animals), about {median(S)} reach print and the same useless treatment still goes on in <strong>{goF(S, 'pool_published')}</strong>. More studies did not help: the bias is in their design.</Prose>

<Prose>Reading only the studies that report randomisation and blinding, the <strong>checklist reader</strong>, brings that to <strong>{goF(A, 'checklist_only')}</strong> and <strong>{goF(S, 'checklist_only')}</strong>, but it also says go for a <em>real</em> effect of 0.3 SMD only {goT(A, 'checklist_only')} and {goT(S, 'checklist_only')} of the time, because it throws away three studies in four. If only one study in ten randomises and blinds and says so, which is nearer to what surveys of real reports find, it says go for the real effect {goT(A10, 'checklist_only')} and {goT(S10, 'checklist_only')} of the time: a long way towards the reader who simply <strong>says no</strong> to everything (false go 0, true go 0).</Prose>

<Prose><strong>Simple rivals beat it where they are told the right number.</strong> A reader that keeps every published study and subtracts Hirst’s 0.16 SMD from each one that does not report randomisation and blinding (<strong>adjust by the published bias</strong>) says go {pair(S, 'adjust_by_published_bias')} of the time near Sena’s drawer: far better than the checklist. But it is right only because the bias in our simulation is exactly the 0.16 it was told. At a bias of 0.30 it says go for the useless treatment {goF(S30, 'adjust_by_published_bias')} of the time, while the checklist stays at {goF(S30, 'checklist_only')}. The checklist needs no number; it needs only that a ticked box means the work was done, and when half the ticks are empty its false go rises to {goF(B30e, 'checklist_only')}.</Prose>

<H2>{"1. The chain-wax noticeboard"}</H2>

<Prose>Start somewhere with nothing alive in it. A cycling club has a noticeboard. A new chain wax is said to make chains last longer before they stretch too far and must be replaced. Members try it and pin up their results: months until the waxed chain had to go, and months for a plain one.</Prose>

<NoticeboardFigure />

<Prose>Read the board as a club secretary deciding whether to buy wax for every bike. Two things can mislead, and they are different. <strong>The first is in the cards.</strong> A member who chose which bike got the wax probably gave it to the newer bike; a member who measured the stretch, knowing which chain was waxed, may have read the gauge kindly. Each card leans towards the wax. <strong>The second is not on the board at all.</strong> Members whose wax did nothing rarely bother to pin anything up, so the dull results sit in a drawer at home: in the drawing, the three cards in the open drawer below the board, each with waxed and plain chains lasting about the same. The secretary sees only the cards with a pin in them. The card framed in blue is different: it was pinned before its test began.</Prose>

<Prose>Four repairs answer them. A coin decides which bike gets the wax (randomisation). Someone who does not know which chain was waxed reads the gauge (blinding). A member pins up “testing wax, will post whatever happens” before starting (registration), and then must post. And dull results are pinned too. The same four repairs are drawn on a real rat study in section 5. There is also a committee that has to agree before club bikes are worn out on a test, and a bench rig in the workshop that runs a chain under load with no rider at all.</Prose>

<Prose><strong>Where the club stops being a model.</strong> Chains do not suffer. In the club the only reason to wear out fewer chains is cost and wasted effort. With animals there is a second reason, which does not depend on the evidence at all: the animal’s own welfare. That is why the rules in the next sections exist even for a perfectly designed study, and why one of the three Rs, refinement, has no counterpart in the club. All club numbers are invented.</Prose>

<H2>{"2. First question: does it need an animal at all?"}</H2>

<Prose>Replace the chain with a rat, and the first question is not how to run the study but whether it should be an animal study. Each sub-question about the coating has a lowest rung that can answer it.</Prose>

<LadderFigure />

<Prose>Read the ladder from the top rung down, and look at the thing drawn on each rung, because that is what would answer its question. On rung 1 a printed record: the coating, or its parts, may already have been measured. On rung 2 a computer running a model of how heat or charge spreads. On rung 3 a beaker of warm saline with the coated electrode standing in it, wired as a bench test. On rung 4 a slice of human cortex lying in a dish of medium, tissue from surgery that cells can be grown or tested on. Only rung 5, with the thicker rung, has a rat on it, and its question needs a living brain over weeks. Rung 6 is the person the device is for. A question that a lower rung can answer never needs to reach the rat.</Prose>

<Prose>The ladder is ours. The words for climbing it carefully are the <strong>3Rs</strong>, first set out by Russell and Burch in <em>The Principles of Humane Experimental Technique</em>. The NC3Rs, a UK body, gives a basic and an updated wording; the updated one, dated November 2026 on its page (read 27 December 2026), reads as follows [source: <a href="#ref-nc3rs">NC3Rs, The 3Rs</a>]. (<a href={comparative}>Comparative Neural Systems, Model Organisms and Translation</a> quoted the basic wording.) <strong>Replacement</strong>: “Adopting predictive and robust models and methods as alternatives to animals”. <strong>Reduction</strong>: “Using models and methods that enable animal numbers to be kept to the minimum needed to generate reliable results”. <strong>Refinement</strong>: “Minimising pain, suffering and distress and ensuring the highest standards of animal welfare”. Full replacement “refers to methods that replace the use of animals”; partial replacement uses animals that, on current thinking, are “not considered capable of experiencing suffering”.</Prose>

<Prose>For a brain implant, the US Food and Drug Administration’s guidance <em>Implanted Brain-Computer Interface Devices for Patients with Paralysis or Amputation</em> (May 2021, nonbinding recommendations) puts the ladder in one sentence: animal testing “should address factors that cannot be evaluated through bench tests or in a clinical study” [source: <a href="#ref-fda">FDA 2021</a>]. The same nonbinding guidance names something an animal cannot answer well: alternatives “may be needed in situations in which animal studies may be inappropriate, such as cognitive assessments”. And the same nonbinding guidance says that existing information “may be leveraged to lower the burden associated with conducting animal studies (e.g., smaller number of animals, short duration of animal study)”. That is the bottom rung of the ladder, written by a regulator. How many animals a study needs once it is needed belongs to <a href={design}>Neuroscience Experimental Design</a>, and which animal answers which question to <a href={comparative}>Comparative Neural Systems</a>.</Prose>

<H2>{"3. Second question: who must agree, and what do they weigh?"}</H2>

<Prose>Once a study is needed, somebody other than the scientist has to agree before it starts. Who, and on what grounds, depends on where the work is done. Each row below says only what the named text says; it is not a summary of the law of that place.</Prose>

<Table caption="Rules we read, each with its owner, place and date; each row names its source, listed in Technical references" headings={['whose text, where, when', 'what it says, in its words', 'what we did not read']} rows={[
  [<>Directive 2010/63/EU on the protection of animals used for scientific purposes, EU (2010; EUR-Lex text read 29 December 2026) <Src id="directive">Directive 2010/63/EU</Src></>, 'Article 4: replacement “wherever possible”, the number of animals reduced to a minimum without compromising the objectives, and refinement to eliminate or minimise “pain, suffering, distress or lasting harm”; recital 10 calls it a step towards “the final goal of full replacement”; Article 1(3): live non-human vertebrates, including independently feeding larval forms and mammalian foetuses in the last third of development, and live cephalopods', 'how each member state wrote it into its own law'],
  [<>European Commission web page on animals in science, EU (read 27 December 2026; the page gives no date) <Src id="ec">European Commission</Src></>, 'EU legislation “centres on the principle of the “Three Rs”: replacement, reduction and refinement”, and “sets a final goal of full replacement of all animals used for scientific and educational purposes”', 'nothing further: the Directive is the row above'],
  [<>Animal Welfare Act definition, 7 U.S.C. 2132(g), USA (the US Code as shown by law.cornell.edu on 27 December 2026) <Src id="awa">7 U.S.C. 2132(g)</Src></>, 'the term animal “excludes (1) birds, rats of the genus Rattus, and mice of the genus Mus, bred for use in research”', 'the rest of the Act and its regulations'],
  [<>Public Health Service Policy on Humane Care and Use of Laboratory Animals, USA (NIH text read 29 December 2026) <Src id="phs">PHS Policy</Src></>, 'section III: an animal is “any live, vertebrate animal used or intended for use in research, research training, experimentation, or biological testing”; section II: it applies to activities that the Public Health Service conducts or supports', 'the institutional assurances and committee rules it sets out'],
  [<>Animals (Scientific Procedures) Act 1986, section 2A, UK (inserted from 1 January 2013; legislation.gov.uk read 29 December 2026) <Src id="aspa">ASPA 1986 s.2A</Src></>, 'the Secretary of State must act to ensure compliance with replacement (“wherever possible” a scientifically satisfactory method that does not use protected animals), reduction and refinement', 'section 1 (which animals are protected) and the rest of the Act'],
  [<>UK government guidance, Research and testing using animals, Great Britain (updated 13 July 2026) <Src id="gov">UK government guidance</Src></>, '“you need 3 licences from the Home Office before you can carry out procedures using living animals”: for the place, the project and the person', 'the Act’s licensing sections'],
  [<>UK government technical advice on the harm-benefit analysis (updated 25 March 2026) <Src id="gov">UK government guidance</Src></>, 'Home Office inspectors’ analysis “judges whether the likely harms to animals can be justified by the likely benefits”', 'the 37-page process document it links'],
  [<>FDA, Implanted BCI Devices guidance, USA (May 2021, nonbinding) <Src id="fda">FDA 2021</Src></>, '“FDA supports the principles of the “3Rs,” to reduce, refine, and replace animal use in testing when feasible”; studies under Good Laboratory Practice, “21 CFR Part 58”', 'the regulation 21 CFR Part 58'],
]} />

<JurisdictionFigure />

<Prose>The drawing sends one rat study down each branch. Read the three US branches together first. The Animal Welfare Act’s definition of an animal excludes rats and mice bred for research. The Public Health Service Policy, the next branch, defines an animal as “any live, vertebrate animal” used in research, so a purpose-bred rat is inside it; but it binds only work that the Public Health Service, which includes the National Institutes of Health, conducts or funds [source: <a href="#ref-phs">PHS Policy</a>]. So in the US whether a rat study falls under a federal animal rule depends on who pays for it, and the FDA branch adds what a regulator recommends for a device study. On the UK side, the Act’s section 2A makes the 3Rs a duty of the Secretary of State [source: <a href="#ref-aspa">ASPA 1986 s.2A</a>], and the government’s guidance says that procedures using living animals need three Home Office licences, for the place, the project and the person. <strong>The same rat study meets different texts in different places</strong>, and what a page like this can honestly say is what each text it read says.</Prose>

<CoverageFigure />

<Prose>The second drawing turns the question round: not which texts meet one rat, but which animals each text reaches. Look down the rat’s and the mouse’s columns first: “out” under the Animal Welfare Act, “in” under the PHS Policy and the Directive. Then the zebrafish larva: a vertebrate, so “in” for the PHS Policy, but the Directive takes larval forms only once they feed independently, so a very young larva can be outside it. The squid is outside both US definitions, which name vertebrates only, and inside the Directive, which adds live cephalopods. The fly is “out” in every row that says anything. A dot is not a “no”: it marks a species the clause we quote does not mention, and reading it as either answer would claim more than the text says.</Prose>

<Prose>One more text governs the last step, from animals to people. The Declaration of Helsinki, an ethics statement of the World Medical Association and not a law (75th General Assembly, Helsinki, October 2024) [source: <a href="#ref-helsinki">WMA 2024</a>], asks in paragraph 21 that research involving people rest on “adequate laboratory and, as appropriate, animal experimentation”, and adds: “The welfare of animals used for research must be respected.” Paragraph 23 asks that the plan go to a research ethics committee for approval “before the research begins”.</Prose>

<H2>{"4. The report: what a reader of the study is told"}</H2>

<Prose>Approval decides whether a study may run. It does not decide whether anyone can trust what it found. That is what the report is for, and for animal studies the usual standard is <strong>ARRIVE 2.0</strong> (Percie du Sert and colleagues, published 14 July 2020, endorsed “by more than a thousand journals”) [source: <a href="#ref-arrive20">Percie du Sert and colleagues 2020</a>]. Its <strong>Essential 10</strong> are: study design, sample size, inclusion and exclusion criteria, randomisation, blinding/masking, outcome measures, statistical methods, experimental animals, experimental procedures, and results. Its site calls them “the basic minimum that must be included in any manuscript describing animal research” <Src id="arrive">ARRIVE site</Src>. Item 14 of its Recommended Set asks for “the name of the ethical review committee or equivalent that has approved the use of animals in this study”; item 19 asks for protocol registration.</Prose>

<Prose>Surveys of real reports show how often the essentials were given [source: <a href="#ref-kilkenny">Kilkenny and colleagues 2009</a>], [source: <a href="#ref-baker">Baker and colleagues 2014</a>], [source: <a href="#ref-macleod">Macleod and colleagues 2015</a>]:</Prose>

<Table caption="What animal studies reported, three surveys (each row names its survey, listed in Technical references)" headings={['survey and sample', 'what was found']} rows={[
  ['Kilkenny and colleagues (2009): 271 publications, rats, mice and non-human primates, UK and US public funding', '59% stated the hypothesis or objective; in 69 of 198 papers (35%) the animal numbers in the results were missing, unclear or different from the methods'],
  ['Baker and colleagues (2014): papers in PLOS and Nature journals after they endorsed ARRIVE (30 and 14 papers)', 'blinding reported in 20% and 21%, randomisation in 10% and 0%, a power or sample-size analysis in 0% and 7%; the guidelines “have had little impact on reporting standards in published papers”'],
  ['Macleod and colleagues (2015): 1,173 publications from leading UK institutions', 'randomisation 14.4% (148 of 1,028 where it applied), blinding 17.3% (201 of 1,165), a sample-size calculation 1.4% (16 of 1,168), inclusion or exclusion criteria 10.4% (101 of 1,169); “Only one publication reported all four risk-of-bias measures”'],
]} />

<Prose>ARRIVE 2.0 itself says why it was rewritten: “adherence to the guidelines has been inconsistent”. So a reader of a record usually cannot tell, from the report, how many of them randomised. The rest of the page asks what such a reader can still do, on a record whose rules we know because we made it.</Prose>

<H2>{"5. A simulated record"}</H2>

<Prose>Every number in this section and the next three is [ours], from a simulation whose rules follow. Effects are given as a <strong>standardised mean difference (SMD)</strong>: the difference between the two groups’ means divided by their pooled standard deviation, so it has no unit. An SMD of 0.3 means the treated group sits three tenths of a standard deviation above the control group.</Prose>

<ul>
<li>For one fictional treatment, <strong>60 studies are attempted</strong> [choice]. Each has 5 to 10 animals per group, drawn evenly [choice; Sena and colleagues counted 19,956 animals in 1,359 experiments [source: <a href="#ref-sena">Sena and colleagues 2010</a>], about 7 per group, ours from their counts].</li>
<li>A share of the studies, <strong>.25</strong> or <strong>.10</strong>, randomise <em>and</em> blind <em>and</em> say so [choice; the surveys above report each item separately, so the joint share is not given there].</li>
<li>Every other study carries <strong>design bias</strong>: an extra 0, 0.07, 0.16 or 0.30 SMD on top of the true effect [0.07 and 0.16 are the differences Hirst and colleagues found for failing to randomise, over 31 systematic reviews [source: <a href="#ref-hirst">Hirst and colleagues 2014</a>]: 0.07 in their primary analysis, 0.16 in a secondary analysis that ignored the direction of the effects; 0.30 is our choice beyond them].</li>
<li>A study is published if it is significantly positive; otherwise with a <strong>dull-result publishing chance</strong> of .02, .1, .3, .8 or 1 [choice]; and always if it was <strong>registered</strong> beforehand, which one study in five was [choice].</li>
<li>Some studies may report randomisation and blinding and carry the bias anyway: an <strong>empty tick</strong>. Half of them, or none [choice].</li>
<li>The true effect is <strong>0</strong> (a useless treatment) or <strong>0.3 SMD</strong> (a real one) [choice].</li>
</ul>

<Prose>The drawing shows one such study as it would be run, and where each setting acts. Follow it down. Four rats are split into two cages, one to get the coated electrode and one the plain. If a <strong>coin</strong> decides, the groups differ only by chance; if the experimenter <strong>chooses</strong>, the healthier-looking rats can end up in one cage, and that is where design bias enters. After the implant and the weeks of waiting, each brain is cut, put on a microscope <strong>slide</strong> and the cells near the electrode’s track are counted. On the left slide the label is covered, so the person counting does not know which group it came from (blinding); on the right it says “coated”, and a count made by someone who hopes the coating works can drift towards it. The report then meets the <strong>filter</strong>: a significantly positive result goes to the journal, a dull one only one time in ten in this setting, a registered one always; the other dull results go to the drawer. A reader of the record sees only the journal. The amber marks (the coin, the covered label) are what the checklist reader looks for in a report; the red marks are where bias gets in.</Prose>

<BiasPathFigure />

<Prose>One record, drawn with a dull-result publishing chance of one in ten and a design bias of 0.16:</Prose>

<RecordFigure record={demo} effect={0} published={demo.readers.pool_published[0]} />

<Prose>The hollow marks are the drawer. With one dull result in ten, most of the studies are there ({pc(A.useless.drawer_studies)} of them over all records of this setting, against Sena and colleagues’ estimate of about one experiment in {(1 / senaShare).toFixed(1)} missing), and those that were published lean to the right. To <strong>pool</strong> the published studies, weight each estimate by how precise it is (one over its squared standard error, after adding a term for the spread between studies) and average; the pool has its own 95% interval (<a href={intervals}>Hypothesis Testing &amp; Confidence Intervals</a>). We use the usual DerSimonian-Laird form:</Prose>

<Equation>{"\\begin{gathered} w_i = \\frac{1}{s_i^2 + \\hat\\tau^2} \\\\[4pt] \\hat\\mu = \\frac{\\sum_i w_i\\, x_i}{\\sum_i w_i} \\\\[4pt] \\hat\\mu \\pm 1.96\\Big/\\sqrt{\\textstyle\\sum_i w_i} \\end{gathered}"}</Equation>

<Prose>Here <em>x</em><sub>i</sub> is study i’s estimate, <em>s</em><sub>i</sub> its standard error and τ̂² the estimated spread between studies; those letters are used in this equation only. <strong>Go</strong> means the lower end of the pool’s interval lies above 0: on this reading, the record supports a human study. A <strong>false go</strong> is a go for the useless treatment, a <strong>true go</strong> a go for the real one. (In the words of <a href={psycho}>Psychophysics and Signal Detection</a>, a false alarm and a hit.)</Prose>

<Prose>Now step through records yourself. Each is one of the records of the final run, kept whole, with every reader’s interval as the program computed it.</Prose>

<RecordLab />

<Prose>Set the true effect to 0 and the bias to 0.30 and step through the eight records: the pool of the published studies says go in {words[labGo('0.3|0.1', 0)]} of them. Set the bias to 0 and it says go in {words[labGo('0|0.1', 0)]}. Then switch dull results to eight in ten: far fewer hollow marks, yet the pool says go in {words[labGo('0.16|0.8', 0)]} of the eight at a bias of 0.16 and in {words[labGo('0.3|0.8', 0)]} at 0.30. Eight records show how a reading goes wrong, not how often; over all {runs} records of each setting:</Prose>

<H2>{"6. Reading the record in several ways"}</H2>

<Table caption={`Share of ${runs} records in which each reader says go. Share .25 randomise and blind, design bias 0.16, dull results published one time in ten, no empty ticks [ours]`} headings={readerHead} rows={readerRows(A)} />

<Prose>The plain pool says go for the useless treatment in {goF(A, 'pool_published')} of records. The checklist brings that to {goF(A, 'checklist_only')}, and part of its gain is only that it reads a smaller pile: a random pile of the same size says go {goF(A, 'random_same_size_as_checklist')} of the time. The rest of the gain comes from what is in the pile: by the rules of this simulation the checklist pile holds no design bias, and the random pile holds as much as the whole record. The registered reader removes the drawer, because a registered study is published whatever it found, but not the design bias: {goF(A, 'registered_only')}. Both filters together leave almost nothing to read (true go {goT(A, 'checklist_and_registered')}). The largest study alone is a poor reader ({pair(A, 'largest_study')}). Trim and fill, the correction Sena and colleagues used, moves little ({goF(A, 'trim_fill_published')}): it reads the lopsidedness of a funnel spread over studies of different sizes, and these studies differ little in size, so it has little to read.</Prose>

<Table caption={`The same readers near Sena’s drawer: share .25, design bias 0.16, dull results published eight times in ten (median ${median(S)} of 60 published) [ours]`} headings={readerHead} rows={readerRows(S)} />

<Prose>With about one study in {(1 / S.useless.drawer_studies).toFixed(1)} in the drawer (Sena and colleagues estimate about one in {(1 / senaShare).toFixed(1)}), the pool of the published studies says go for the useless treatment {goF(S, 'pool_published')} of the time, about as often as at one in ten ({goF(A, 'pool_published')}). <strong>The drawer is not what sends a useless treatment on here; design bias is</strong>: with no design bias, at one dull result in ten, the pool says go only {goF(Z0, 'pool_published')} of the time. If only one study in ten randomises and blinds (share .10), the checklist reader at this drawer says {pair(S10, 'checklist_only')}, and the pool {pair(S10, 'pool_published')}.</Prose>

<H2>{"7. The plain middle, and what each form of it is told"}</H2>

<Prose>Between throwing studies away and believing all of them there are plain middles. Two are on this page, and each is told something different.</Prose>

<Prose><strong>The bar tuned where the truth was known.</strong> Keep every published study, but say go only if the lower end of the pool’s interval lies above a bar. We set the bar at 0.20 SMD as the smallest step of 0.05 that kept false go at or below .05, at a share of .25, a bias of 0.16 and one dull result in ten, on records whose treatment was known to be useless and that the final run does not use. <strong>That is being told the truth</strong>: nobody reading a real record knows which of its treatments are useless. At that setting it scores {barF(A)} and {barT(A)} against the checklist’s {pair(A, 'checklist_only')}; at a bias of 0.30 it says go for the useless treatment {barF(B30)} of the time, while the checklist stays at {goF(B30, 'checklist_only')}.</Prose>

<Prose><strong>Adjust by the published bias.</strong> Keep every published study and subtract Hirst’s 0.16 SMD from each one that does not report randomisation and blinding, then pool. This reader is told a published number, not the truth, and a real reader could do the same. Near Sena’s drawer it scores {pair(S, 'adjust_by_published_bias')} at a bias of 0.16 and {pair(S30, 'adjust_by_published_bias')} at 0.30. With one dull result in ten it says go for the useless treatment {goF(A, 'adjust_by_published_bias')} of the time even at 0.16. With no drawer at all, every result published, it says {pair(Nd, 'adjust_by_published_bias')}: so what it misses at one in ten is the drawer’s push on the published studies, which Hirst’s number does not hold.</Prose>

<Prose>Move the bias, the share and the drawer, and slide the bar along the pool’s curve:</Prose>

<GoPlaneLab />

<Prose>The checklist’s square hardly moves as the bias rises; the pool’s circle and the adjusted reader’s diamond run to the right. The curve shows every bar at once: a higher bar buys fewer false goes with fewer true goes, and where on the curve is safe depends on a bias that the reader of a real record does not know. And the checklist is only as good as its ticks: at a bias of 0.30, if half of the studies that say they randomised and blinded carry the bias anyway, its false go rises to {goF(B30e, 'checklist_only')} (from {goF(B30, 'checklist_only')} with honest ticks).</Prose>

<H2>{"8. Opening the drawer"}</H2>

<Prose>Suppose every study ever run were published. The row <em>drawer opened</em> in the tables pools all 60. It is not a reader anyone has; it is what a rule of publishing everything would give. At a bias of 0.16 it says go for the useless treatment {goF(A, 'drawer_opened')} of the time, against {goF(A, 'pool_published')} for the published pile; at 0.30, {goF(B30, 'drawer_opened')} against {goF(B30, 'pool_published')}. With no design bias it says go only {goF(Z0, 'drawer_opened')} of the time, where the published pile says {goF(Z0, 'pool_published')}. So <strong>publishing everything cures the drawer and does not cure a biased design; with design bias it makes the wrong answer surer.</strong></Prose>

<Prose>Why surer: if a share of the studies is unbiased and the rest carry the same bias, the pool of all of them sits at the true effect plus that share of the bias, and its interval narrows as studies are added. For studies of equal size, no spread between them and a useless treatment,</Prose>

<Equation>{"P(\\text{go}) \\approx \\Phi\\!\\left( (1-q)\\,\\beta_{\\text{design}}\\,\\sqrt{\\bar n K/2} \\;-\\; 1.96 \\right)"}</Equation>

<Prose>where <em>q</em> is the share that randomise and blind, β<sub>design</sub> the design bias, <em>n̄</em> the animals per group, <em>K</em> the studies, and Φ the normal distribution function; these letters are used here only. At a share of .25, 7.5 animals per group and 60 studies it gives about .121, .436 and .921 for biases of 0.07, 0.16 and 0.30 [ours]; the simulation, which also estimates the spread between studies, gives {goF(B07, 'drawer_opened')}, {goF(A, 'drawer_opened')} and {goF(B30, 'drawer_opened')}. More studies shrink the interval, not the bias.</Prose>

<Prose>What the drawer does cost is twofold. It inflates real effects: with one dull result in ten, the pool of the published studies overstates the real effect by {pc(overstate(A))} of its own size compared with all studies ({pc(overstate(S))} at eight in ten) [ours]. Sena and colleagues, in 16 systematic reviews of animal studies of stroke (1,359 experiments, 19,956 animals), found funnel asymmetry in all 16 reviews and, by trim and fill, estimated {SENA_MISSING} experiments missing; reported efficacy fell from 31.3% to 23.8%, and they wrote that publication bias “might account for around one-third of the efficacy reported” [source: <a href="#ref-sena">Sena and colleagues 2010</a>]. That is a different quantity from ours, and it is printed beside it, not as agreement. And the drawer wastes animals: with one dull result in ten, {pc(A.useless.drawer_animals)} of the animals in our records sit in studies nobody can read, about {Math.round(A.useless.drawer_animals / senaShare)} times the share of experiments Sena and colleagues estimate missing ({pc(senaShare)}, one in {(1 / senaShare).toFixed(1)}); near Sena’s drawer it is {pc(S.useless.drawer_animals)}. No statistic repairs that cost; only reporting does.</Prose>

<H3>{"Deeper: two corrections outside their condition here"}</H3>

<Prose>The <strong>precision-effect test</strong> regresses each estimate on its standard error and reads the intercept as the effect of an infinitely precise study. It needs studies of clearly different sizes. Every study here has 5 to 10 animals per group, so the test is outside its condition, and we do not rank it: it said go {pair(A, 'precision_effect_published')} of the time. <strong>Trim and fill</strong> assumes that the missing studies are the mirror images of the most extreme published ones on a funnel; with studies of nearly equal size every study has almost the same standard error, the funnel shrinks to a narrow horizontal band, and the method finds few to fill. Both are printed by the program, and neither should be judged from this record.</Prose>

<FunnelFigure />

<Prose>In the sketch, the top funnel has points from the top to the bottom, so a line through them can be read where the error is zero, and its empty lower left can be mirrored. The bottom panel is this record: one narrow band, through which a line can tilt either way.</Prose>

<H2>{"9. Human tissue and human data"}</H2>

<Prose>Human tissue climbs the ladder from the other side: cells or slices from people, for example tissue removed during brain surgery, can answer some questions without an animal. They have rules of their own, and again each text says something specific.</Prose>

<ul>
<li><strong>England, Wales and Northern Ireland: the Human Tissue Act 2004, section 1</strong> (the revised text on legislation.gov.uk, read 29 December 2026) [source: <a href="#ref-hta">Human Tissue Act 2004 s.1</a>]. Section 1(1) lists what it governs, among them removing material from a deceased person and storing or using material from a body for research, and makes each “lawful if done with appropriate consent”. Sections 1(7) to 1(9) take out storing and using material from a <em>living</em> person for research, with no consent needed, when the research is ethically approved and the researcher “is not in possession, and not likely to come into possession, of information from which the person … can be identified”. The Health Research Authority puts the same rule as tissue from the living being usable without consent if “the researcher cannot identify the donors”, and says the Act “generally applies only in England, Wales and Northern Ireland” [source: <a href="#ref-hra">HRA, page updated 1 September 2025</a>]; we did not check the Act’s territorial extent ourselves, and Scotland has its own act, not read.</li>
<li><strong>USA: the Common Rule, 45 CFR 46.102(e)</strong> (the current federal text on eCFR, read 29 December 2026) [source: <a href="#ref-commonrule">45 CFR 46.102</a>]. A “human subject” is a living individual about whom an investigator obtains information or biospecimens “through intervention or interaction with the individual” and uses them, or obtains, uses or studies “identifiable private information or identifiable biospecimens”. So tissue from a living patient counts as research on a human subject when it was obtained by interacting with that person or can be traced back to them. Which research the rule applies to (section 46.101) and its exemptions (section 46.104) were not read, so the page does not say when a given study must follow it.</li>
<li><strong>The Declaration of Helsinki</strong> (World Medical Association, an ethics statement, not a law; October 2024) [source: <a href="#ref-helsinki">WMA 2024</a>], paragraph 32: free and informed consent “for the collection, processing, storage” of identifiable data and biological material.</li>
<li><strong>The Declaration of Taipei</strong> on health databases and biobanks (World Medical Association, an ethics statement, not a law; 2002, revised October 2016) [source: <a href="#ref-taipei">WMA 2016</a>]: “consent is only valid if the concerned individuals have been adequately informed about” what the store is for, its risks and how it is governed, among other things; an independent ethics committee approves the store and its uses, and “The committee must have the right to monitor on-going activities.”</li>
</ul>

<Prose>The drawing follows tissue and data from a patient to research and puts each text at the step where it speaks. Follow the arrows down. A patient has brain surgery, and a small block of cortex is removed: the outlined gap in the side of the brain. That is where the Human Tissue Act speaks, because it governs taking, keeping and using the material. The block becomes a slice kept alive in a dish, and samples go into a <strong>biobank</strong>, the rack of labelled tubes, where the Declaration of Taipei asks for informed consent and a committee with the right to watch. The monitor stands for research on the tissue and on the patient’s data, where Helsinki’s paragraph 32 and the US Common Rule speak. The side branch from the biobank leads to a brain organoid, which the next paragraph is about.</Prose>

<ConsentPathFigure />

<Prose><strong>Brain organoids</strong>, small structures grown from human stem cells in a culture well, as drawn at the bottom, raise questions of their own, and this page treats them as open. The International Society for Stem Cell Research’s 2021 guidelines “included recommendations to address” work with “chimeras, organoids” among other things [source: <a href="#ref-isscr">ISSCR 2021</a>]. Smirnova and colleagues ask questions such as “Is there a moral obligation to inform the donor” and “Could organoids experience pain and, if so, would they suffer” [source: <a href="#ref-smirnova">Smirnova and colleagues 2023</a>]. The US National Academies’ 2021 consensus report on neural organoids, transplants and chimeras finds that today’s organoids are limited in size and complexity and lack the cell types, regions and organised circuits thought to be needed for complex functions such as consciousness, so that a structure resembling the mature human brain “is remote for the foreseeable future”; and that measurements of neuronal activity in organoids “are not considered sufficient to determine whether organoids may be conscious or feel pain” [source: <a href="#ref-nasem">NASEM 2021</a>]. The drawn organoid is a lump of tissue, not a small brain, for that reason. We make no claim of our own about whether any organoid is or could be conscious.</Prose>

<H2>{"10. Approval, report and evidence are three different things"}</H2>

<TimelineFigure />

<Prose>Three objects, three questions. The <strong>approval</strong> (committee, licence, consent) answers <em>may this be done, and how?</em>, before the work. The <strong>report</strong> answers <em>can a reader tell what was done?</em>, after it. The <strong>evidence</strong> answers <em>does it hold?</em>, and only a reading of the whole record answers that, by what each study reports about its design and by what is missing. None stands in for another. ARRIVE’s item 14 makes the report name the approval; that does not make the report evidence of welfare, and an approval says nothing about randomisation. Two misreadings follow from mixing them up. A checklist followed is not an ethics review. And cutting the number of animals without keeping the study able to answer its question wastes animals and evidence: <a href={design}>Neuroscience Experimental Design</a> says how many are needed.</Prose>

<H2>{"11. The answer"}</H2>

<Prose>What are you allowed to do to get the evidence? That is set by named texts that differ by place: several of the texts we read ask the 3Rs question (NC3Rs, Directive 2010/63/EU, the UK’s Act, FDA’s nonbinding guidance); the US Animal Welfare Act’s definition excludes purpose-bred rats and mice while the PHS Policy includes them for work the Public Health Service conducts or funds; Great Britain’s guidance asks for three licences; human tissue in England, Wales and Northern Ireland has its own consent rules in the Human Tissue Act; and the US Common Rule counts identifiable biospecimens from a living person as research on a human subject.</Prose>

<Prose>What must the evidence look like? In our simulated record a pool of the published studies sent a useless treatment on in {goF(A, 'pool_published')} of records at one dull result in ten and {goF(S, 'pool_published')} near Sena’s drawer, at a design bias of 0.16. The checklist brought that to {goF(A, 'checklist_only')} and {goF(S, 'checklist_only')} at the price of most real effects ({goT(A, 'checklist_only')} and {goT(S, 'checklist_only')}; {goT(A10, 'checklist_only')} and {goT(S10, 'checklist_only')} if one study in ten randomises and blinds, a long way towards saying no). Simple rivals beat it when told the right number: the bar tuned where the truth was known ({barF(A)} and {barT(A)}), and the adjustment by Hirst’s published bias ({pair(S, 'adjust_by_published_bias')} near Sena’s drawer). Told the wrong number they fail: at a bias of 0.30, {barF(B30)} and {goF(S30, 'adjust_by_published_bias')} false go, against the checklist’s {goF(B30, 'checklist_only')} and {goF(S30, 'checklist_only')}. Publishing everything cures the drawer, not the design.</Prose>

<Table caption="The page in one table" headings={['question', 'answer', 'the numbers behind it']} rows={[
  ['Does the question need an animal?', 'Climb the ladder only as far as the question needs.', 'FDA (May 2021, nonbinding): animal testing “should address factors that cannot be evaluated through bench tests or in a clinical study”'],
  ['Which animals does a law reach?', 'It depends on the text and the place; say which text you read.', 'AWA definition excludes purpose-bred Rattus and Mus; PHS Policy covers “any live, vertebrate animal” in PHS-funded work; Great Britain: three licences'],
  ['Is a reporting checklist an approval?', 'No. Approval, report and evidence answer three different questions.', 'ARRIVE 2.0 (2020): ten items “that must be included”; reported blinding 17.3% (Macleod 2015)'],
  ['Does the published record of a useless treatment say go?', 'Often, when the studies are biased in design.', `pool: ${goF(A, 'pool_published')} at one dull result in ten, ${goF(S, 'pool_published')} near Sena’s drawer (bias 0.16)`],
  ['Does the checklist fix it?', 'It removes false goes and most true goes; at a share of .10 it goes a long way towards saying no.', `checklist: ${pair(A, 'checklist_only')} and ${pair(S, 'checklist_only')}; share .10: true go ${goT(A10, 'checklist_only')} and ${goT(S10, 'checklist_only')}; say no: 0 and 0`],
  ['Is a simple rival better?', 'Yes, when it is told the right number; no, when the number is wrong.', `adjust by the published bias: ${pair(S, 'adjust_by_published_bias')} at 0.16, false go ${goF(S30, 'adjust_by_published_bias')} at 0.30; bar tuned where the truth was known: ${barF(A)} and ${barT(A)}, false go ${barF(B30)} at 0.30`],
  ['Does publishing everything fix it?', 'It fixes the drawer, not the design.', `drawer opened: ${goF(A, 'drawer_opened')} at 0.16, ${goF(Z0, 'drawer_opened')} with no design bias`],
  ['What does the drawer cost?', 'Inflated real effects and wasted animals.', `${pc(A.useless.drawer_animals)} of animals unpublished at one dull result in ten; ${pc(S.useless.drawer_animals)} near Sena’s drawer; Sena: about one experiment in ${(1 / senaShare).toFixed(1)} missing`],
]} />

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs on one processor thread with NumPy and SciPy; the second program also needs statsmodels (0.14.6 here). The first program makes a record and holds every reader. The second checks the pooling against a library. The third is the final run: it runs the whole grid, about four minutes for each share, and then judges the ten success lines that were written down before it was opened. The <a href={files + 'README.md'}>README</a> says which numbers of this page each file holds.</Prose>
<Program file="literature.py" />
<Prose>How to read <code>literature.py</code>. <code>make_record</code> draws the 60 studies: their sizes, which ones randomise and blind and say so (<code>says</code>), which are registered, which ticks are empty, each estimate, and which are published. <code>pool</code> is the equation of section 5. <code>read_record</code> gives every reader its pile: only <code>drawer_opened</code> and <code>limit</code> see unpublished studies, and only <code>limit</code>, which draws the same studies without design bias, is free of it; the page treats it as a ceiling, not as a reader. The ordinary library route for the pooling is <code>combine_effects</code> in statsmodels (0.14.6 here) with <code>method_re="dl"</code>; the second program runs it on the record drawn in section 5 and prints both results.</Prose>
<Program file="library_route.py" />
<Output file="library_route.stdout.txt">{`published studies: 19
literature.pool        estimate 0.2572  interval -0.1083 to 0.6228
statsmodels, DL        estimate 0.2572  interval -0.1083 to 0.6228
largest difference: 1.11e-16`}</Output>
<Program file="final_run.py" />
<Prose>All ten lines passed, one of them narrowly: S2 needed the checklist’s false go at or below .06 and it was {p3(A.useless.go.checklist_only)}, with a 95% Wilson interval that reaches about .070. The line was met; the margin is small.</Prose>
<Output file="finals.txt">{`S1 PASSED: pool everything published, false go 0.3845 (needs >= .20)
S2 PASSED: checklist false go 0.0585 [0.0490, 0.0697] against random pile of its size 0.1315 [0.1174, 0.1470]
S3 PASSED: bar tuned where the truth was known: false go 0.0495, true go 0.9060 against checklist 0.4060
S4 PASSED: bias .30: tuned bar false go 0.2580, checklist 0.0380
S5 PASSED: bias .30, empty ticks .5: checklist false go 0.1850
S6 PASSED: drawer opened minus pooled published, smallest over bias >= .16: +0.0150 (needs >= -.02); bias 0: drawer opened 0.0165, pooled published 0.0625
S7 PASSED: registered only: bias 0 0.0170; bias .16 0.1090 against checklist 0.0585
S8 PASSED: publishing chance .8: adjust by the published bias, false go 0.0245, true go 0.9895; at bias .30 false go 0.3380
S9 PASSED: share .10, publishing chance .8: checklist true go 0.2180 (needs <= .30)
S10 PASSED: publishing chance .8: share of studies unpublished 0.1538 (needs .10 to .20; Sena et al. 2010: 214 of 1,573)

10 of 10 success lines passed`}</Output>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>All six need paper only, apart from task 6, which uses the second lab. Tasks 2 and 5 have more than one good answer.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Audit a fictional paper"}</H3>
<Prose>Read this made-up methods and results text against the Essential 10 and list every item that is missing or unclear, with the sentence that shows it. <em>“Adult male mice (C57BL/6) received a 20-minute session of stimulation or a sham session on each of five days. Mice were assigned to groups as they arrived from the supplier. Exploration was scored from video by the experimenter. Twelve mice per group were used. Two stimulated mice were not analysed. Exploration rose by 34 in stimulated mice (p &lt; 0.05). All work was approved by the institution. Results: stimulated, n = 10; sham, n = 12; exploration 112 ± 9 against 78 ± 11.”</em></Prose>
<details><summary>Hint</summary><Prose>Go through the ten items in order and, for each, ask what a reader would need to repeat the study or to judge its bias.</Prose></details>
<details><summary>Solution</summary><Prose>Randomisation: missing; “as they arrived” is not random. Blinding: missing; the experimenter scored the video, and nothing says they did not know the group. Inclusion and exclusion criteria: the two stimulated mice that were not analysed have no reason given and no rule set beforehand. Outcome measures: “exploration” has no unit or definition, and “rose by 34” has none either. Statistical methods: no test is named, and ± is not said to be an SD or an SEM. Sample size: twelve per group with no reason for twelve. Experimental animals: strain and sex are given, age only as “adult” and weight not at all. Experimental procedures: stimulation of what, with which device and settings, is not said. Results: n = 10 against twelve in the methods is explained only by the unexplained exclusion. The ethics sentence names no committee, which ARRIVE’s item 14 asks for, and that is a Recommended item, not one of the Essential 10.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Which repair?"}</H3>
<Prose>Four cards on the club’s board. (a) “Waxed my new bike’s chain, left the old bike’s plain. Waxed lasted 4 months longer.” (b) A member who tested wax last year tells you at the bar that it made no difference; there is no card. (c) “Pinned in March: testing wax on one of two identical bikes, chosen by a coin; my partner will measure without knowing. Result: 1 month longer.” (d) “Chose by coin. Measured blind.” But you watched the member measure, and they knew which chain was waxed. For each card say which fault it shows (design bias, the drawer, both, neither) and which reader of section 6 would remove it.</Prose>
<details><summary>Hint</summary><Prose>The drawer is about cards that are not on the board. Design bias is about how a card’s own numbers were made.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Design bias: the newer bike got the wax, and nothing says the measuring was blind. The checklist reader drops it. (b) The drawer: a dull result that never reached the board. Only registration or a rule of posting everything brings it back; no reader of the board can. (c) Neither: coin, blind measurement, and pinned before the start, so it would have been posted whatever happened. Both the checklist and the registered readers keep it. (d) An empty tick: the card says it was done, and it was not. The checklist reader keeps it and is misled, which is how the checklist’s false go rose in section 7.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Count before you filter"}</H3>
<Prose>In the simulation, 60 studies are attempted, a share of .25 randomise and blind and say so, and one in five is registered, independently. How many studies do you expect to pass both filters? Treat them as published (a registered study always is). With 7.5 animals per group, what standard error do you expect for their pool, and how many standard errors from zero does a real effect of 0.3 SMD sit? What does that predict for how often the combined reader says go for the real effect? Then check your prediction against the table in section 6.</Prose>
<details><summary>Hint</summary><Prose>For one study of n animals per group the standard error of an SMD is about the square root of 2/n. For a pool of k such studies of n animals per group each, use k × n in place of n.</Prose></details>
<details><summary>Solution</summary><Prose>Expected count: 60 × .25 × .2 = 3 studies, and often fewer (the count varies from record to record, and a record with none gives no answer). Standard error: about the square root of 2/(7.5 × 3) = 0.30, so 0.3 SMD is about one standard error from zero, and the lower end of a 95% interval lies above zero only when the pool lands about two standard errors high: a go in roughly one record in six or seven for the real effect. The table agrees in size (it prints the true go of “checklist and registered”).</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Read a rule you have never seen"}</H3>
<Prose>Here is a made-up text, not a real law: <em>“Rodent Research Code of Ruritania, 2031. Section 2. In this Code, an animal means a living rat or mouse used in a procedure, other than one in the first half of gestation. Section 5. No procedure may begin before the Board has approved the project. Section 9. Reports of approved projects shall state the Board’s reference number.”</em> (a) Which animals does it cover, and which does it leave out? (b) What does section 9 make a report say, and what does it not make a report say? (c) Before saying how a zebrafish study is overseen in Ruritania, what else would you have to read?</Prose>
<details><summary>Hint</summary><Prose>Read each section for what it names, and then for what it does not name.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Living rats and mice used in a procedure, except those in the first half of gestation; every other species, and dead animals, are outside this text. (b) The Board’s reference number, so a reader can trace the approval; it does not make the report say whether the study randomised, blinded or counted its animals, so it is an item like ARRIVE’s item 14, not like the Essential 10. (c) Any other Ruritanian law or guidance that covers fish, and whatever the Board itself applies; this Code is silent on fish, and silence is not permission or prohibition.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. The lowest rung"}</H3>
<Prose>For each of three questions about the coating, name the lowest rung of the ladder that could answer it, and the sentence from a text on this page that supports you. (a) Does the coating flake after a million bending cycles? (b) Does it change how many cells are lost near the electrode at 12 weeks? (c) Does a new pattern of pulses cause a tingling that the user can sense?</Prose>
<details><summary>Hint</summary><Prose>FDA’s nonbinding guidance on brain implants has three sentences on what an animal study is for and what it is not for.</Prose></details>
<details><summary>Solution</summary><Prose>(a) A bench test: a machine can bend it a million times, and FDA’s nonbinding guidance says animal testing “should address factors that cannot be evaluated through bench tests”. (b) An animal study, unless existing data on the same coating already answer it, in which case FDA’s nonbinding guidance says such information “may be leveraged” to lower the burden or to justify not doing more. (c) Only a person can report it; FDA’s nonbinding guidance names “cognitive assessments” as a case where animal studies “may be inappropriate”. Another good answer puts (b) partly on the human-tissue rung for a first look at how cells grow on the coating, with the animal answering what a dish cannot.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Set your own bar"}</H3>
<Prose>In the second lab, choose share .25, a design bias of 0.07 and one dull result in ten. Slide the bar up from 0 and find the lowest bar at which the pool’s false go is at or below .05; note its true go. Now change the bias to 0.30 without moving the bar. What happens to the false go, and why does that make the bar a poor rule for a real record?</Prose>
<details><summary>Hint</summary><Prose>Watch the read-out under the lab, not the curve alone.</Prose></details>
<details><summary>Solution</summary><Prose>At a bias of 0.07 a low bar is enough to bring false go under .05, and true go stays high. At a bias of 0.30 the same bar lets the useless treatment through in a large share of records, because the whole pool has moved to the right by more than the bar. A bar that is right for one bias is wrong for another, and the reader of a real record does not know the bias; the bar tuned on this page was set where the truth was known.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Percie du Sert and colleagues (2020), <a href="https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.3000410">The ARRIVE guidelines 2.0</a>. The reporting standard, with its reasons.</li>
<li>Sena and colleagues (2010), <a href="https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.1000344">Publication bias in reports of animal stroke studies leads to major overstatement of efficacy</a>. What a drawer looks like in a real field.</li>
<li>van der Worp and colleagues (2010), <a href="https://journals.plos.org/plosmedicine/article?id=10.1371/journal.pmed.1000245">Can animal models of disease reliably inform human studies?</a> Why stroke treatments that worked in animals failed in people; its points on animal models are taken up in <a href={comparative}>Comparative Neural Systems</a>.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026, except the entries marked as read on 29 December 2026. Where only short passages could be read, the entry says so. Texts we could not read are listed at the end, with what each would have checked.</Prose>
<ul>
<li id="ref-nc3rs">NC3Rs, <a href="https://nc3rs.org.uk/who-we-are/3rs">The 3Rs</a>. Definitions of replacement, reduction and refinement; full and partial replacement.</li>
<li id="ref-ec">European Commission, <a href="https://environment.ec.europa.eu/topics/chemicals/animals-science_en">Animals used for scientific purposes</a>. The Three Rs and the goal of full replacement.</li>
<li id="ref-awa">7 U.S.C. 2132(g), <a href="https://www.law.cornell.edu/uscode/text/7/2132">definition of animal</a>, as shown by the Legal Information Institute.</li>
<li id="ref-gov">UK government, <a href="https://www.gov.uk/guidance/research-and-testing-using-animals">Research and testing using animals</a> (updated 13 July 2026) and <a href="https://www.gov.uk/guidance/animal-research-technical-advice">Animal research: technical advice</a> (updated 25 March 2026).</li>
<li id="ref-fda">US Food and Drug Administration (May 2021), <a href="https://www.fda.gov/regulatory-information/search-fda-guidance-documents/implanted-brain-computer-interface-bci-devices-patients-paralysis-or-amputation-non-clinical-testing">Implanted Brain-Computer Interface (BCI) Devices for Patients with Paralysis or Amputation: Non-clinical Testing and Clinical Considerations</a>, nonbinding. Section on non-clinical animal testing.</li>
<li id="ref-helsinki">World Medical Association, <a href="https://www.wma.net/policies-post/wma-declaration-of-helsinki/">Declaration of Helsinki</a> (October 2024), paragraphs 21, 23 and 32, short passages.</li>
<li id="ref-taipei">World Medical Association, <a href="https://www.wma.net/policies-post/wma-declaration-of-taipei-on-ethical-considerations-regarding-health-databases-and-biobanks/">Declaration of Taipei</a> (2002, revised 2016), short passages.</li>
<li id="ref-hra">Health Research Authority, <a href="https://hra.nhs.uk/planning-and-improving-research/policies-standards-legislation/use-tissue-research">Use of human tissue in research</a> (updated 1 September 2025).</li>
<li id="ref-isscr">International Society for Stem Cell Research, <a href="http://www.isscr.org/resources/guidelines-for-stem-cell-research">Guidelines for Stem Cell Research and Clinical Translation</a>, the page about the 2021 guidelines and their 2025 update.</li>
<li id="ref-arrive">ARRIVE, <a href="https://arriveguidelines.org/arrive-guidelines">The ARRIVE guidelines 2.0</a> and <a href="https://arriveguidelines.org/arrive-guidelines/ethical-statement">item 14, ethical statement</a>.</li>
<li id="ref-arrive20">Percie du Sert and colleagues (2020), <a href="https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.3000410">The ARRIVE guidelines 2.0</a>, <em>PLOS Biology</em> 18:e3000410.</li>
<li id="ref-kilkenny">Kilkenny and colleagues (2009), <a href="https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0007824">Survey of the quality of experimental design, statistical analysis and reporting of research using animals</a>, <em>PLOS ONE</em> 4:e7824.</li>
<li id="ref-baker">Baker and colleagues (2014), <a href="https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.1001756">Two years later: journals are not yet enforcing the ARRIVE guidelines</a>, <em>PLOS Biology</em> 12:e1001756.</li>
<li id="ref-macleod">Macleod and colleagues (2015), <a href="https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.1002273">Risk of bias in reports of in vivo research</a>, <em>PLOS Biology</em> 13:e1002273.</li>
<li id="ref-hirst">Hirst and colleagues (2014), <a href="https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0098856">The need for randomization in animal trials: an overview of systematic reviews</a>, <em>PLOS ONE</em> 9:e98856.</li>
<li id="ref-sena">Sena and colleagues (2010), <a href="https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.1000344">Publication bias in reports of animal stroke studies leads to major overstatement of efficacy</a>, <em>PLOS Biology</em> 8:e1000344.</li>
<li id="ref-smirnova">Smirnova and colleagues (2023), <a href="https://www.frontiersin.org/journals/science/articles/10.3389/fsci.2023.1017235/full">Organoid intelligence (OI)</a>, <em>Frontiers in Science</em> 1:1017235. The first part of the text.</li>
<li id="ref-directive">European Parliament and Council (2010), <a href="https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32010L0063">Directive 2010/63/EU on the protection of animals used for scientific purposes</a>, EUR-Lex text, read 29 December 2026: recitals 8 and 10, Articles 1(3) and 4.</li>
<li id="ref-aspa">UK Parliament, <a href="https://www.legislation.gov.uk/ukpga/1986/14/section/2A">Animals (Scientific Procedures) Act 1986, section 2A</a>, revised text on legislation.gov.uk, read 29 December 2026.</li>
<li id="ref-phs">US National Institutes of Health, Office of Laboratory Animal Welfare, <a href="https://grants.nih.gov/policy-and-compliance/policy-topics/animal-welfare/laws-regulations/phs-policy">Public Health Service Policy on Humane Care and Use of Laboratory Animals</a>, read 29 December 2026: sections II (applicability) and III (definitions).</li>
<li id="ref-commonrule">US Code of Federal Regulations, <a href="https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-A/part-46/subpart-A/section-46.102">45 CFR 46.102, Definitions</a> (the Common Rule, subpart A), current text on eCFR, read 29 December 2026: paragraph (e).</li>
<li id="ref-hta">UK Parliament, <a href="https://www.legislation.gov.uk/ukpga/2004/30/section/1">Human Tissue Act 2004, section 1</a>, revised text on legislation.gov.uk, read 29 December 2026: subsections (1) and (5) to (9).</li>
<li id="ref-nasem">National Academies of Sciences, Engineering, and Medicine (2021), <a href="https://www.nationalacademies.org/read/26078/chapter/2">The Emerging Field of Human Neural Organoids, Transplants, and Chimeras: Science, Ethics, and Governance</a>, consensus report, doi 10.17226/26078; its Summary, read 29 December 2026 (Findings II.1 and IV.1).</li>
<li>Not read: the <a href="https://www.hta.gov.uk/">Human Tissue Authority’s pages</a>, which would have checked the consent rules in the regulator’s own guidance; the <a href="https://www.legislation.gov.uk/asp/2006/4/contents">Human Tissue (Scotland) Act 2006</a>, which would have said what applies in Scotland; <a href="https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-A/part-46/subpart-A/section-46.101">45 CFR 46.101</a> and <a href="https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-A/part-46/subpart-A/section-46.104">46.104</a>, which would have said which US studies the Common Rule applies to and which are exempt; <a href="https://www.legislation.gov.uk/ukpga/1986/14/section/1">section 1 of the Animals (Scientific Procedures) Act 1986</a>, which would have said which animals it protects; and <a href="https://www.ecfr.gov/current/title-21/chapter-I/subchapter-A/part-58">21 CFR Part 58</a>, the Good Laboratory Practice regulation the FDA guidance names.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now ask the replacement question before the animal question, name the 3Rs as the NC3Rs defines them, and say for a named rule whose it is, where it applies and when, and what you did not read. You can tell an approval, a report and the evidence apart. And you can read a record of animal studies by what each study reports about its design and by what is missing: in our simulation the plain pool sent a useless treatment on in {goF(A, 'pool_published')} of records, the checklist reader in {goF(A, 'checklist_only')} at the cost of most real effects, saying no in none and helping with nothing, and the simple rivals that adjust by a published bias or raise a bar did better only when the number they were told was right.</Prose>
<Prose>In one line: before a human study, read the record by design and by its drawer, and say which rule allowed each piece of evidence, without taking any of them for proof.</Prose>
<Prose>Lessons that connect: <a href={comparative}>Comparative Neural Systems, Model Organisms and Translation</a> for which animal answers which question; <a href={design}>Neuroscience Experimental Design, Pseudoreplication and Statistical Power</a> for what one sample is and how many animals a study needs; <a href={opener}>Neural Engineering: From Biological Questions to Engineered Systems</a> for rivals and limits; <a href={glia}>Neural Cell Biology</a> for what can and cannot be read from a falling count of cells around an electrode; and <a href={invivo}>In-Vivo &amp; Awake-Behaving Electrophysiology</a>, which builds on this lesson.</Prose>
</section>
</div>,
};
