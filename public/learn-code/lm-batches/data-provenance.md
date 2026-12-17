# Data used by these programs

The two documents are short excerpts from Chapter I of Lewis Carroll's
*Alice's Adventures in Wonderland* (1865), Project Gutenberg ebook 11
(https://www.gutenberg.org/ebooks/11), public domain in the USA:

- Document A: `Oh dear!` — the White Rabbit, in the paragraph beginning
  "There was nothing so very remarkable in that".
- Document B: `Dinah my dear!` — Alice, talking to herself about her cat while
  falling down the rabbit-hole.

They are typed directly into the programs; no file is read. The same chapter is
used, as longer paragraphs, in the Causal Language Modeling lesson's programs.

Token IDs come from the GPT-2 tokenizer (`AutoTokenizer.from_pretrained("gpt2")`).
`batch_builder.py` writes those IDs out so that it runs without Transformers.
The end-of-text token, ID 50256, is appended by the programs, not by the
tokenizer.

The slot losses printed by `gpt2_batch_check.py` come from the pretrained GPT-2
model (124 million parameters) in evaluation mode. They measure how surprising
each next token is to that model; they are not a quality score for the model or
for the text.

The model in `batch_tests.py` has random weights drawn with seed 0. Its losses
are meaningful only as quantities that two runs must reproduce exactly.
