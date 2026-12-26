# Where the numbers come from

## Published figures ([source])

- **More, H. L. and Donelan, J. M. (2018).** Scaling of sensorimotor delays in terrestrial mammals. *Proc. R. Soc. B* 285:20180613. Table 1, read on the page image: each component delay of the medial gastrocnemius stretch reflex is a·M^b milliseconds (M in kg): sensing 0.6 (b = 0), nerve conduction 5.3 (0.30), synaptic 0.7 (0), neuromuscular junction 0.9 (0), electromechanical 4.3 (0.21), force generation 17.6 (0.20); the total 31.0 (0.21). The 95 % interval of the force-generation coefficient is ×/÷ 1.4. Running text: the shrew's "just 10 ms", the elephant's "about 180 ms", and nearly constant conduction speed across sizes (the authors' earlier work). Humans are not in the data.
- **Herculano-Houzel, S. (2009).** The human brain in numbers: a linearly scaled-up primate brain. *Front. Hum. Neurosci.* 3:31. Running text: 86 billion neurons and about 1.5 kg (adult male); ten times the neurons give a rodent brain 35 times heavier and a primate brain 11 times heavier; a rodent brain with 86 billion neurons "would be predicted to weigh" 35 kg. The paper prints no exponents.
- **Haynes, E. M., Ulland, T. K. and Eliceiri, K. W. (2022).** *Front. Mol. Neurosci.* 15:867010. Running text for about 100,000 neurons in the fly brain, about 10 million in an adult zebrafish, about 70 million in a mouse; Table 1, read on the page image, for 6.4 billion in the macaque and the scores for imaging, genetics and regeneration.
- **Wang, X., Liu, H., Yang, W. and colleagues (2025).** *eLife* 14:RP102309. 302 neurons in the hermaphrodite worm and 385 in the male, from Cook and colleagues (2019).
- **Keifer, J. and Summers, C. H. (2016).** *Front. Syst. Neurosci.* 10:69. Shares of rodent studies and the bat grid-cell finding, as the review states them.
- **van der Worp, H. B. and colleagues (2010).** *PLoS Med.* 7:e1000245. The differences between animals tested and patients, quoted on the page.
- **NC3Rs**, the 3Rs page (United Kingdom): the basic definitions of replacement, reduction and refinement.

## Choices ([choice])

Body masses (typical adults): mouse 0.025, rat 0.3, marmoset 0.35, cat 4, macaque 7, dog 25 kg, and the target 70 kg, a primate. The bench's settings: exponent b uniform on 0.15 to 0.35; primate step 0.2 to 0.5 in log10, sign random; intercept uniform on −1 to 1; each species' own departure ζ = 0.02, 0.05, 0.10 or 0.15 in log10; a measurement is the mean of 8 readings scattered by 0.10 in log10; the preparation shift ±(0.1 to 0.4) plus a part that differs between species, ζ_prep = 0.02 or 0.05; the fixed exponent 0.25, equal to the bench's average exponent; 400 quantities per kind per world. The stimulator is assumed to stimulate close enough to the muscle for the remaining nerve to be negligible. The example values of the dish drawing are chosen for the drawing.

## Ours

Everything computed by the programs in this folder. Every table on the page is by kind. The shrink of the "shrunk line" was chosen on five validation worlds (seeds 1690 to 1694) by the median error over the three kinds mixed equally; the list tried was 0, 0.25, 0.5, 0.75, 1, and the scores along it are in `results.json` ("shrink").

**Pooled over the three kinds mixed equally** (one third each, a choice of ours, which is why the page never prints these): median factor off at ζ = 0.02 / 0.05 / 0.10 / 0.15 — measure the person 1.057 at every ζ; carry the mouse number 3.85 / 3.91 / 4.05 / 4.22; one line through mouse, dog and macaque 1.18 / 1.23 / 1.31 / 1.43; the same with a primate step 1.08 / 1.14 / 1.27 / 1.43; one line through mouse and rat 1.54 / 1.69 / 2.11 / 2.77; the fixed exponent from the macaque 1.32 / 1.35 / 1.43 / 1.54.

## The check that failed

`judge.py` prints check C1 ("measuring the person beats every other arm in every world") as failed. Every case is at ζ = 0.02, worlds counted out of 20 where the rule's median error was at most the person's: on the same-everywhere kind, the average of mouse, dog, marmoset and macaque in 20, of mouse, dog and macaque in 19, of mouse and rat in 11, of mouse and dog in 11, of mouse and macaque in 7; on the size kind, one line (and the shrunk line, which there equals it) through four species in 1. The reason given on the page was worked out after the finals.

## Seeds

Final worlds 1600 to 1619, opened once, after the rules in `judge.py` were written down. Validation worlds 1690 to 1694. Pilot worlds 11 to 15 (and 1 to 5 in the design's first form). Examples and drawing: 7170 to 7172 and 7181.
