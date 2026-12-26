import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FlowCheck } from '../../components/lesson-labs/LessonFlow.jsx';
import { LengthFigure, LineupFigure, ListenFigure, ResultFigure, StripFigure } from '../../components/lesson-labs/ssl-audio-reading-flow/SslauFigures.jsx';
import { HoleLab, MinutesLab, NamesLab } from '../../components/lesson-labs/ssl-audio-reading-flow/SslauLabs.jsx';
import { Table } from '../../components/lesson-labs/ssl-audio-reading-flow/SslauShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/ssl-audio/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const A = ({ to, children }) => <a href={`/learn/topic/${to}`}>{children}</a>;
const SAMPLING = 'audio-sampling-spectrograms-speech-data-pipelines', WRITING = 'speech-recognition-asr-text-to-speech-tts', CONTRAST = 'contrastive-learning-simclr-moco-infonce-loss', MASKED = 'masked-autoencoders-mae-beit-data2vec', RULER = 'ssl-augmentations-invariance-representation-evaluation';
const KMEANS = 'k-means-hierarchical-clustering', VQ = 'vq-vae-discrete-latent-spaces', TOKENS = 'multimodal-tokenization-visual-audio-video', MUSIC = 'audio-music-generation-audiolm-musicgen-udio-suno', VOICES = 'speaker-diarization-verification', DISTIL = 'self-distillation-byol-dino-dinov2', TAGGING = 'audio-classification-sound-event-detection', VIDEO = 'self-supervised-learning-for-video-videomae-v-jepa-2';
export default { title: 'SSL for Audio & Speech (wav2vec 2.0, HuBERT, AudioMAE)', readTime: '~45 min read + programs and practice', hasIntegratedGuide: true, content: () => <div className="sslau-lesson lesson-flow neural-lesson neural-lesson-neutral">
<Prose>A shoebox of cassettes stands on Mira’s kitchen table. For years somebody in the village let a recorder run on winter evenings while people told stories, in a language that hardly anybody writes. Mira would like to search the tapes. Mira’s aunt can still write the language, but one minute of tape takes an hour of an afternoon, and after four minutes the aunt is tired. So there is an hour of talk and four written minutes. Is the rest of the box of any use to a program, if nobody will ever say what is on it?</Prose>
<Prose>In our experiment it is. A network that first listened to the unwritten hour makes 14 mistakes in 100 sounds after four written minutes, where the same network without the hour makes 23. But a small hand-made rule, which needs no hour at all, already gets down to 17. The best result <em>with four written minutes</em>, 12, comes from using both. More writing would still beat it: sixteen written minutes and the hand rule, without the hour, make 11.</Prose>
<LessonIntro prerequisites={<>frames and bands, as in <A to={SAMPLING}>Audio Sampling, Spectrograms & Speech Data Pipelines</A>; learning to write without times (CTC), as in <A to={WRITING}>Speech Recognition (ASR) & Text-to-Speech (TTS)</A>; hiding and guessing, as in <A to={MASKED}>Masked Autoencoders (MAE, BEiT, data2vec)</A>; and fair exams, as in <A to={RULER}>SSL Augmentations, Invariance & Representation Evaluation</A>. For section 6 also the line-up of <A to={CONTRAST}>Contrastive Learning (SimCLR, MoCo, InfoNCE Loss)</A>.</>}>Find out what a network can learn from speech that nobody has written down, how much writing that saves, and how wav2vec 2.0, HuBERT and Audio-MAE do it.</LessonIntro>
<Prose opening="route">For a first pass, read sections 1 to 5 and 8, and do practices 1, 2 and 5. Section 8 answers the question of the shoebox. Section 6 is marked “Deeper” and can wait; section 7 is short and tells about the published systems.</Prose>

<H2>{"1. An hour and four minutes"}</H2>
<Prose><strong>The language in our experiment is invented.</strong> A program made up its 12 sounds, its 60 words, its speakers and its recordings. So we know every true answer, which nobody does for a real shoebox. We say nothing about how it sounds.</Prose>
<Prose>One box holds an hour: 1,500 short recordings of 40 people. Of the first 25 recordings we know the row of sounds, which is one written minute; of the first 100, four minutes; of the first 400, sixteen. The recordings go round the 40 people in turn, so even the single written minute holds 25 voices. We call these the <strong>written minutes</strong>. In real life they are the expensive part.</Prose>
<Prose>The exam uses 20 <em>other</em> people whom no program has met. A program hears a recording and writes down the row of sounds. We count how many sounds must be changed, added or struck out to make the row right, and divide by the number of true sounds. These are the <strong>edits per sound</strong>, counted like the word errors in <A to={WRITING}>Speech Recognition (ASR) & Text-to-Speech (TTS)</A>. 0 is perfect. Lower is better.</Prose>
<Prose>Four ways to use the box compete:</Prose>
<ul><li><strong>Written minutes only.</strong> A network learns from what the aunt wrote. The rest of the box stays closed.</li>
<li><strong>The hand rule.</strong> People have longer or shorter throats, and that moves their whole voice up or down. So for each recording try a few shifts, and keep the one that makes it most like the written minutes. The rule looks at their sound only, not at what the aunt wrote. Then the same network learns from the written minutes.</li>
<li><strong>The listener.</strong> The network first listens to the whole hour, with an exercise that needs no writing. Sections 2 and 3 build it. Then it learns from the written minutes.</li>
<li><strong>Both:</strong> hand rule first, then listening.</li></ul>
<Prose>You should know one more thing before you see results. <strong>We changed the language once, after a rival had won.</strong> In a first version speakers differed in the length of the throat, in pitch, tempo and microphone, and in nothing else. There the hand rule beat the listener. With four written minutes and a simple reader on top, the rule made 0.15, 0.17 and 0.10 edits per sound in three such languages, the listener 0.19, 0.20 and 0.28. (That listener had practised for a third of the time and with other holes.) Then we let every speaker say every sound in a slightly personal way, added noise, let the sounds glide more slowly into each other and took fewer words. Real people do differ like that, but the change also makes life harder for exactly this rule. So in section 5 we take the personal ways out again and look once more.</Prose>
<Prose>How can a recording teach anything without its writing?</Prose>
<H2>{"2. Sound does not come in pieces, so hide a stretch"}</H2>
<Prose>A photograph can be cut into patches, and a sentence into words. What does a tape look like? As in <A to={SAMPLING}>Audio Sampling, Spectrograms & Speech Data Pipelines</A>, we turn it into a row of <strong>frames</strong>. One frame describes a short moment by the strength of the sound in 24 bands, from low to high. A new frame comes every 20 milliseconds. Here two speakers of our invented language say the same words:</Prose>
<StripFigure />
<Prose>Three things are different from a picture.</Prose>
<ul><li><strong>It runs in one direction and it runs on.</strong> Neighbouring frames nearly repeat each other. In our tapes the next frame belongs to the same sound in 83 of 100 cases.</li>
<li><strong>Nothing marks where a sound ends.</strong> One glides into the next. The grey row under the drawing is known to our program and to nobody who only has the tape.</li>
<li><strong>The same sound looks different from another throat.</strong> A shorter throat moves the bright bands up. That is no other word, only another person.</li></ul>
<Prose>In pictures and text a network can learn by filling in what we hide, and nobody has to label anything (<A to={MASKED}>Masked Autoencoders (MAE, BEiT, data2vec)</A>). Let us try that here. Hide half of the frames, drawn one by one. Is a hidden frame a real question?</Prose>
<Prose>Hardly. The frame beside it is usually visible and usually shows the same sound. So we hide several frames in one go, a <strong>stretch</strong> of <M>{"M"}</M> frames. At every frame a stretch starts with a small chance <M>{"p"}</M>. Stretches may overlap. What is hidden in the end is a <strong>hole</strong>. Lengthen the stretch, keep the hidden half, and watch what the neighbour still knows:</Prose>
<HoleLab />
<Prose>One recording could be a special case. These are averages over 300 recordings by 40 people:</Prose>
<Table caption="Half of all frames hidden, in stretches of different length" headings={['Frames in a stretch', 'Nearest visible frame has the same sound', 'Sounds hidden from first to last frame']} rows={[['1', '77%', '3%'], ['2', '70%', '8%'], ['4', '58%', '18%'], ['8', '40%', '32%'], ['16', '26%', '40%']]} />
<Prose>With 16 frames the neighbour is nearly useless. Is the question then hopeless? No, because a language has habits. If you know nothing at all and always guess the commonest sound, you are right in 13 of 100 cases. If you know the sound before, 24. If you know both neighbouring sounds, 52. <strong>So a hole should be long enough that copying fails, and what is left to go by is the language itself.</strong> That is the idea. Section 7 checks what it is worth.</Prose>
<H3>{"How many stretches?"}</H3>
<Prose>Suppose you want a certain share of the frames hidden. How large must <M>{"p"}</M> be? A frame stays visible only if none of the last <M>{"M"}</M> frames started a stretch. Each of them had to stay quiet, with chance <M>{"1-p"}</M>. So the hidden share <M>{"r_{\\text{mask}}"}</M> is</Prose>
<Equation>{"r_{\\text{mask}} = 1 - (1 - p)^{M}"}</Equation>
<Prose>wav2vec 2.0, a system we meet in section 6, starts a stretch at 6.5% of its steps and hides 10 steps each time. That gives <M>{"1 - 0.935^{10} = 0.489"}</M>, so about half. And how long is a hole on average, if stretches can join? A hole begins where a visible frame is followed by a hidden one, which happens with chance <M>{"(1-r_{\\text{mask}})\\,p"}</M> at every frame. Divide the hidden share by the number of beginnings:</Prose>
<Equation>{"\\text{mean hole} = \\frac{r_{\\text{mask}}}{(1-r_{\\text{mask}})\\,p}"}</Equation>
<Prose>Here it is <M>{"0.489 / (0.511 \\cdot 0.065) = 14.7"}</M> steps. The paper reports the same 14.7, or 299 milliseconds. (Both formulas need starts that are independent, and a place far from the ends of the recording.)</Prose>
<FlowCheck prompt="You keep M = 10 and raise p until 80% of the frames are hidden. Do only the holes become more numerous, or also longer?"><Prose>Longer too. The chance p is now 1 − 0.2^(1/10) = 0.149, and the mean hole is 0.8 / (0.2 · 0.149) = 26.9 frames. Stretches run into each other. Share and length of holes cannot be read off from M alone.</Prose></FlowCheck>
<Prose>Now a hole is a question. In which words should the network answer?</Prose>

<H2>{"3. Names for what is in the hole"}</H2>
<Prose>It could draw the hidden frame, all 24 bands. We know the trouble with that from <A to={MASKED}>Masked Autoencoders (MAE, BEiT, data2vec)</A>: if two sounds are possible, the best drawing is the average of both, which is neither. It would be better to answer “probably this one, perhaps that one”. For that we need a list to choose from. But nobody has told us the sounds of the language.</Prose>
<Prose>So we make a list ourselves. Take all frames of the hour and sort them into 50 heaps of similar frames, with <A to={KMEANS}>k-means</A>. The number of the heap is the <strong>name</strong> of the frame. It is not a word and not a letter. It is only a number that similar frames share.</Prose>
<ListenFigure />
<Prose>Now the exercise is complete. The network hears the tape with its holes. For every hidden frame it spreads its trust over the 50 names, and the loss is small if much of it lies on the right one. We call a network that was trained like this a <strong>listener</strong>. This is the first half of a method named HuBERT (Hsu and colleagues, 2021), which sorts frames into 100 heaps before the first training. Our copy is much smaller.</Prose>
<H3>{"How good are such names?"}</H3>
<Prose>Poor. A heap mixes sounds that look alike, and one sound is spread over several heaps, because throats differ. In our experiment the true sounds are known, so we can measure it. How much of our doubt about the sound disappears when we are told the name?</Prose>
<Prose>Take a small case: two sounds, a and s, with 100 frames each, and two heaps. Heap 1 holds 90 frames of a and 10 of s, heap 2 the other way round. Before we hear the name, the doubt is that of a fair coin, <M>{"\\ln 2 = 0.693"}</M> nats. After it, the sound is one of 90 against 10, and the doubt is</Prose>
<Equation>{"-0.9\\ln 0.9 - 0.1\\ln 0.1 = 0.325"}</Equation>
<Prose>So the names take away <M>{"1 - 0.325/0.693 = 0.531"}</M> of the doubt. Papers call this share PNMI. We say <strong>how much the names tell</strong>: 0 is nothing, 1 is everything.</Prose>
<NamesLab />
<Prose>Splitting a heap never makes this number smaller, even if the split is made blindly. So compare only lists with equally many names.</Prose>
<Prose>On our tapes the 50 names tell between 0.52 and 0.62, depending on the language. In the HuBERT paper, 100 heaps of plain spectral features tell 0.25 about the speech sounds of real recordings (its Table IV; the table in our section 6 comes from another one and has 0.243).</Prose>
<Prose>That is a strange teacher. It is wrong about a good part of what matters, and nobody corrects it. Can a pupil become better than such a teacher? There is a reason for hope. Whatever is random in the names cannot be guessed from the rest of the tape. What <em>can</em> be guessed is what the surroundings and the name have in common, and that is mostly the language. Let us test it.</Prose>
<H2>{"4. Listen, then learn to write"}</H2>
<Prose>The network is small. Every three neighbouring frames become 128 numbers, and three transformer layers let every place look at the whole recording. It listens for 6,000 steps, 16 recordings at a time, with half of all frames hidden.</Prose>
<Prose>In this main run the frames are hidden <em>one by one</em>, although section 2 spoke for stretches. We tried both, and for writing single frames did a little better. Section 7 comes back to this.</Prose>
<Prose>Then we throw the 50 answers away and put 13 new ones in their place: the 12 sounds, and a blank for “nothing new”. With the written minutes and CTC <em>all</em> weights of the network go on learning. The other ways use the same network, the same steps and the same number of trials to find a good step size for writing. (The listeners had a few more trials for the listening. None of them changed the choice.) We tested them in seven new languages, each with its own words and people:</Prose>
<ResultFigure />
<Table caption="Edits per sound for people nobody has met, average of seven languages. Lower is better" headings={['Way', '1 written minute', '4 written minutes', '16 written minutes']} rows={[
['written minutes only', '0.425', '0.228', '0.131'],
['hand rule', '0.315', '0.173', '0.105'],
['listener', '0.274', '0.145', '0.087'],
['hand rule and listener', '0.201', '0.123', '0.080'],
['straight reader on spectra', '0.562', '0.402', '0.391'],
['straight reader after the hand rule', '0.422', '0.278', '0.250'],
['straight reader on names', 'not run', '0.415', 'not run'],
['straight reader on names after the hand rule', 'not run', '0.309', 'not run'],
['straight reader on the frozen network, nothing heard', '0.550', '0.396', '0.289'],
['straight reader on the frozen listener', '0.299', '0.195', '0.178'],
['straight reader on hand rule and frozen listener', '0.201', '0.146', '0.135']]} />
<Prose>The first four rows are whole networks. The others are the simplest rivals: a <strong>straight reader</strong>, one weighted sum per sound, that sees nine frames at a time. What it sees changes from row to row, and in the last rows the network below it is <strong>frozen</strong>, that is, it learns nothing more.</Prose>
<Prose>Read the upper four rows first. The order is the same at every number of minutes and in each of the seven languages. Listening helps: with four written minutes it takes the edits from 0.228 to 0.145. The hand rule, which learned nothing and heard nothing but the written minutes, already gets more than half of that gain. And the two are not alternatives. Together they make 0.123, fewer than either alone.</Prose>
<Prose>Now the question from section 3: can a pupil be better than its teacher? Compare the straight readers at four minutes. If the reader sees only the <em>names</em>, it makes 0.415. If it sees what the frozen listener holds, 0.195. The names alone are no better than plain spectra (0.402). So what helps is not the list of names. It is the work of guessing them from the surroundings. The frozen network without listening makes 0.396, so it is not the shape of the network either.</Prose>
<Prose>One simple rival wins inside this table. A frozen listener with a straight reader (0.195) loses to the hand rule with a whole network that learns (0.173). Without the rule, listening pays off fully only if the network may go on learning. With the rule before it, the frozen listener makes 0.146, about as few as the tuned listener without the rule.</Prose>
<H2>{"5. What the hour saved, and what it did not"}</H2>
<Prose>“Saves transcripts” should mean: with so many written minutes you get as far as somebody else with so many more. Move the line and read it off:</Prose>
<MinutesLab />
<Prose>We measured at 1, 4 and 16 minutes and nowhere between, so the lab gives only ranges.</Prose>
<Prose>Do four minutes with the hour equal sixteen without it? We compare the two in the same seven languages. The listener with four minutes makes 0.014 edits per sound <em>more</em> than written minutes only with sixteen. Seven languages are few, so we add a range: 0.004 to 0.023 more. It is a 95% interval, explained in <A to={RULER}>SSL Augmentations, Invariance & Representation Evaluation</A>. So the listener alone comes close to a saving of four times, and does not quite reach it.</Prose>
<Prose>That was the weakest rival. Now take the best simple one:</Prose>
<Table caption="Four written minutes and the hour, against sixteen written minutes without the hour. Edits per sound, difference in the same seven languages, 95% interval. Above 0: four minutes are worse" headings={['With four minutes', 'Against sixteen, written minutes only', 'Against sixteen, with the hand rule']} rows={[['listener', '+0.014 (0.004 to 0.023)', '+0.040 (0.030 to 0.049)'], ['hand rule and listener', '−0.009 (−0.022 to 0.005)', '+0.017 (0.007 to 0.027)']]} />
<Prose>The rule and the listener together do reach four times, if the other side has nothing but its written minutes. But whoever has sixteen minutes can use the hand rule too, for free, and is then ahead of both. <strong>Against the best simple rival the hour saves less than four times the writing.</strong> A report that names only the first column makes its method look better than it is.</Prose>
<Prose>The listener’s lead over the hand rule also shrinks as writing grows: 0.041 with one minute, 0.028 with four, 0.018 with sixteen. And with sixteen minutes, adding the rule to the listener gives only 0.007 more, with an interval that ends at zero.</Prose>
<Prose>Part of the value of adding the rule could come from the step size, since every way got its own best one. In the two languages where we chose the steps, rule and listener together were ahead by 0.020 with their own steps, and by 0.013 with the same step. So about a third of that lead may be tuning.</Prose>
<H3>{"Back to the kinder language"}</H3>
<Prose>In section 1 we confessed that the language was made harder after the hand rule had won. So here are three more languages in which nobody has a personal way of saying single sounds. Everything else is as before:</Prose>
<Table caption="Edits per sound with four written minutes, three control languages" headings={['Way', 'Average', 'Each language']} rows={[['written minutes only', '0.145', '0.123, 0.153, 0.159'], ['hand rule', '0.098', '0.067, 0.107, 0.121'], ['listener', '0.088', '0.062, 0.101, 0.101']]} />
<Prose>The listener is still ahead, but by 0.010 and not by 0.028. If speakers differ mostly in ways that a rule can undo, write the rule first. In our languages the hour gained more over the rule where people also differed in ways that the rule does not know. In the first version, with a frozen listener, the rule even won.</Prose>
<FlowCheck prompt="Your speakers all use one good microphone and differ mainly in throat length. You have an hour of tape and one free afternoon of the aunt. What do you try first?"><Prose>The hand rule, because it costs minutes and works from the first written recordings. Then listening on top of it, examined on people who are not in the box. Do not skip the first step: without it you would credit the hour with something that a few shifts do as well.</Prose></FlowCheck>
<H2>{"6. Deeper: a network that makes its own names"}</H2>
<Prose>This section can wait. It holds the two ideas that made such training famous, and it relies on papers and pencil only. We did not run either of them in our final experiment.</Prose>
<H3>{"Sort again"}</H3>
<Prose>The first names came from raw spectra. Now there is a listener, and its features may be a better thing to sort. So let it hear the tapes, take the features of one of its middle layers, sort <em>those</em> into heaps, and train on the new names. This is the second half of HuBERT. Do the names improve? The paper measured both things that we care about:</Prose>
<Table caption="HuBERT, base size, 960 hours of English without transcripts. Word errors: after learning from written speech, on LibriSpeech dev-other (Table V of the paper)" headings={['Names from', 'Heaps', 'How much they tell', 'Word errors']} rows={[['spectral features', '100', '0.243', '17.9%'], ['spectral features', '500', '0.276', '18.4%'], ['layer 6 after the first training', '500', '0.637', '11.9%'], ['layer 9 after the second training', '500', '0.704', '10.8%'], ['a trained recogniser (not a fair rival)', '8,976', '0.809', '10.4%']]} />
<Prose>At equal numbers of heaps, 500, names from the first listener tell far more than names from spectra, and the word errors fall by a third. The next round adds about one point. The last row is a ceiling: its names come from a recogniser that had transcripts.</Prose>
<Prose>The same table answers another question. What if the network is paid for naming the <em>visible</em> frames instead of the hidden ones? With names from spectra the errors rise from 17.9% to 96.4%. A visible frame can simply be looked up, and nothing about the language is needed.</Prose>
<H3>{"Pick the right one from a line-up"}</H3>
<Prose>wav2vec 2.0 (Baevski and colleagues, 2020) came a year earlier and does without any sorting beforehand. The network owns the list of names itself and changes it while it learns. Such a list is a <strong>codebook</strong>, as in <A to={VQ}>VQ-VAE & Discrete Latent Spaces</A>. In fact it owns two small books with 320 entries each. A frame gets one entry from each book. That makes <M>{"320 \\cdot 320 = 102{,}400"}</M> possible names out of only 640 stored entries. How many of them are really used is another matter.</Prose>
<Prose>There is a danger. If the network makes both the answers and the names, it could give everything the same name and always be right. So the task is changed: do not say the name, <em>pick it out of a line-up</em>. Beside the true code of the hidden frame stand 100 codes from other hidden frames <em>of the same recording</em>. That is the exercise of <A to={CONTRAST}>Contrastive Learning (SimCLR, MoCo, InfoNCE Loss)</A>, played inside one tape. The speaker and the microphone are the same for all candidates, so they do not help to tell them apart.</Prose>
<LineupFigure />
<Prose>Why is the second 3·7 struck out? Suppose <M>{"m"}</M> of the wrong candidates are equal to the true one. They get exactly the same score, whatever the network knows. Then the true one can never get more than <M>{"1/(1+m)"}</M> of the trust, and the loss cannot fall below</Prose>
<Equation>{"\\ln(1 + m)"}</Equation>
<Prose>With one equal candidate that floor is <M>{"\\ln 2 = 0.69"}</M>. The network would be blamed for something nobody can do. The authors’ program therefore strikes equal candidates out. A second term in their loss pushes the network to use all entries of its books about equally often. Practice 3 shows what goes wrong if it does not.</Prose>
<Prose>Does it need codes at all? The paper took them away in turn, and these are all four rows:</Prose>
<Table caption="wav2vec 2.0, Table 4: word errors on LibriSpeech dev-clean and dev-other together, average of three trainings" headings={['What the network hears', 'What it must pick', 'Word errors']} rows={[['continuous features', 'codes', '7.97%'], ['continuous features', 'continuous features', '8.58%'], ['codes', 'continuous features', '11.18%'], ['codes', 'codes', '12.18%']]} />
<Prose>So codes help a little as answers and hurt as input. Hearing through codes loses detail that writing needs.</Prose>
<H3>{"What such units are good for"}</H3>
<Prose>A row of names is a piece of speech written in an alphabet that no human made. Join repeats, and a recording becomes a short row of numbers that a language model can read and continue. <A to={TOKENS}>Multimodal Tokenization (Visual, Audio, Video)</A> and <A to={MUSIC}>Audio/Music Generation (AudioLM, MusicGen, Udio, Suno)</A> build on this. Keep in mind what was sorted. Heaps that ignore the throat are good for writing and useless for telling who speaks (<A to={VOICES}>Speaker Diarization & Verification</A>).</Prose>
<H2>{"7. Did long holes help? And what is used in practice"}</H2>
<Prose>Section 2 promised a check. We trained a second listener on the same tapes, with the same names and the same half of the frames hidden, but in stretches of eight. Then we gave both listeners two exams.</Prose>
<Prose>The first is made for long holes. We hide one whole sound with two frames on each side, and a straight reader must name it from what the listener holds in the middle of the hole. The second is writing, as before.</Prose>
<LengthFigure />
<Prose>Long holes do what they were made for, and that did not help with writing. A lost sound is named rightly in 47 of 100 cases after stretches, in 36 after single frames, and in 25 by a network that never listened. In writing the stretches were <em>worse</em>, by 0.014 edits per sound (0.004 to 0.024).</Prose>
<Prose>One caution about the size of that difference. The stretch listener never had its own search for the step size of writing; it took the one that was best for single frames. In our two tuning languages that choice alone moves the single-frame listener by 0.005 to 0.010 between neighbouring steps, and by more across the whole list. We did try two step sizes for the <em>listening</em> on both, and stretches lost at each: 0.118 against 0.096, and 0.115 against 0.102. So the direction will probably stay, but the 0.014 may not.</Prose>
<Prose>Do not think too highly of the 47 either. A simple table that is told both true neighbouring sounds, and nothing else, gets 52. The listeners must first hear those neighbours, so the comparison is hard on them. Still, neither shows more knowledge of the language than that table.</Prose>
<Prose>In short, <strong>an exercise trains what it asks for</strong>. Whether that is what you need is a second question, and only the exam you care about answers it.</Prose>
<Prose>The wav2vec 2.0 paper found the opposite. With holes of a single step, it says, “the task becomes trivial”, and writing was poor afterwards. Among longer stretches 10 steps were best: 8.33% word errors with 8, 7.97% with 10, 8.19% with 12 and 8.43% with 15. Its conditions were very different. The network hears the raw wave, has 12 to 24 layers, must pick codes that it makes itself, and trains for hundreds of thousands of steps on real English. Ours sees finished spectra, has 3 layers, names fixed heaps, and trains for 6,000 steps in a language of 60 words. We did not study which of these differences matters. So do not take single frames from our page into a speech system. Take the habit of testing it.</Prose>
<H3>{"The published systems side by side"}</H3>
<Prose>All of them hide and ask. They differ in who makes the answer.</Prose>
<Table caption="Five ways to listen without a transcript" headings={['System', 'What is hidden', 'What is the answer', 'Who makes the answer']} rows={[
['wav2vec 2.0 (2020)', 'stretches of 10 steps of 20 ms, about 49%', 'the right code in a line-up with 100 wrong ones', 'the network itself, while it learns'],
['HuBERT (2021)', 'stretches of 10 steps, starts at 8% of the steps', 'the number of a heap', 'k-means, before each training'],
['BEST-RQ (2022)', 'stretches of 400 ms', 'the nearest entry of a book', 'a random projection and a random book that never change'],
['data2vec (2022)', 'as wav2vec 2.0', 'features: the mean of the top eight layers', 'a slow copy of the network that hears the full tape'],
['Audio-MAE (2022)', '80% of the patches of a spectrogram, at random', 'the hidden part of the drawing', 'the recording']]} />
<Prose>The third row is worth a pause. A random rule that nobody trained makes the names, and after learning from 960 written hours the recogniser made 1.6% and 2.9% word errors, just as with names from learned codebooks (1.6% and 2.9%, 1.6% and 3.1%). The names need not be good. But they are still made from the sound: equal frames get equal names. And the authors saw better names win when there were few recordings to listen to. That is the case of a shoebox.</Prose>
<Prose>data2vec asks for features of a slow copy, as explained in <A to={MASKED}>Masked Autoencoders (MAE, BEiT, data2vec)</A>. Nothing about that step is special to sound.</Prose>
<Table caption="Ten written minutes of English, word errors on LibriSpeech test-other, all with the same small language model (data2vec paper, Table 2)" headings={['System', 'Base size, 960 hours heard', 'Large size, about 60,000 hours heard']} rows={[['wav2vec 2.0', '15.6%', '10.3%'], ['HuBERT', '15.3%', '10.1%'], ['data2vec', '12.3%', '8.4%']]} />
<Prose>Ten minutes! But read the caption again: a <strong>language model</strong> helped. It has read a great deal of English text and repairs the spelling. The wav2vec 2.0 paper also prints the large network alone after ten written minutes: 40.2% word errors on clean speech and 38.7% on harder speech. With its best language model it is 4.8% and 8.2%. Most of the way from 40 to 5 is English text, and Mira’s language has hardly any.</Prose>
<H3>{"Audio-MAE: sound as a picture after all"}</H3>
<Prose>Audio-MAE (Huang and colleagues, 2022) goes the other way. It takes ten seconds of sound as a picture of 1,024 moments by 128 bands and cuts it into 512 patches of 16 by 16. It hides 80% of them at random, so the encoder sees about 102, and a decoder draws the rest. In this training random patches worked better than hiding whole moments or whole bands; for learning from labels afterwards it was the other way round.</Prose>
<Prose>It is also examined on other things. Its main exam is to say <em>what</em> is heard, a dog, rain or an engine: 47.3 mAP on AudioSet with two million clips (what that score means is in <A to={TAGGING}>Audio Classification & Sound Event Detection</A>). It also names single spoken commands with 98.3% and speakers with 94.8%. The paper does not test writing down speech. So its numbers and those above cannot be put in one order.</Prose>
<H3>{"What the layers hold"}</H3>
<Prose>Which layer should you read? Pasad and colleagues (2021) compared the layers of wav2vec 2.0 with known features: the first resemble the spectrum, the middle ones carry speech sounds, later ones words, and the last ones turn back towards the input. In a second study (2022) models trained like HuBERT kept sounds and words up to the top layers. So try the layers on a small exam of your own, and do not take the last one by habit.</Prose>
<H2>{"8. Back to the shoebox"}</H2>
<Prose>Is the rest of the box of any use, if nobody will ever say what is on it? In our invented language, yes. With four written minutes, a network that had listened to the hour made 14 mistakes in 100 sounds, not 23. But a rule of a few lines, with no hour at all, made 17. Both together made 12. That is the best we measured with four written minutes, but not the best use of a longer effort. Sixteen written minutes with the hand rule, and without the hour, make 0.105 edits per sound against 0.123, and that lead of 0.017 has an interval from 0.007 to 0.027. So the hour does not replace twelve more minutes of writing.</Prose>
<Prose>What did the network learn from the hour? It learned to guess from its surroundings which <em>kind</em> of frame is missing. For that it had to find what stays the same when people and noise change. It never learned what anything is called. That is what the four minutes are for.</Prose>
<Table caption="Which way, when? From our seven invented languages" headings={['You have', 'What did best', 'What to keep in mind']} rows={[
['written minutes, no other tapes', 'hand rule, then learn', 'better than written minutes only at 1, 4 and 16 minutes'],
['an hour of tapes and 1 or 4 written minutes', 'hand rule, listening, then learn', 'here the hour is worth most'],
['a choice: the hour with 4 written minutes, or 16 written minutes without it', '16 written minutes with the hand rule', '0.105 against 0.123 for rule and listener with 4'],
['an hour and 16 written minutes', 'hand rule, listening, then learn', '0.080, the lowest on this page; the lead over the listener alone is almost nothing (0.007)'],
['speakers who differ little beyond throat and microphone', 'not settled: listener 0.088, hand rule 0.098, in three languages', 'both together were not run there'],
['little time for training', 'hand rule, frozen listener, straight reader', '0.146 at four minutes; without the rule 0.195']]} />
<Prose>For Mira that makes a plan. Let the aunt write short pieces from <em>many</em> different speakers, not one long story. That is how our written minutes were made; one long story we did not test. Keep a few speakers out of everything, as an exam. Run the hand rule first and write down its result. Then try listening on top of it. For real speech start from a published listener, since those have heard thousands of hours; we did not test that here.</Prose>
<Prose>And here is what our page cannot tell Mira. The language is invented, with 60 words in random order, so the numbers are not a forecast for real tapes. We did not test two obvious ways to stretch the written minutes: practising on copies that are shifted up and down, and letting a trained network write out the hour and learn from its own writing. We did not run a second round of names. An hour is also very little to listen to; the published systems heard hundreds or thousands.</Prose>
<H2>{"Run it yourself"}</H2>
<Prose>The first program does the arithmetic of section 2, the second that of section 3. They need NumPy only and take seconds.</Prose>
<Program file="holes.py" />
<Output file="holes.stdout.txt">{`wav2vec 2.0: starts 0.065, stretches of 10: hidden 0.489, mean run 14.7 steps
next frame has the same sound: 0.83
stretch  start chance  mean run  neighbour knows  sounds hidden whole
      1         0.500       2.0             0.77                 0.03
      2         0.293       3.4             0.70                 0.08
      4         0.159       6.3             0.58                 0.18
      8         0.083      12.0             0.40                 0.32
     16         0.042      23.6             0.26                 0.40
best guess of a sound: nothing known 0.13, sound before 0.24, both neighbours 0.52
four equal candidates beside the true one: loss at least ln 5 = 1.61`}</Output>
<Program file="names.py" />
<Output file="names.stdout.txt">{`two heaps, 90 and 10 of 100: the names remove 0.531 of the uncertainty
50 heaps of spectra: 0.570
50 heaps of after the hand rule: 0.655
50 names drawn at random, without looking at the sound: 0.004`}</Output>
<Prose>The third goes the whole way once, from making the tapes to writing down new speakers. It is a shortened copy of our experiment, with a third of the tapes and few steps, so that it runs without a graphics card. One run in one small language proves nothing. It is there to be read and changed:</Prose>
<Program file="listen.py" />
<Output file="listen.stdout.txt">{`loss of the names in the holes: 3.99 at the start (a blind guess: 3.91), 1.80 at the end
100 written recordings, edits per sound for new speakers:
  only the written recordings  0.365
  listened first               0.276`}</Output>
<Prose>The network itself is in <a href={files + 'listener.py'}><code>listener.py</code></a>, the invented tapes in <a href={files + 'tapes.py'}><code>tapes.py</code></a>, and the measured experiment in <a href={files + 'study.py'}><code>study.py</code></a>. The <a href={files + 'README.md'}>README</a> says how to run them, and <a href={files + 'data-provenance.md'}>where the numbers come from</a> lists every setting we tried.</Prose>
<Prose>With real speech you would start from a trained listener. The library <code>transformers</code> has <code>Wav2Vec2ForCTC</code> and <code>HubertForCTC</code>, which put a CTC layer on top of one. HuBERT expects the raw wave with 16,000 numbers per second. We did not download or run these models.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 and 2 need paper. Tasks 3 to 5 ask for judgement, and 6 is a plan of your own.</Prose>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Another clock — core"}</H3>
<Prose>Your frames come every 10 milliseconds, not every 20. You want 40% of them hidden, in stretches of 20 frames. With which chance must a stretch start at a frame? How long is a hole on average, in milliseconds?</Prose>
<details><summary>Hint</summary><Prose>Solve the first formula of section 2 for p. The chance to stay visible is 0.6.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"p = 1 - 0.6^{1/20} = 0.0252"}</M>. The mean hole is <M>{"0.4 / (0.6 \\cdot 0.0252) = 26.4"}</M> frames, or about 264 milliseconds. A stretch alone lasts 200; the rest comes from stretches that join.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Three heaps, and then many — core"}</H3>
<Prose>Eighty frames, forty of each of two sounds. Heap 1 holds 30 frames of the first sound and none of the second, heap 2 holds 10 and 10, heap 3 holds 0 and 30. How much do the names tell? A colleague sorts the same 80 frames into 80 heaps and proudly reports the best value there is. What happened?</Prose>
<details><summary>Hint</summary><Prose>In which heaps is any doubt left, and which share of all frames lies there?</Prose></details>
<details><summary>Solution</summary><Prose>In heaps 1 and 3 no doubt is left. In heap 2 it is the full <M>{"\\ln 2"}</M>, for a quarter of the frames. So a quarter of the doubt stays and the names tell 0.75. With 80 heaps every frame has its own name. Each name then belongs to one sound only and the value is 1, but the list is useless: a new frame has no name, and no two frames share anything. Compare lists of the same length, and measure on frames that were not used for sorting.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Too good a loss — diagnosis"}</H3>
<Prose>A small wav2vec 2.0 with 40 wrong candidates starts at a loss of 3.7. After 200 steps it stands at 0.1. The log also says that one code is used at 97 of 100 places. Is the network brilliant? Which loss would you see if equal candidates were <em>not</em> struck out? What do you print next?</Prose>
<details><summary>Hint</summary><Prose>With 97% of the places equal, how many of the 40 wrong candidates usually equal the true code?</Prose></details>
<details><summary>Solution</summary><Prose>The start is a blind guess among 41: <M>{"\\ln 41 = 3.71"}</M>. Afterwards about 39 of the 40 wrong candidates usually carry the same code as the true one. If they are struck out, almost nobody is left in the line-up, and winning is easy. The loss is low because the question has gone. If they were left in, the loss would stay near <M>{"\\ln(1 + 39) = 3.69"}</M> at those places, so 0.1 would be impossible. The low loss itself tells you that this program strikes them out.</Prose><Prose>Print the number of codes in use, the number of candidates that are left in a line-up, and a small exam with written speech beside an untrained network. A stronger push for using all codes, or a slower start, is the usual thing to try. The exam decides, not the loss.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A hall full of presses — transfer"}</H3>
<Prose>A workshop records its presses day and night. One stroke lasts two seconds, and a frame comes every 20 milliseconds. Somebody copies the recipe for speech, stretches of ten frames, about half of everything hidden. What will the network mostly learn? What would you change, and which exam would show whether you were right?</Prose>
<details><summary>Hint</summary><Prose>How many frames has one stroke? How much of it does one stretch cover?</Prose></details>
<details><summary>Solution</summary><Prose>A stroke is 100 frames long, and a stretch covers a tenth of it. Most holes can be filled by joining what stands left and right of them. First measure that, as in the lab of section 2: how often does a rule that copies or draws a straight line between the edges get the hole right? Then try stretches of 50, 100 and 200 frames at the same hidden share. With a machine that repeats itself, even a whole missing stroke can be copied from the stroke before, so look at that rival too.</Prose><Prose>The exam is what the workshop needs, for example telling worn tools from good ones on a press that was never recorded before, with few checked strokes. Beside the listener stand an untrained network and a simple spectral rule. Section 7 is the reason why a harder exercise alone proves nothing.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Nine against sixty — judgement"}</H3>
<Prose>A report says: “With ten minutes of transcripts our listener makes 9% word errors. Trained on the ten minutes alone, the same network makes 60%.” Write down four questions that you would ask before you believe that listening saved so much.</Prose>
<details><summary>Hint</summary><Prose>What else stood behind the 9%? How hard did anybody try for the 60%?</Prose></details>
<details><summary>Solution</summary><Prose>Good ones are these. (1) Was there a language model, and did both sides have it? In section 7 most of the way from 40% to 5% came from there. (2) Did the second arm get its own step size and enough steps? In our own pilot the network without listening looked much worse until it was trained longer. (3) Were the exam’s speakers on the tapes or in the written minutes? (4) Which simple rival is missing, such as a rule that evens out the speakers, or a straight reader? One may also ask how many runs there were, and whether both numbers are on the same exam.</Prose></details></div>
<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Radio from the ringing station — a plan"}</H3>
<Prose>A bird-ringing station has kept 30 hours of radio messages. Three people speak in them. Five minutes are written down, all by the same speaker. The station would like to search the messages, and next year a fourth person joins. Make a plan: what do you listen to, what do you have written, how do you divide it, which rivals do you run? What will you <em>not</em> be able to say at the end?</Prose>
<details><summary>Hint</summary><Prose>With three speakers, how can you ever test a speaker nobody has met?</Prose></details>
<details><summary>Solution</summary><Prose>One plan that works. Ask for some more minutes, spread over all three speakers; ten short pieces are better than one long one. Hold out one speaker completely, tapes and writing, train on the other two, and examine on the third. Do this three times. Run the written minutes alone, a rule against different throats, a listener, and both together, each with its own small search on pieces that are not in the exam. For the final system then use all three speakers.</Prose><Prose>What remains open: three speakers give three results, and that is far too few to promise anything about the fourth. You also cannot carry over “so many minutes are enough” from our page, whose language is invented. If a search for a few words is all that is needed, count found and missed messages, not edits.</Prose></details></div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Baevski and colleagues (2020), <a href="https://arxiv.org/abs/2006.11477">wav2vec 2.0: A Framework for Self-Supervised Learning of Speech Representations</a>. Read section 2, then Table 9 at the end, where the language model is taken away.</li>
<li>Hsu and colleagues (2021), <a href="https://arxiv.org/abs/2106.07447">HuBERT: Self-Supervised Speech Representation Learning by Masked Prediction of Hidden Units</a>. Look for Tables IV and V.</li>
<li>Huang and colleagues (2022), <a href="https://arxiv.org/abs/2207.06405">Masked Autoencoders that Listen</a>. Audio-MAE, with good drawings of what is hidden.</li></ul></section>
<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 26 December 2026 in the web versions of the papers. Results are quoted from their own tables.</Prose>
<ul><li>Baevski and colleagues (2020), <a href="https://arxiv.org/abs/2006.11477">wav2vec 2.0</a>: sections 2 to 4, Tables 1, 4, 5 and 9, appendix A. That equal candidates are struck out stands in <a href="https://github.com/facebookresearch/fairseq/blob/main/fairseq/models/wav2vec/wav2vec2.py">the authors’ program</a>.</li>
<li>Hsu and colleagues (2021), <a href="https://arxiv.org/abs/2106.07447">HuBERT</a>: sections II and IV, Tables II, IV and V.</li>
<li>Chiu and colleagues (2022), <a href="https://arxiv.org/abs/2202.01855">Self-supervised Learning with Random-projection Quantizer for Speech Recognition</a> (BEST-RQ): sections 3 and 4, Table 5, Figure 2.</li>
<li>Baevski and colleagues (2022), <a href="https://arxiv.org/abs/2202.03555">data2vec</a>: Table 2.</li>
<li>Huang and colleagues (2022), <a href="https://arxiv.org/abs/2207.06405">Masked Autoencoders that Listen</a> (Audio-MAE): section 4, Table 2, Figure 4.</li>
<li>Pasad and colleagues (2021), <a href="https://arxiv.org/abs/2107.04734">Layer-wise Analysis of a Self-supervised Speech Representation Model</a>; and (2022), <a href="https://arxiv.org/abs/2211.03929">Comparative Layer-wise Analysis of Self-supervised Speech Models</a>.</li>
<li>Hugging Face, <a href="https://huggingface.co/docs/transformers/model_doc/hubert">HuBERT documentation</a>.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'test_audio.py'}>their tests</a>, and <a href={files + 'data-provenance.md'}>where the numbers come from</a>.</li></ul></section>
<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say why a tape needs other holes than a photograph; choose the chance of a stretch from its length and the hidden share, and work out how long the holes become; make names by sorting frames, and measure how much they tell; explain the line-up of wav2vec 2.0, its two small books, and why equal candidates must go; explain how HuBERT sorts again; and read a claim about saved transcripts with four questions in hand.</Prose>
<Prose>Keep the result with its rival. In our invented languages listening to an hour beat training on the written minutes alone, and it beat a hand rule against different throats, by less. Rule and listener together were best. Against sixteen written minutes with the hand rule, four minutes and the hour were not enough.</Prose>
<Prose>Lessons that continue from here: <A to={DISTIL}>Self-Distillation (BYOL, DINO, DINOv2)</A> explains the slow copy that data2vec uses; <A to={VIDEO}>Self-Supervised Learning for Video (VideoMAE, V-JEPA 2)</A> hides stretches of time in moving pictures; <A to={TOKENS}>Multimodal Tokenization (Visual, Audio, Video)</A> and <A to={MUSIC}>Audio/Music Generation (AudioLM, MusicGen, Udio, Suno)</A> put sound units to work.</Prose>
</section>
</div> };
