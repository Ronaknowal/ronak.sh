# Where the data comes from

## Questions and labels (`faq_pairs.json`)

The 12 stored questions and answers describe an imaginary online shop, plus two
general-knowledge questions (the capitals of France and Australia). The 26 later
queries were written for this lesson to include true paraphrases, questions that share
most words with a stored question but need a different answer (closed versus open,
Saturday versus Sunday, express versus standard shipping), and unrelated requests.

`same_answer_as` names the stored question whose answer is correct for the query, or is
`null` when no stored answer is correct. The labels are human judgements made for this
lesson; another reader could disagree with a borderline case such as "What's your refund
policy?" being answered by the return policy.

## Embeddings (`embeddings.json`)

Produced by `embed_queries.py` with the sentence encoder
`sentence-transformers/all-MiniLM-L6-v2` (Hugging Face revision
1110a243fdf4706b3f48f1d95db1a4f5529b4d41) through sentence-transformers 6.0.0 on CPU,
with `normalize_embeddings=True`. Values are rounded to 6 decimal places. Running the
encoder on other hardware or library versions can change similarities in the fourth
decimal place.

## Synthetic traces

- `zipf_eviction.py`: 20,000 requests drawn from 1,000 questions with Zipf
  popularity, exponent 1.0, Python `random.Random(2026)`.
- `stampede.py`: Poisson arrivals at 20 requests per second for one hour,
  `random.Random(11)`, with one uniform draw per request.
- `faiss_bridge.py`: 20,000 random unit vectors of dimension 384 from
  `numpy.random.default_rng(7)`, used only to measure index size.

## Model and hardware figures (`kv_sharing.py`)

Layer counts, KV heads and head dimension come from the Llama 3.1 8B and 70B
configuration files. The GPU rate is the H100 SXM BF16 figure without sparsity. The
50% utilisation and the 1 ms fetch overhead are assumptions, stated in the programme.
