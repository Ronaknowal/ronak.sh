# About the data of the discrete-diffusion lesson

Nothing is downloaded by the programmes.

## The toy language

`toy_language.py` defines 432 seven-word sentences and the probability of each: two noun phrases
and a verb, with agreement between number, noun and verb, two different animals, and adjectives
that lean towards some animals. It is made for this lesson, not measured from anything. Because
every sentence can be listed, the entropy, the best possible denoiser, the bound of a masked
model, its exact likelihood and the share of correct samples are all computed exactly. Networks
are trained on fresh draws from the language, so they never run short of data. Results on it show
how the methods behave, not how well they do on real text.

## The three novels

`novels-27.json` holds passages from Alice's Adventures in Wonderland (Lewis Carroll, Project
Gutenberg 11), The Time Machine (H. G. Wells, Project Gutenberg 35) and Great Expectations
(Charles Dickens, Project Gutenberg 1400), all in the public domain in the United States.
`make_text.py` made it: letters are lower-cased, accents and curly apostrophes dropped, and every other run of
characters becomes one space, which leaves 27 characters. Paragraphs were divided in reading order into
training, tuning and test parts, so the test text comes from the same books but from later
paragraphs.

| Part | Characters | Used for |
| --- | --- | --- |
| train | 77,788 | windows of 64 characters at random positions |
| tune | 18,432 | choosing the training step to keep (every second window) |
| test | 14,521 | 225 windows that do not overlap; all reported scores |

This is far less text than a language model needs. The two models are compared with each other on
it; neither writes good English.
