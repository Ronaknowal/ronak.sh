# Where the data comes from

## The help centre (`help_centre.json`)

Twenty-nine pages of the help centre of Acme Outfitters, an imaginary shop that sells
outdoor clothing and gear. The pages were written for this lesson and contain 3,038 words.
They cover returns, refunds, damaged items, exchanges, shipping, warranty and repairs,
product pages for five products, gift cards, a rewards scheme, stores, payment and account
questions. Several pages deliberately resemble each other, as real help centres do:
domestic and international returns, a $24 international shipping fee and a $24 rain
cover, three jackets with similar specifications, two kinds of discount.

One page, `community-tips`, is marked `"trusted": false`. It stands for content that
customers can post. One of its posts contains an instruction aimed at AI assistants, which
the prompt-injection example uses.

`returns_policy_2025.json` is an earlier version of the returns page with a 60-day window
instead of 30 days. Only the update example reads it.

All names, addresses, prices and policies are invented. The street addresses imitate the
format of real ones and do not describe real shops.

## The questions (`questions.json`)

54 questions a customer might ask: 50 that the help centre answers and 4 that it does not.
The answerable ones include plain questions, paraphrases that share few words with the
page that answers them, questions that use a product's model number, and four questions
that need two separate sentences.

For each answerable question, `evidence` names the sentence or sentences that answer it,
copied exactly from the pages, and `answer` lists short answers that count as correct. A chunk counts as
relevant to a question when it contains a whole evidence sentence. When two sentences in
different places each answer the question, either one counts.

The questions and labels were written by one person, and the evidence sentences were
chosen before any retriever was run on them. The help centre first had 18 pages and 42
questions; an exploratory run showed that retrieval among 18 short pages was too easy to
compare methods, so 11 pages and 12 questions were added before any further run, and one
unanswerable question was reworded so that the new payment page would not answer it. No
label was changed after seeing retrieval results. Another reader could disagree with a
borderline label: for example, whether the section about what the shop does for a damaged
item also answers "My jacket arrived with a torn sleeve. What should I do?". With 50
questions, one changed label moves a recall figure by 0.02, which is why the programmes print
bootstrap intervals.

The set shows how the methods compare on this corpus. It is far too small to rank
retrieval models in general.

## Answers for the citation checker (`citation_check.py`)

The nine cited sentences in `citation_check.py` were written by hand to test the checker,
each with a person's judgement of whether the cited section supports it. They are not
outputs of a model.

## Model outputs

Every answer attributed to GPT-2 on the lesson page was produced by `generate_eval.py`
or `injection_demo.py` with greedy decoding, so a rerun with the same library versions
gives the same text.
