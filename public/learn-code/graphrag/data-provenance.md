# About the corpus

The 18 text units in `corpus.py` were written for this lesson. Every company, person
and event in them is invented; any resemblance to a real organisation is accidental.
You may copy, change and share them freely.

The corpus is small enough to read in a minute, so every extraction, community and
retrieval result can be checked by eye. It was written to contain the cases the
lesson discusses:

- facts that chain across text units (Acme Corp acquired Finco; Bob Ellis founded
  Finco; Northbank lends to Globex);
- three loans spread over three text units, for a question about the whole folder;
- an alias ("Acme" for Acme Corp) and a different company with an overlapping name
  (Finco Labs), for entity resolution;
- two text units about Finco Labs that use the word "founded", which outrank the
  text unit about Finco's founder for the query "founded Finco";
- sentences no extraction pattern reads (the Ledgerline audit, the board
  appointment and the Waystone product description).

The entity list and the evidence for each question were labelled by hand. A
real corpus is larger and messier; the programmes show the mechanisms, not how
well any method performs on real documents.
