# Model merging rewrite: research record and claim ledger

Author record for the December 2026 rewrite. Sources were read on 2026-12-10 unless stated.
"Read" means the page or extracted text was inspected for the quoted passage.

## Canonical treatments and coverage decisions

| Source | What was read | Coverage decision |
| --- | --- | --- |
| Wortsman et al., Model soups, arXiv 2203.05482 v3 (ICML 2022), PDF text | §2 (uniform soup, greedy soup, Recipe 1), §3.3 takeaways, ViT-G/14 paragraph | Core §4: uniform vs greedy, sorting by validation accuracy, keep when accuracy `>=` (Recipe 1 uses ≥; prose says "improves"), 90.94% ImageNet, error barrier at high learning rate |
| Ilharco et al., Task Arithmetic, arXiv 2212.04089 v3 (html) | §2 definitions, §6 orthogonality, App. B.1 λ grid and 95% control rule, frozen heads | Core §2, §5. Analogy defined but not run (stated) |
| Yadav et al., TIES-Merging, arXiv 2306.01708 (html) | §3 redundancy and sign conflict, §4.2 Algorithm 1, §5 λ = 1 / top-20% recipe, App. B.2 λ range | Core §6 with one definition (mass), λ, count rule contrasted |
| Yu et al., DARE, arXiv 2311.03099 v3 (html) | Abstract, §1, §3.1–3.2, §4.2 (size tolerance, WizardMath-70B at 0.99), §4.6 (0.002 condition, WizardCoder-Python on Llama-2-13b, 0.0 pass@1 at 10%) | Core §7 with both conditions; venue not shown on the page, so cited as arXiv v3 |
| Frankle et al., arXiv 1912.05671 (ICML 2020), abstract | Stability to SGD noise early in training; linearly connected minima | §3 |
| Neyshabur et al., arXiv 2008.11687 (NeurIPS 2020), abstract | Fine-tuned models stay in the same basin and are close in parameter space | §3 |
| mergekit README (github.com/arcee-ai/mergekit) | Method table (models, base requirement), CLI form, LoRA extraction, LGPL-3.0 | §10 |
| mergekit docs/merge_methods.md | `weight`, `density`, `lambda`, `t` semantics (t = 0 is the base model) | §10, ties-config.yml |
| mergekit merge_methods/slerp.py (re-checked at commit add55c0, 2026-12-07; latest release v0.1.5) | Angle from normalised tensors, coefficients applied to unnormalised tensors, `dot_threshold` 0.9995 linear fallback, exactly two inputs incl. base | §8, merging.slerp_tensor |
| mergekit merge_methods/generalized_task_arithmetic.py and registry.py at add55c0 (ties/dare_ties fix ConsensusMethod.sum; ties default_normalize True) | Consensus "sum" (paper) vs "count"; normalize divides by Σ weight·mask; λ applied after | §10 |
| PEFT model-merging guide and LoRA reference v0.22.0 | `add_weighted_adapter` types; `linear` "a very rough approximation"; `cat`/`svd` precise; `majority_sign_method` total/frequency | §9 |
| Hu et al., LoRA, arXiv 2106.09685, abstract | No additional inference latency once merged | §9 |
| Akiba et al., arXiv 2403.13187 v2 (Nat Mach Intell 2025), abstract | "parameter space and data flow space"; "surpassing models with significantly more parameters" | §10 (quoted; the review's "70B" figure is not on the abstract page and is not used) |
| Xiao et al., LM-Cocktail, arXiv 2311.13534, abstract | Weighted average with base or peer models | §10–11; the earlier "computed analytically" claim was removed (not supported by the abstract) |
| Shoemake 1985 | Not re-read (paywalled); cited only as SLERP's origin in animation | §8 |

Removed as unsourced: Open LLM Leaderboard "dozens of merged models", "thousands of community-merged models", "under ten minutes on a single CPU", "safety ... concentrated part of the weight space", "DARE+TIES is the most robust combination", cosine-threshold decision rules (>0.5, <−0.3, >0.9), the 13B/1B DARE drop-rate claim.

## Measured claims (all from programmes in public/learn-code/model-merging/)

Environment: Windows 11, Python 3.12.8, PyTorch 2.6.0 (CPU, 4 threads for digits; RTX 2060 for GPT-2), scikit-learn 1.7.2, transformers 5.5.4.

- Digits study (`merge_study.py`): every number in §1–§8½ and the figures, from `merge-results.json`. Two consecutive runs printed byte-identical output (before and after changing `trim` from `topk` to `kthvalue`).
- LoRA (`lora_merge.py`): §9 numbers; rerun identical.
- Lineage (`check_lineage.py` on checkpoints from `make_twins.py`): 0.0025 and 1.0119 distances; GPU fine-tune, so the first can vary slightly.
- GPT-2 (`gpt2_merge.py`): §10 table; GPU, values vary slightly between runs (stated on the page).

## Hand-computed practice values

Task 1–8 values were computed by hand and re-checked with Python in the author's scratch work; task 9 by running the count rule on the study's models (see review Corrections).
