# About the handbook data

## What it is

`kestrel_source.json` describes the staff handbook of Kestrel Robotics, a company invented
for this lesson. Every page, name, number and policy in it was written for the lesson and
describes no real organisation. You may reuse it freely.

The file holds:

- **Ten pages** (documents), each with a stable document id such as `policies/travel`, an access
  list of groups that may read it, a modification date and its text in Markdown, with one
  `##` heading per section. The pages are short: 25 sections in all.
- **Three snapshots** of the document store. S0 (1 September 2026) is the first full listing.
  S1 (15 October 2026) changes the travel policy's meal allowance and adds a section; it also
  re-saves the expense page with Windows line endings and trailing spaces, so its bytes change
  but its words do not. S2 (20 October 2026) deletes the restructure draft and adds the
  contractors group to the on-call rota's access list without changing its text. A page written
  as `"unchanged"` in a snapshot is the same as in the snapshot before.
- **Three users**: Dana (contractors), Sam (staff, engineering) and Priya (staff, hr, managers).
- **Ten questions**, each with the page section that answers it. Some questions have no answer a
  given user may read; that is deliberate, to test permission filtering.

## What it can and cannot show

The handbook is small enough to read in full, so every result in the lesson can be checked by
hand. It contains exactly one example of each kind of change: an edit, a whitespace-only
re-save, a permission change and a deletion. It cannot show the scale effects of a real
corpus: the cost of listing millions of documents, deletion inside approximate indexes,
change feeds that drop events, or permission systems with nested groups. The similarity
scores come from one small embedding model and are not a benchmark of retrieval quality.

The freshness simulation in `freshness_clocks.py` uses an invented timeline (the new
allowance agreed at hour 4, the page edited at hour 10, one question per hour); it shows how the
three clocks combine, not how often any real system syncs.
