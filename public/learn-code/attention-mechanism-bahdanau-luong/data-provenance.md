# English verb forms: where the data comes from

Retrieved 13 September 2026 from the **UniMorph English** repository. Its README names **Wikipedia** as the source and licenses the data under **Creative Commons Attribution–ShareAlike 3.0**.

- Repository revision: [66e0e9e8e2dcd196da081a25a48e5c1fe3d8b49b](https://github.com/unimorph/eng/tree/66e0e9e8e2dcd196da081a25a48e5c1fe3d8b49b).
- [README at that revision](https://github.com/unimorph/eng/blob/66e0e9e8e2dcd196da081a25a48e5c1fe3d8b49b/README.md).
- [License: CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Keep the attribution, the revision, a list of your changes and this license with the data and with any subset you make from it. No endorsement is implied.
- [UniMorph schema](https://unimorph.github.io/schema/) and [UniMorph 4.0 paper](https://aclanthology.org/2022.lrec-1.89/).

The source file `eng` has 18,022,905 bytes, 652,477 nonempty rows, 0 malformed rows and 385 repeated triples. Its SHA-256 is:

`20a191cefdc7cad6fa74b00f49d6f658684f17b14541aae372e5a3d5a8c15c67`

## What was selected

Each source row gives a lemma, a form and a bundle of features. Three verb bundles are used: `V;PST` → past; `V;V.PTCP;PRS` → present participle; `V;PRS;3;SG` → third-person singular present.

The filter keeps lowercase ASCII lemmas of 3–8 letters and forms of 3–12 letters. That leaves 14,174 lemmas, of which 14,162 have exactly one form for each of the three requests. This describes the filtered rows; it does not show that every English verb has one acceptable form.

Those lemmas are ordered by the SHA-256 of `seq2seq-inflection-v1:` followed by the lemma. The first 600 are used: the first 450 for training and the next 150 for development. All three requests for a lemma stay together.

Lemmas that share a form are then kept on the same side. Training `worke` shares `worked` and `working` with `work`, so `work` also moves to training. The result is **451 training lemmas with 1,353 rows and 149 development lemmas with 447 rows**. No lemma and no form appears on both sides. Some related lemmas could still be separated if they share no selected form.

The file `english-inflections.csv` has 89,626 bytes. Its SHA-256 is:

`eb56afb2415f267586809803c67574c4fff7998dbf02a70551fd784cf86dbe14`

Its columns are the partition, lemma, request, UniMorph features, form and source row numbers. The optional program `prepare-inflection-data.py` rebuilds it from the public file. The training program reads the CSV offline.

## How it is used

The 32-token vocabulary is the alphabet plus special tokens. Nothing is learned from the development rows. Encoder inputs include the request and a source EOS; targets include EOS.

The six attention models (additive and general, seeds 1–3) are trained on the training rows. The fixed-context and suffix-rule results come from the previous lesson, on the same split. That lesson also compared models on the development rows, so those rows are not an untouched final test.

“Exact” means the form listed in the source, ended by the model’s own EOS. Character error rate is the total number of edits divided by the total number of reference characters, without EOS or padding. The word list includes rare and historical verbs and is not sampled by how often words are used. A plausible alternative spelling can count as wrong.
