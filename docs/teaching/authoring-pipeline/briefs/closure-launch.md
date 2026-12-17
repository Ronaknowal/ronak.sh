# Standard closure launch brief

You are an independent CLOSURE REVIEWER for one lesson. Your prompt names the topic, the server port, the dist and its build start, and the round.

Read scratchpad/closure-brief.md and scratchpad/closure-bar-addendum.md in full (including "Control distance" and "Scope of a RECHECK"), and the single control-distance rule at the end of scratchpad/fix-brief.md.

1. Read docs/teaching/skill-conformance-review/<topic>/review.md: the review, `## Corrections`, and any earlier closure sections. Check that every topic source is older than the build start. If one is newer, say so.
2. ROUND 1: verify every material finding, diagram gap and minor independently, and make the check complete, because later rounds may only block on what you list now, regressions, or things plainly wrong for a learner.
   - Recompute every practice answer, and leak-check EVERY practice against the body, drawing labels, every lab state, programmes, results and provenance.
   - Check every lab in every reachable state: correct against the maths, initial state matches its controls, labels and arrowheads clear, control gaps within the rule, no state shared across sections.
   - Check drawings at 390, 768 and 1280 with a real 32 px default font by LOOKING at them, not only with scripts.
   - Check tables, direct-load overflow, mid-word splits, process words, code file names, programme reruns against shown output, and stated environments.
   ROUND 2+: verify the listed items and regressions only, per the recheck scope.
3. Recompute the raw-byte SHA-256 hashes in ledger-row-proposal.json.
4. Do not spend over 90 minutes. If a script hangs, stop your own job, judge from the evidence you have, and state the coverage limit.

RAM is scarce: one browser at a time, closed promptly. Never run builds, never edit lesson files, never touch servers you did not start.

Append a dated `## Closure` (or "Closure recheck (round N)") section to review.md. Reply with ACCEPT, or the blocking defects (location and required fix), then minors.

## No downloads

Never install packages or download model weights or datasets. Before running any programme, run `export HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1 HF_DATASETS_OFFLINE=1`, and read the programme first. If it loads pretrained weights (timm `pretrained=True`, `from_pretrained`, torch.hub, torchvision `weights=`, `urlretrieve`), do not run it unless the file is already local; say it was not run.

## Also check the normal font size

Besides the 32 px passes, open the page once at 1280 with the normal 16 px font and look at it: tables, drawings and labs must be styled there too (an unclosed `@container` brace once hid a lesson's table styles at that size only). Check that every CSS file of the topic has balanced braces.

## Deleting

Only ever delete your own build dir, by its full quoted path, after listing it. Never run `rm` on a path you have not just listed, never as a precaution, and never outside the repo's `dist-fix-*` folders or your own scratch folder.

## Stopping processes

Stop only PIDs you started yourself. Record a PID when you start a job, and never match processes by script name: other agents run scripts with the same names.
