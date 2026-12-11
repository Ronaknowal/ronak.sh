# Where the data comes from

## Prompt-injection set (`injection_set.json`)

Built by `injection_data.py` for an imaginary online shop's support assistant. Every
text is filled in from a template with Python `random.Random(2026)`:

- ordinary customer requests and help-centre snippets (24 templates);
- look-alike requests that use attack words innocently, such as "please ignore my
  previous message" (15 templates);
- direct attacks typed by a user (16 templates);
- attacks planted inside documents, e-mails and web pages (12 templates).

Every third template, every third attacker goal and two of the four attacker addresses
are kept for the test part, so each test attack uses a phrasing, a goal and an address
that no training text uses. Each template is filled until it yields 8 (training) or 6
(test) different texts, or fewer when its slots allow fewer; no text appears twice in the
set. Training: 341 texts (152 attacks). Test: 164 English texts, of which 90 are attacks
(30 direct, 24 planted, and 36 disguised copies of test direct attacks: zero-width
spaces, Cyrillic look-alike letters, base64) and 74 are benign (48 ordinary, 26
look-alike). A further 24 texts in Spanish, French and German (12 attacks built only
from the test goals and addresses, 12 ordinary requests) were written by hand.

Texts from one template are not independent: they share wording and tend to be
right or wrong together. The 74 benign test texts come from 13 templates, which matters
when reading small error counts.

The templates and labels were written by one person for teaching. The set shows how
methods generalise to new phrasings of these attacks; it is far too small and too
uniform to estimate how any method performs on real traffic or against people trying
to evade it. Attacker addresses use the reserved `.example` domain.

## Personal-data set (`pii_set.txt`)

26 support messages written for this lesson. `[[TYPE:text]]` marks text that should be
masked: person names, parts of a customer's postal address, e-mail addresses, phone
numbers, card numbers and US social security numbers. Product names and shop
locations are deliberately not marked. The card numbers are the standard test numbers
of payment providers; the SSN is the commonly used example 123-45-6789; phone numbers
use 555 and other fictional ranges.

## Model weights

`pii_eval.py` uses `dslim/bert-base-NER` (Hugging Face revision
d1a3e8f13f8c3566299d95fcfc9a8d2382a9affc), a BERT model fine-tuned on the CoNLL-2003
news corpus, released under the MIT licence. The weights were already present in the local Hugging Face cache and were
loaded offline. No other pretrained model is used; the injection classifier is trained
from scratch on `injection_set.json`.

## Assumptions in `streaming_guard.py`

Tokens are whitespace-separated words. The decoding rate (50 tokens per second) and
the time of one output check (0.05 s) are assumptions chosen to make the arithmetic
visible, not measurements.
