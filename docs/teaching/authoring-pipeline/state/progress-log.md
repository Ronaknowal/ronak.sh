# rule4 fix progress
B0: reg+backprop closed; convex -> fresh dedicated fixer (7230, dist-r4fix-0c) for remaining crossings; then reviewer a72346d672173ce90 recheck
B1 ACCEPTED + rows touched (touch-1.json)
B2 ALL ACCEPTED + touched
B3 ALL ACCEPTED + touched
Shared: lesson-code.css downloads description break-word + li>div grid minmax(0,1fr) (coordinator)
Shared follow-up: downloads description plain text breaks mid filename (persistence_image_contr|ast.py) -> wrap filename tokens via FileName in LessonCodeDownloads
B4 ALL ACCEPTED + touched
Shared follow-up: --font-mono undefined everywhere -> var(--font-mono,monospace) = bare monospace (consider global define)
B5 ALL ACCEPTED + touched
B6 fixer done (a2249b20da9328f79); reviewer a816da30e27d68ed3 (7228)
Shared: topic-content.css prose code break-word (coordinator) -> needs final full rescan of all 160 + touch rows binding it (none?)
TODO: B1 accepted before stroke criterion -> needs stroke-crossing check pass later
B7 fixer done (a17969e89ae312c25); reviewer launched (7229)
Shared follow-ups: normaliseLessonBreaks hides wbr inside camelCase; KaTeX display math scrolls at 390/32 (allowed? labelled region)
B8 fixer a442c9fb43445e24a round 1 done (0 counts); finishing lab-state crossings; then review
B9 fixer a78490bb0ce9406dc (7220)
Shared follow-ups (end): H2 hyphens/size for 15-letter words at 390/32; FileName call-shaped code break hints; lesson-flow.css .flow-readout anywhere->break-word; labcross.cjs plate/clip awareness
B10 fixer ae29ea56fca04c047 (7221)
NOTE B9: new untracked src/learn/components/lesson-labs/LessonTextBreaks.jsx used by 9 B9 lessons -> must be added to their rows' content files at touch (mathtouch rejects non-content files)
Shared follow-ups+: dsa-practice.css .dsa-practice anywhere; document normaliseLessonBreaks holds wbr before _
2026-12-17: user stopped all agents; decided: finish started (B6-B10 + convex), defer B11-13 (backlog docs/teaching/skill-conformance-review/item16-rendering/BACKLOG.md), then write all unwritten planned topics up to LLM.
Restart agents: B6 rev abfa2389d05a5300d (7228), B7 rev a24526408a6eac05c (7229), B8 finisher adb603ae82fd7f462 (7219). Pending launch: B9, B10, convex finishers. Inventory agent ae3ebe0707ec012f9.
Coordinator fixed stray "}" in DivergenceSamplingDrawings.jsx (B7).
convex finisher ad0cfebd318ce0494 (7230)
NEW TOPICS (7): LLM lmbatch a5fe51daa4fadc4a2 (7241), GNN linkpred aab6856dc471eeec7 (7242). Queue: pretraining-corpus-provenance, rag-corpus-ingestion, temporal-dynamic-graph-networks-tgn-tgat, graph-generative-models-graphrnn-digress-molecule-diffusion, then train-evaluate-document-a-small-language-model (after lmbatch). Brief scratchpad/newlesson-launch.md; closure via closure-launch.md; integrate apply/close/regadd.
Pending: B9, B10 finishers.
B7: 11 ACCEPTED+touched; f-div coordinator-fixed (sentence, fmt not defined, Total dashes) -> reviewer a24526408a6eac05c targeted recheck
B6: 7 ACCEPTED+touched; 5 (MC, prob, stoch, bayes-inf, multivariate) -> fixer a2249b20da9328f79 round 3; reviewer abfa2389d05a5300d recheck
USER (2026-12-17): after the 7 up-to-LLM topics, write the NEXT 5 topics after LLM per the skill. Plan (Generative Models): 1 generative-modelling-density-likelihood-sampling (prereq of GAN/VAE; blueprint cross-domain-expansion.js:331), 2 generative-adversarial-networks-gan-fundamentals, 3 gan-variants-dcgan-wgan-stylegan-cyclegan-pix2pix, 4 mode-collapse-training-stability, 5 autoencoders-denoising-autoencoders (blueprint generative-graph-expansion.js:67). vae-elbo is #6 (not in this set). 3 GAN topics have no blueprint -> author writes one. Details: inventory agent ae3ebe0707ec012f9 report; scratchpad/next5.mjs.
B7 ALL ACCEPTED + touched
NEW: lmbatch authored (a5fe51daa4fadc4a2; file topics/lm-batches-masks.jsx) -> closebuild 260 on 4795 -> closure reviewer. provenance author a4007952e31b96f95 (7243).
lmbatch closure r1 aa44b8e7fd0201c8d on 4795 dist-review260 (start 02:14:50). Next closebuild N=261.
STALE AFTER CLOSE (found 12-17 02:30): conditioning-reading.css, learning-rate-reading.css, spectral topic + SpectralGraphDrawings.jsx changed after their rows were touched (mtime 12-11 23:45, unknown agent; content diff looks like accepted work, files now CRLF). Before commit: rescan these 3 lessons (rule4 + labcross) and re-touch; also run the stale-row check over all closed rows.
lmbatch closure r1 NOT ACCEPTED (2 table rows + minors) -> author a5fe51daa4fadc4a2; reviewer aa44b8e7fd0201c8d recheck. FINAL SWEEP: update 'planned lesson' mentions (hybrid-search.jsx:586 etc.) once new topics publish; integrate.py touch those rows.
lmbatch fixed r1 -> closebuild 261 on 4795 for recheck by aa44b8e7fd0201c8d. B8 finisher done -> reviewer a96c056f4742176f1 (7231). Pending: B9, B10 finishers.
B6: prob+stoch+bayes-inf ACCEPTED+touched; MC (n13/n20 ids) + multivariate (unit tangent plate) -> fixer a2249b20da9328f79; reviewer abfa2389d05a5300d. B9 finisher af5fce6e7b876b1a4 (7220).
LMBATCH CLOSED+published (rev-1 row, registry, queue done). hybrid-search mention updated + touched (still says rag-corpus 'also planned' — fix when that publishes). review261 retired. Next closebuild N=262.
B6 MC+multivariate fixed -> reviewer abfa2389d05a5300d targeted recheck. ragingest author a0eae4722e16ae981 (7244).
B6: multivariate ACCEPTED+touched; MC 390 NUTS ids -> fixer a2249b20da9328f79 (leaders); reviewer abfa2389d05a5300d. B10 finisher ac6d4846fc765d2c3 (7221).
linkpred authored (topics/link-prediction-knowledge-graphs.jsx) -> sent back to fix plane-lab label crossings before closure. Open note: DL visual vocabulary lacks relation colours; IE&KG + Retrieval Metrics prerequisites still planned.
MC leaders added -> reviewer abfa2389d05a5300d final recheck. temporal author ab708a7ccd82e2ecb (7245).
B6 ALL ACCEPTED + touched
provenance closure r1 a18607c601ae898c3 on 4795 dist-review262 (03:24:48). B8: 10 ACCEPTED+touched; duality+rate-distortion -> fixer adb603ae82fd7f462; reviewer a96c056f4742176f1. Next closebuild N=263.
provenance closure r1 NOT ACCEPTED (3) -> author a4007952e31b96f95; reviewer a18607c601ae898c3 recheck.
convex recheck: 5 earlier fixed; 2 small (origin ticks C01/C14, C54 a0/w1 at 390) -> fixer ad0cfebd318ce0494; reviewer a72346d672173ce90. graphgen author a2e48eeefed799a18 (7246).
linkpred closure r1 add8fda59cc3fb50f on 4795 dist-review263 (03:59:33). Next closebuild N=264.
B0 ALL ACCEPTED + touched (convex closed)
smalllm author ab2031fc6146c7d79 (7247). All 7 up-to-LLM topics now started.
B8 ALL ACCEPTED + touched
linkpred closure r1 NOT ACCEPTED (TransLab Spain/France) -> author aab6856dc471eeec7; reviewer add8fda59cc3fb50f recheck. Retire review263 when next build needed.
PROVENANCE CLOSED+published. review264 retired. Next closebuild N=265.
ragingest authored (topics/rag-ingestion.jsx) -> closure r1 aa523eef35b75b6cc on 4795 dist-review265 (05:04:13). Next closebuild N=266. When ragingest publishes: fix hybrid-search '(also planned)' mention.
B9 finisher done (af5fce6e7b876b1a4) -> reviewer launched (7232). NOTE: SelectionFigures.jsx changed (B9) also used by CV (closed) + GMM -> stale check before commit; LessonTextBreaks.jsx must be added to B9 rows (touch may reject non-content files -> may need ledger content-file add).
ragingest closure r1 NOT ACCEPTED (5 vs 6 states; invariants 4/5 vs store) -> author a0eae4722e16ae981; reviewer aa523eef35b75b6cc recheck. linkpred recheck r2 add8fda59cc3fb50f on 4796 dist-review266 (07:54:02). review265 on 4795 still up (retire before ragingest recheck build).
LINKPRED CLOSED+published. review266 retired.
temporal closure r1 a4269cefe80e32caf on 4795 dist-review267 (08:18:42). Next closebuild N=268 (use 4796 if 4795 busy).
B9: 10 ACCEPTED+touched (via rule4/touch4add.py, adds LessonTextBreaks.jsx). dynamical+concentration -> finisher af5fce6e7b876b1a4; reviewer a56e4f36958727b45 recheck (also sweep 1280/16 for the 9 not swept). Use touch4add.py for those two (concentration needs LessonTextBreaks add).
RAGINGEST CLOSED+published; hybrid-search 'also planned' removed + touched. review268 retired.
temporal closure r1 NOT ACCEPTED (TGB negatives) -> author ab708a7ccd82e2ecb; reviewer a4269cefe80e32caf recheck. review267 retired. Next closebuild N=269.
B10 finisher done (open crossings in nonconvex/constrained/numerical/FA/algebra) -> reviewer launched (7233). labelClearance.js new helper -> add via touch4add.py.
smalllm authored (topics/small-lm.jsx) -> closure r1 on 4795 dist-review269 (08:49:45). Next closebuild N=270 (4796).
B9: concentration ACCEPTED+touched. dynamical: coordinator moved 'total' x(0.235)->x(0.215); reviewer a56e4f36958727b45 verifying. Then touch dynamical (8 files, no LessonTextBreaks).
smalllm closure r1 NOT ACCEPTED (copy check counts prompt; P4 151) -> author ab2031fc6146c7d79; reviewer a3bbb6437d4276ceb recheck. review269 retired. Next closebuild N=271.
temporal r2 NOT ACCEPTED (results figure row separation regression) -> author; reviewer a4269cefe80e32caf round 3. review270 retired.
B9 ALL ACCEPTED + touched
graphgen authored -> closure r1 a08a9e92477ad5e0a on 4795 dist-review271 (09:20:19). smalllm recheck r2 a3bbb6437d4276ceb same server. NEXT-5 started: genfound (7248), autoenc (7249). GAN fundamentals / GAN variants / mode-collapse have no blueprint - start after genfound.
SMALLLM CLOSED+published.
B10 review: ACCEPT kmeans,pdes,naive,algebra,crf,threads. Touched naive/crf/threads. kmeans/pdes/algebra HOLD (import labelClearance.js, which fixer will change) -> retouch after recheck. REJECT gradient,nonconvex,constrained,numerical,FA,geometry -> fixer ac6d4846fc765d2c3; reviewer a9987aa6d44acdb25 recheck (all 9 importers).
TEMPORAL CLOSED+published. review272 retired.
graphgen closure r1 NOT ACCEPTED (5) -> author a2e48eeefed799a18; reviewer a08a9e92477ad5e0a recheck. review271 retired. Next closebuild N=273.
GRAPHGEN CLOSED+published. ALL 7 UP-TO-LLM TOPICS PUBLISHED. review273 retired.
autoenc authored (topics/autoencoders.jsx) -> closure r1 on 4795 dist-review274 (13:31:15). Recheck its genfound anchors when genfound closes. Next closebuild N=275 (4796).
B10 r2: fixer finishing nonconvex/constrained/numerical/FA (labelClearance.js FROZEN); reviewer a9987aa6d44acdb25 rechecking gradient/geometry/kmeans/pdes/algebra. genfound authored (topics/generative-foundations.jsx) -> closure build 275 on 4796. GAN fundamentals author a6155285aff2ddebe (7250).
B10 r2 recheck: gradient/geometry/kmeans ACCEPTED+touched. PDEs+algebra regressed -> fixer (with nonconvex/constrained/numerical/FA).
autoenc closure r1 NOT ACCEPTED (5) -> author a794c2a0ab8b1ec61; reviewer a55349c17dd413442 recheck. review274 retired. Next closebuild N=276 (4795).
genfound closure r1 NOT ACCEPTED (5) -> author a368cb9565c0adaab; reviewer a3bf1e0816c913857 recheck. review275 retired.
B10 r3 fixer done -> reviewer a9987aa6d44acdb25 rechecking final 6 (nonconvex/constrained/numerical/FA/pdes/algebra). autoenc recheck r2 a55349c17dd413442 on 4795 dist-review276 (14:39:04).
B10 r3: nonconvex/numerical/FA/pdes/algebra ACCEPTED+touched. constrained (curve names dropped) -> fixer; reviewer recheck. ganfund closure build 277 on 4796. ganvar a55291824351bcb12 (7251), modecol a23a06ac54b86ad00 (7252).
B10 ALL ACCEPTED + touched. Started item-16 work COMPLETE (77/111). B11-13 deferred in BACKLOG.md.
AUTOENC CLOSED+published. review276 retired.
ganfund closure r1 NOT ACCEPTED (5) -> author a6155285aff2ddebe; reviewer ae0834346da5eada5 recheck. review277 retired. genfound recheck on 4797 dist-review278.
genfound r2: only R1 (menu label clip) -> coordinator shortened label + rehashed proposal; reviewer a3bf1e0816c913857 r3 on 4795 dist-review279 (15:47:00). review278 retired.
GENFOUND CLOSED+published. review279 retired.
ganfund recheck r2 ae0834346da5eada5 on 4795 dist-review280 (16:23:35).
GANFUND CLOSED+published. review280 retired.
modecol authored (topics/mode-collapse.jsx) -> closure r1 on 4795 dist-review281 (18:32:10). ganvar a55291824351bcb12 still authoring. Next closebuild N=282 (4796).
ganvar authored (topics/gan-variants.jsx) -> closure r1 on 4796 dist-review282 (18:50:04). ALL next-5 authored.
modecol closure r1 NOT ACCEPTED (9) -> author a23a06ac54b86ad00; reviewer ae9cef88d54c7ef7f recheck. review281 retired. Next closebuild N=283 (4795).
ganvar closure r1 NOT ACCEPTED (3 wording) -> author a55291824351bcb12; reviewer a9393fc74bf3979b3 recheck. review282 retired. modecol recheck build 283 on 4795 in progress.
modecol r2: only replay labels remain -> author; reviewer ae9cef88d54c7ef7f r3. review283 retired.
modecol r3: clamped samples unmarked -> author; reviewer ae9cef88d54c7ef7f r4 (review284 on 4795 still up - rebuild needed). ganvar recheck r2 a9393fc74bf3979b3 on 4796 dist-review285 (19:34:46).
GANVAR CLOSED+published. review285 retired.
PRE-COMMIT: stale scan -> 4 rows: conditioning/learning-rate/spectral (content diff; verifier agent on 7234) + mini-batches review.md (pre-existing mismatch at HEAD; just rebind via integrate touch with no files). check:repository passed.
MODECOL CLOSED+published. ALL NEXT-5 PUBLISHED. review287 retired.
PRE-COMMIT DONE: stale rows 0; 4 CI checks PASS (266 published lessons, sitemap 322). 425 changed paths (334 tracked). Awaiting user OK to commit+push.
2026-12-18 COMMITTED+PUSHED 21d9a8bb. NEXT-10 (user asked): wave1 vae-elbo a10d6cea7a71df9a0 (7253), ddpm a3fb3fb85b4a315cf (7254). wave2: vq-vae, hierarchical-cvae (after vae); ddim, score-sdes (after ddpm). wave3: latent-diffusion, cfg, rectified-flow, consistency. Follow-up: graphgen §4 should link DDPM once published.
