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
Pipeline kit committed on branch lesson-authoring-pipeline (e5c75ae5, pushed; worktree ../Portfolio-pipeline). Keep it in sync when briefs/scripts change. Pages deploy rerun after artifact glitch.
Pages deploy for 21d9a8bb succeeded via fresh dispatch run 50164416494 (reruns fail: duplicate artifacts). Both deploys green.
ORDER FIX (uncommitted on main): split cross-domain generative section so genfound opens module (order 236); genfound ending sentence updated + row touched; navigation regenerated. Pipeline branch b10650be adds scripts/next-topics.mjs. 70 prerequisite-order violations remain elsewhere (10 published math) - asked user.
DDPM author done; closebuild 288 on 4795 started 04:38
DDPM closure reviewer round 1 launched on 4795 (dist-review288)
VAE author done; closebuild 289 on 4796 started 04:52
VAE closure reviewer round 1 launched on 4796 (dist-review289)
DDPM round1 NOT ACCEPTED (3 text blockers); sent to author a3fb3fb; 4795/dist-review288 retired
DDPM corrections done; recheck r2 on 4795 dist-review290 (start 05:30:19)
VAE round1 NOT ACCEPTED (ElboLab label collisions); sent to author a10d6ce; 4796/dist-review289 retired
DDPM r2 blocked on one §3 sentence; coordinator fixed it; r3 recheck on 4795 dist-review291 (start 05:41:33)
DDPM ACCEPTED r3, integrated (apply/close/regadd/queue); graph-gen §4 links DDPM (touched); DDPM prereqs added to crossDomainPrerequisites
graph-gen row touched. Wave 2 launched: DDIM author aa600b5 (7254 dist-new-ddim), score-SDE author a37a716 (7255 dist-new-sde). VAE fixer a10d6ce still working.
DDIM author done; closure r1 reviewer ad9245e on 4795 dist-review292 (start 07:06:34). TODO on accept: add DDIM prereqs to crossDomainPrerequisites.
SDE author done; closure r1 reviewer a6baba0 on 4796 dist-review293 (start 07:19:50). TODO on accept: SDE prereqs to catalogue; topic note -> implemented; drop 'planned' DDIM mentions in score-sde once DDIM published (and vice versa).
DDIM r1 NOT ACCEPTED (5 blockers: practice 3/8 numbers, c symbol, t(rho) ODE conditions, §9 eta claim); sent to author aa600b5; 4795/dist-review292 retired
VAE corrections done; recheck r2 reviewer ab15585 on 4795 dist-review294 (start 07:35:25)
DDIM corrections done; recheck r2 reviewer ad9245e on 4797 dist-review295 (start 07:42:02)
SDE r1 NOT ACCEPTED (5 text blockers); sent to author a37a716; 4796/dist-review293 retired
DDIM ACCEPTED r2, integrated; prereqs added to catalogue. Pending: SDE↔DDIM '(planned)' links once SDE accepted.
CFG author a6a6348 launched (7254 dist-new-cfg).
SDE corrections done; coordinator removed (planned) on DDIM links; recheck r2 reviewer a6baba0 on 4796 dist-review296 (start 08:03:50). On SDE accept: drop (planned) after score-sde links in ddim.jsx + touch ddim row; topic note -> implemented; SDE prereqs to catalogue.
SDE ACCEPTED r2, integrated; topic note resolved; ddim.jsx (planned) removed + row touched; SDE prereqs in catalogue. Launched rectified-flow author a277a00 (7255 dist-new-flow), consistency author a7cd637 (7253 dist-new-cm).
VAE r2 NOT ACCEPTED (ring z-label regression + beta0.2 missing z=-1); sent to author a10d6ce (port 7253 or 7256); 4795/dist-review294 retired
VAE r2 corrections done; recheck r3 reviewer ab15585 on 4795 dist-review297 (start 08:36:07)
VAE ACCEPTED r3, integrated; genfound (planned) removed + touched.
Launched VQ-VAE author a2f2fc4 (7256 dist-new-vqvae), hierarchical VAE author ad66b3f (7257 dist-new-hvae). Latent diffusion not started yet (RAM; 5 authors running).
CFG author done (score-sde planned removed by coordinator); closure r1 reviewer a29c294 on 4795 dist-review298 (start 09:08:52). Latent diffusion author a330516 launched (7254 dist-new-ldm). All 10 now started.
2026-12-22: all 6 agents died on billing API error (18 Dec ~09:30). Restarted 4795 preview of dist-review298; resumed CFG reviewer a29c294 and authors flow a277a00, cm a7cd637, hvae ad66b3f, vqvae a2f2fc4, ldm a330516 via SendMessage.
CFG r1 NOT ACCEPTED (5 blockers: §7 timing claim, D&N scale convention, practice leaks 2/4, BatchFigure accents, TiltLab clipping); sent to author a6a6348 (port 7258); 4795/dist-review298 retired
CFG corrections done; recheck r2 reviewer a29c294 on 4795 dist-review299 (start 13:03:09, 22 Dec)
CFG ACCEPTED r2 (22 Dec), integrated; prereqs in catalogue. Inbound CFG links exist in in-progress consistency/flow/hvae/ldm drafts — check for '(planned)' at their review.
Flow author done; closure r1 reviewer launched on 4795 dist-review300 (start 13:36:43, 22 Dec). On accept: prereqs to catalogue; drop planned for consistency once published; cfg.jsx + consistency.jsx link flow as planned.
VQ-VAE and consistency authors done; closure r1 reviewers for both launched on SHARED 4796 dist-review301 (start 13:41:15, 22 Dec) - retire only when both finish. vq-vae links hvae without planned: restore if hvae not published. ddim.jsx §5 says consistency planned: drop on accept.
HVAE author done; building 302 on 4797
HVAE closure r1 reviewer launched on 4797 dist-review302 (start 13:56:05, 22 Dec)
VQ-VAE r1 NOT ACCEPTED (5 blockers: copy baseline, codebookStep averages state, commitment reason, practice 7 conclusion, §3 missing arrow); sent to author a2f2fc4 (7256). 4796/dist-review301 KEPT: consistency reviewer a8be426 still on it.
FLOW r1 NOT ACCEPTED (7 text blockers); sent to author a277a00 (7255); reviewer is a48a424; 4795/dist-review300 retired
CM r1 NOT ACCEPTED (10 blockers); sent to author a7cd637 (7253), incl. rerun cd_1d.py; reviewer a8be426; 4796/dist-review301 retired (both reviewers done)
VQ-VAE corrections done; building 303 on 4795 for r2 (reviewer aca03b1)
VQ-VAE r2 recheck sent to reviewer aca03b1 on 4795 dist-review303 (start 14:26:36)
VQ-VAE r2: 1 leak clause; coordinator cut it; building 304 on 4795 for r3
FLOW r1 corrections done; r2 recheck planned on shared 304 (4795) if sources predate it; reviewer a48a424
Shared 304 on 4795 (start 14:39:11): VQ-VAE r3 -> aca03b1, FLOW r2 -> a48a424. Retire only when both finish.
VQ-VAE ACCEPTED r3, integrated via accept.sh; prereqs in catalogue. PENDING planned-tag cleanup pass once hvae/flow/cm/ldm all accepted: vae-elbo.jsx (3 spots, incl. 'Three later lessons, all planned'), cfg.jsx (flow x2), ddim.jsx (cm), score-sde.jsx (ldm), vq-vae.jsx (ldm), hierarchical-vae.jsx + latent-diffusion.jsx (vqvae), consistency<->flow. Touch every row after.
HVAE r1 NOT ACCEPTED (10 blockers); sent to author ad66b3f (7257), hvae_digits rerun ~45 min; reviewer a60c655; 4797/dist-review302 retired
LDM author done; building 305 on 4796 for r1
LDM closure r1 reviewer launched on 4796 dist-review305
FLOW r2: 2 wording regressions, coordinator fixed; building 306 on 4795 for r3 (a48a424). LDM reviewer = af894f9.
FLOW r3 sent to a48a424 on 4795 dist-review306
CM r1 corrections done; building 307 on 4797 for r2 (a8be426)
FLOW ACCEPTED r3, integrated; 4795 retired. Prereqs for flow, cm, ldm, hvae ALL added to catalogue already.
CM r2 sent to a8be426 on 4797 dist-review307
CM r2: 1 word; coordinator fixed + flow links; building 308 on 4797 for r3 (a8be426)
CM r3 sent to a8be426 on 4797 dist-review308
CM ACCEPTED r3, integrated; 4797 retired. 8 of 10 accepted; left: ldm (r1 review af894f9 on 4796), hvae (author ad66b3f fixing).
LDM r1 NOT ACCEPTED (12 blockers incl. unseeded nets, uncorrected EMA start, lost TeX backslashes); sent to author a330516 (7254); reviewer af894f9; 4796 retired
HVAE r1 corrections done; building 309 on 4797 for r2 (a60c655)
HVAE r2 sent to a60c655 on 4797 dist-review309
LDM r1 corrections done; checkpoints.pt moved to scratchpad ldm/keep; building 310 on 4796 for r2 (af894f9)
LDM r2 sent to af894f9 on 4796 dist-review310
HVAE r2: 2 sentences; coordinator fixed + 3 minors + vqvae tag; building 311 on 4797 for r3 (a60c655)
HVAE r3 sent to a60c655 on 4797 dist-review311
HVAE ACCEPTED r3, integrated; 4797 retired. 9 of 10; only ldm r2 left (af894f9 on 4796).
LDM ACCEPTED r2, integrated; 4796 retired. ALL 10 ACCEPTED. Now: planned cleanup + touch rows, stale-row scan, 4 CI checks, ask user to commit.
10 ACCEPTED, planned cleanup done, 4 CI green; awaiting user OK to commit
COMMITTED+PUSHED 10 lessons 2d39f2d4. User also OK'd fixing order issues (11 published math/DSA).
ORDER FIX: math/DSA reordered (track-definitions readerPlacements + section split), 17 lesson sentences, rows touched, 59 violations left (planned only). Running CI, then commit+push (user OK'd).
ORDER FIX committed+pushed b1c2b2a8
