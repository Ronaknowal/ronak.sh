# Saved results

The tiny, native and allocator results and event journals come from one complete
run of the four stages; the finite stage was run again with the files in this
download. Together they are enough to inspect the
finite-store traces, scalar comparisons, model inputs, comparison summaries and
native backing addresses without running anything.

The journals name raw `.pt` tensor files together with their hashes and sizes.
Those binary files are not part of this download and are not needed to run the
examples; a fresh run writes its own. No weights, credentials or model cache are
included.

Each `result.json` records the SHA-256 digests of the `source-manifest.json` and
`study-protocol.json` its stage used. The finite stage was run with the files in
this download. The tiny, native and allocator stages were run with a manifest and
protocol that also listed one further finite module, which is not part of this
download, so the digests they record differ from the current files. Apart from
that list of finite modules in `prefix_study.py` and `study-protocol.json`, every
program and input those three stages use is byte-identical to the copy here.

`files.json` lists every file in this download with its SHA-256 digest and size.
