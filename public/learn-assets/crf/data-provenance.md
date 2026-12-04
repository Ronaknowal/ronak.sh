# English EWT extract: source, attribution and extraction

Retrieved 12 September 2026. Source release: Universal Dependencies English EWT `r2.16`. [Treebank description](https://universaldependencies.org/treebanks/en_ewt/index.html), [release README](https://raw.githubusercontent.com/UniversalDependencies/UD_English-EWT/r2.16/README.md), [license](https://creativecommons.org/licenses/by-sa/4.0/). `data-sources.json` lists the three exact source URLs and the SHA-256 of the downloaded bytes, so any change to the files behind those URLs is detectable.

The English Web Treebank supports linguistic study and annotation of web language, including part-of-speech and dependency structure. Cite Natalia Silveira, Timothy Dozat, Marie-Catherine de Marneffe, Samuel Bowman, Miriam Connor, John Bauer and Christopher D. Manning, *A Gold Standard Dependency Corpus for English*, LREC 2014. The release README credits the annotations and database rights to The Board of Trustees of The Leland Stanford Junior University, ©2013–2021, under CC BY-SA 4.0, and lists further rights in the underlying collected texts. Keep those notices when you reuse the extract: the annotation and database license is not a statement that every web author gave up copyright in their text.

## What the extract contains

`ewt-sequences.json` holds the first 120 training, 40 development and 40 test sentences, in release order, whose integer-ID word rows number from 3 to 15 inclusive: 1,188 training tokens, 341 development tokens and 370 test tokens. Each record has its split, its `sent_id`, its tokens and the treebank's UPOS tags. Multiword-token range rows and empty-node decimal rows are left out. No sentence was chosen because of how a model handled it. Because the extract takes short sentences in release order, it is a teaching subset, not a representative sample of the treebank.

The lesson maps the UPOS tags to three coarse labels: NOUN and PROPN become NOUN, VERB and AUX become VERB, and every other tag becomes OTHER. The full UPOS tags stay in the file so the loss of detail in that mapping is visible. The extract is offered under the same CC BY-SA 4.0 annotation and database terms, subject to the notices above.

## Extraction rule

Split each UTF-8 CoNLL-U file on blank lines. Ignore comment lines when reading rows, but keep the `# sent_id` value. Keep token rows whose ID is all digits, keep sentences with 3 to 15 such rows, and take the first 120, 40 or 40 for the training, development and test files. From each kept row take FORM (column 2) and UPOS (column 4). No download is needed to run the lesson's programs.

## The lesson's program

`crf_example.py` combines the lesson's two code blocks. Its printed output in the lesson comes from Python 3.12.14, NumPy 2.3.5, SciPy 1.18.1 and scikit-learn 1.9.1. Both taggers minimize the average sequence negative log-likelihood plus 0.05‖θ‖² with L-BFGS-B (`maxiter` 150, `ftol` 1e−11, `gtol` 1e−7), starting from zero weights, so the fit is deterministic. The optimizer reports success for both: 25 iterations for the independent model and 34 for the chain. Development accuracy chooses between the two models, and only the chosen model's test result is printed.

The development-sentence drawing in §7 shows the chain model's decoded labels and marginals and the independent model's decoded labels for each of the 40 development sentences, all computed by this program.
