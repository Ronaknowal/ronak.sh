# Where the data comes from

## The knowledge base and its questions

`data/corpus.jsonl` holds 72 short documents from the help pages of an invented industrial-controls company, "Harbor Line Controls". The products (TX-4891-B/C/D controllers, the TX-4819-C, RX-220 and RX-2200 modules, the `hlc-agent` service), their error codes and every procedure are fictional; do not use them as real equipment instructions. The safety documents cite real US regulations by number (OSHA 29 CFR § 1910.95, 1910.146, 1910.147 and 1910.212) and summarise them in one sentence each; read the regulations themselves for their actual requirements.

The documents fall into five families: controller firmware (D01–D14), error codes (D15–D24), safety (D25–D34), IT and HR policies (D35–D56) and plant operations (D57–D72). Several are deliberately near-duplicates that differ in one identifier, because product documentation often looks like that, and because it is where dense retrieval and lexical retrieval disagree.

`data/queries.jsonl` holds 48 questions:

- 16 **identifier** questions, made mostly of a product code, error code or regulation number;
- 16 **paraphrase** questions that ask for a document in words it does not use;
- 16 **mixed** questions that combine an identifier with a paraphrased need.

Each question lists its relevant documents with a grade: **2** means the document answers the question; **1** means it is useful but does not answer it alone. Every document not listed counts as grade 0.

The questions are split into 15 **validation** questions (five of each type) and 33 **test** questions. Fusion settings are chosen on the validation questions only. No document that is relevant to a validation question is relevant to any test question, and no question text appears twice.

## How the labels were made, and their limits

One person wrote the documents, the questions and the grades, and fixed all three before any retriever was run on them. The SHA-256 digests of the two files at that moment were

- `corpus.jsonl`: `fce4ede37c65c785d76a49887eb6124f219442204a5a44f0fb2ed6f601e2e7fd`
- `queries.jsonl`: `5b2361fa041c29a59cead351490a5d390e8ee44a0089167568a24041e416d872`

and the files have not changed since. Check them with `sha256sum data/*.jsonl` (or `Get-FileHash` on Windows).

Even so, an author who knows how retrievers behave can write questions that favour one of them, and a set of 48 questions over 72 documents is tiny: one question moves a mean metric by two to three percentage points. Treat the results as a worked measurement of how to compare retrievers, not as evidence about which retriever is better in general. For that, see the BEIR benchmark (Thakur et al., 2021), which compares these families of retrievers across 18 public datasets.

## Models

The programmes load three published models through Hugging Face. They download on first use unless they are already in your local cache:

| Model | Used for | Licence |
| --- | --- | --- |
| `sentence-transformers/all-MiniLM-L6-v2` | dense retrieval and the late-interaction example | Apache 2.0 |
| `cross-encoder/ms-marco-MiniLM-L-6-v2` | cross-encoder reranking | Apache 2.0 |
| `bert-base-uncased` | the SPLADE activation example | Apache 2.0 |

The cross-encoder's model page now lists it as `cross-encoder/ms-marco-MiniLM-L6-v2`; the hyphenated name used here resolves to the same repository.
