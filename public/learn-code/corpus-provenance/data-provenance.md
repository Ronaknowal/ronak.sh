# Where the corpus texts come from

The corpus has 25 texts from seven sources. Four sources were read from files on the
computer that ran the programs; three were written for this lesson. Nothing was
downloaded.

## Texts read from local files

**Alice's Adventures in Wonderland**, Project Gutenberg eBook #11
(<https://www.gutenberg.org/ebooks/11>). Records `al01`–`al05` are the first five
paragraphs of chapter I, with line breaks joined by spaces. The full file's SHA-256 is
`01b38ea4c710a84bc18d0bd41271a5a1a92b94e97b2812f4dece97d4a694725e`. The eBook's own
header statement is copied into `source-inventory.json`; it describes the terms under
which Project Gutenberg distributes the file and asks readers outside the United States
to check the laws of their own country.

**Docstrings of four installed Python packages.** Records `rq01`–`rq03` (requests
2.32.5), `at01`–`at03` (attrs 25.4.0), `id01`–`id02` (idna 3.10) and `ce01` (certifi
2025.10.5) are module, function or class docstrings read from the installed source
files. For each package, `source-inventory.json` copies the licence fields from the
package metadata, the path of its licence file inside the installed distribution, that
file's SHA-256 and its first line. Because these docstrings are shipped with the
lesson, each package's licence file is shipped with them, unchanged, in `notices/`
(its hash matches the inventory).

## Texts written for this lesson

**Lantern reading-club forum** (`created/forum-posts.jsonl`, records `f01`–`f09`).
The forum, its members (kestrel, wren, heron, plover) and their posts are invented.
The contact details in post `f02` use the documentation domain `example.org` and an
invented phone number; post `f07` writes an invented address in words. Some posts
deliberately quote, repost or copy other texts so that the lesson can follow them.

**Fan mirror page** (`created/mirror-page.json`, records `m01`–`m02`). An invented web
page at an `example.net` address that copies one Alice paragraph and one requests
docstring and states no terms of its own.

**Lantern quiz** (`created/benchmark.jsonl`, items `b1`–`b6`). Six invented quiz
questions with answers, used as the evaluation set for the overlap check.

**Policy and removal requests** (`policy.json`, `removal-requests.json`). Both were
written for this lesson. The three removal requests (RR-01 from the invented forum member
wren, RR-02 from the owner of this corpus, RR-03 from an invented evaluation team) are
examples, not requests anyone sent.

## What the decisions mean

`policy.json` is an example rule written for this small corpus. It records an
engineering decision (include, hold for review or exclude) from the terms each source
declares. It is not legal advice and not a recommendation for any other corpus; a real
project writes its own policy with qualified review for its jurisdiction.
