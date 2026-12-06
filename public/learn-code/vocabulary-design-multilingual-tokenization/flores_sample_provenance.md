# FLORES tokenizer sample: where the sentences come from

Source: [FLORES-200, NLLB Team and Meta AI](https://github.com/facebookresearch/flores/tree/main/flores200), first public release (2022).
Downloaded on 28 September 2026 from `https://dl.fbaipublicfiles.com/nllb/flores200_dataset.tar.gz`.
That repository is now archived; the [Open Language Data Initiative](https://github.com/openlanguagedata/flores) maintains newer versions. This sample uses the 2022 release so that its counts can be reproduced exactly.

License: **Creative Commons Attribution-ShareAlike 4.0 International**.
[License terms](https://creativecommons.org/licenses/by-sa/4.0/) and [upstream license declaration](https://github.com/facebookresearch/flores#licenses).
Attribution: NLLB Team, *No Language Left Behind: Scaling Human-Centered Machine Translation* (2022), and the authors of the source articles linked by each record's `source_url`.
This JSON adaptation is shared under the same CC BY-SA 4.0 license.

What was taken: English (`eng_Latn`), Hindi (`hin_Deva`) and Simplified Chinese (`zho_Hans`); the first 100 lines of `dev` and the first 20 lines of `devtest` in each language. Each text is kept exactly as published, as a Unicode JSON string. Every record also stores its source split, one-based sentence ID, language, source article URL and its role in the experiment, `train` or `heldout`. Nothing was translated, re-punctuated, normalized or given extra word spaces.

There are 360 records: 300 for training and 60 held out. Within each split the same sentence IDs appear in all three languages, so the held-out sentences are matching translations. FLORES was built to evaluate translation, and here part of it is reused as a small tokenizer training set, so the results are **not** FLORES benchmark scores. The held-out sentences are never used to fit a tokenizer, but they come from neighbouring sentences and shared topics, so they are not fully independent of the training text. Read the experiment as a reproducible look at the mechanism, not as a measurement of how well any language is served in general.

Checksums, to confirm you have the same bytes:
- Downloaded archive, SHA-256: `b8b0b76783024b85797e5cc75064eb83fc5288b41e9654dabc7be6ae944011f6`.
- `flores_tokenizer_sample.json` with LF line endings, SHA-256: `3d5295ea2bebf100a0f95463f20fd0386665c84b8604fd6f65c7e9a58790a0d7`.

The `80:15:5` collection masses and the α values used in the lesson are experimental settings chosen for teaching. They are not measured shares of these languages on the web.
