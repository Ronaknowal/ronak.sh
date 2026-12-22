# Diffusion Alignment (reward fine-tuning, DDPO, Diffusion-DPO): research record

Topic id `diffusion-alignment-reward-fine-tuning-ddpo-diffusion-dpo`, level frontier. New lesson,
revision 1, full mode. Author record; not an independent review. Sources read 22 December 2026.

## Blueprint

The catalogue blueprint in `src/learn/data/curriculum/generative-graph-expansion.js` is the minimum
scope and was not edited. How it is met:

| Blueprint item | Where |
| --- | --- |
| Denoising as a multi-step decision process for a policy gradient | §4, §5 |
| DPO adapted to diffusion likelihood bounds | §7, four steps, each approximation named |
| Reward over-optimization detected by held-out preference and diversity checks | §8, §9 |
| Reward against held-out quality curve; "When does a rising reward stop meaning better samples?" | §8, checkpoint lab |
| Interaction: regularization strength × training steps | §8, price/strength × updates |
| Practice: tune a small sampler; report reward, preference, diversity, divergence separately | practice 7 |
| "Higher reward is not proof that people prefer it" | §8, §9, practice 5 |
| "Diffusion-DPO relies on a bound" | §7 steps 2 and 4 |
| Online and offline kept apart | §7 end |
| Reward model not presented as ground truth | §2, §8 (the simulated person is a formula, said in the opening) |

## Hurdles and how the page meets them

1. *What is the goal, exactly?* Two outcomes in numbers, then the tilted distribution, then a lab (§1).
2. *How can a score that has no slope train a network?* One decision with four draws by hand, a
   100,000-batch check, then a chain (§5).
3. *Where does the probability in DPO come from when a diffusion model has none?* Four bold steps (§7).
4. *Why does a better score mean worse images?* The person's curve beside the reward curve (§8).
5. *Is narrowness always hacking?* The person's own best model, by weighting, without training (§8).

## Departures and choices

- The price is written λ, not β, because β is the noise schedule in the DDPM lesson. Said in §1.
- The last jump adds no noise. It is not a decision and is always made by the reference, so the path
  KL is finite and complete.
- The person is a formula. The lesson says so in the opening, §2 and `data-provenance.md`.
- Policy-gradient basics are built in place for one decision; the RLHF and DPO lessons are linked for
  the reward-model loss, the tilted distribution, PPO clipping and the cancelling normalizer.
- Left out: DDPO's per-prompt statistics in code (no prompts here), diffusion-KTO, step-aware
  preference methods, SPO, reward ensembles, negative-prompt preference guidance. The survey is linked.

## Claim ledger

| Claim | Source | Read |
| --- | --- | --- |
| DDPO-SF and DDPO-IS; RWR behind DDPO; RWR justified for exact likelihood; per-prompt statistics; clip 1e-4; JPEG rewards; aesthetic predictor 176,000 ratings; incompressibility ends in noise; "n animals" attack; no general remedy, checkpoint chosen by eye | https://arxiv.org/abs/2305.13301 | main text, and appendices A–E from the PDF |
| Log-probability averaged over dimensions | https://github.com/kvablack/ddpo-pytorch, `ddim_with_logprob.py`, `train.py` | files |
| What the project page shows | https://rl-diffusion.github.io/ | page |
| KL penalty per decision; lemma 4.2 | https://arxiv.org/abs/2305.16381 | text |
| Diffusion-DPO derivation, Jensen bound, constant weight; 851,293 pairs; 70.0% and 64.7%; winners-only training helps SD1.5, hurts SDXL | https://arxiv.org/abs/2311.12908 | text |
| Same noise and step in a pair | https://github.com/SalesforceAIResearch/DiffusionDPO `train.py` | file |
| Truncation, K = 1; over 200-fold efficiency; LoRA scaling best; collapse | https://arxiv.org/abs/2309.17400 | text |
| 25 times fewer reward evaluations; random K; full chain collapsed within two epochs; withdrawn, subsumed | https://arxiv.org/abs/2310.03739v2, v5 listing; https://arxiv.org/abs/2407.08737 | text; abstract page |
| 136,892 comparisons; 65.14% | https://arxiv.org/abs/2304.05977 | text |
| PickScore 70.5%, over 500,000 examples | https://arxiv.org/abs/2305.01569 | text |
| Gold reward rises, then falls with KL; peak moves with the reward model | https://arxiv.org/abs/2210.10760 | text |
| Tuned models scored by rewards not trained on | https://arxiv.org/abs/2402.08552 | text |
| When a priced path reaches the tilted distribution | https://arxiv.org/abs/2409.08861 | text |
| Flow-GRPO: random sampler, comparison within a prompt, collapse without KL | https://arxiv.org/abs/2505.05470 | text |
| Survey listed under further learning | https://arxiv.org/abs/2409.07253 | v4 text |
| TRL's DDPO trainer: names, defaults, reward function returns two values | https://github.com/huggingface/trl at v0.23.1, `ddpo_trainer.py`, `ddpo_config.py`, `examples/scripts/ddpo.py` | files |
| Trainer removed 15 September 2025, absent from v0.24.0 and main | commit 78f1a92, pull request 4068; the files answer 404 at both | commit list, HTTP status |

Papers marked "text" were read through a fetch tool that answers questions about roughly the first
100,000 characters of a page, not line by line. Search also showed arXiv 2512.24146 and 2610.01789;
neither was opened or cited.

Local claims come from the `*.py.stdout.txt` files, with three exceptions: the strength 0.3 trial in
§8 (`preference(0.3, seed=0)` of the published program, run in a scratch folder),
practice 7 (the snippet run in a scratch folder), and hand arithmetic (checked in Python).

## Practice answers

1. 0.325, 0.322, 0.353; mean 1.028; 0.0835 nats. 2. 1.68 and 3.68. 3. −0.625; (1.25, −2.5); 0.0625;
ratio 1.60, gradient zero. 4. Loss 0.377; no. 5. 47%, 42% to 52%; do not ship. 6. DDPO with a price;
Diffusion-DPO; truncated backpropagation; best-of-n. 7. Price 0: 28.59, −12.82, coverage 0;
price 0.3: 11.04, 1.51, 0.631.
