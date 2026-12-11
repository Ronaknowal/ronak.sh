# RLHF study design

This summary lists the settings the bundled programs use. They were fixed before any model was fitted, and no hyperparameter or subset search followed the results.

## Real human-comparison reward prediction

- Source: Anthropic's helpful-base training comparisons (`helpful-base` train gzip, SHA-256 `518a5bf288456fc9f3b7c980c54116fba0c52f274d3f4d344675d83e4058f6f4`). Each released chosen/rejected string is split at its last `\n\nAssistant:`; the whole shared prefix must match. Each response has 5–45 words and the prompt at most 65. Empty or equal responses are excluded and counted.
- Split: records are grouped by their normalized first Human turn (whitespace collapsed, case folded). The SHA-256 of `rlhf-study-31|` plus the family digest picks bucket `int(hash[:8], 16) % 5`; bucket 0 is held out. The first 256 training and 128 held-out families (sorted by hash) are kept, with at most two rows per family. No family or exact prompt appears in both splits.
- Features: normalized counts of the 1,024 most frequent training-response words, response length / 45, prompt-word overlap and a constant. This is a deliberately simple text baseline, not a pretrained encoder.
- Fit: a linear head on chosen-minus-rejected features, zero start, 400 full-batch gradient steps at learning rate .5, L2 .01 (constant excluded). A length-only head uses the same budget. Reported: accuracy (ties count .5), BCE in nats, Brier score, mean reward gap, five probability bins, length strata and every held-out prediction. The fit is deterministic (zero start, full batch), so it uses no random seed; the 31 above is only the split salt.
- Library route: TRL `RewardTrainer` 1.14.2 with Transformers 5.19.0 on the first 128 training and 64 held-out records; a train-only word tokenizer (at most 1,024 words plus PAD, UNK, BOS, EOS); a one-layer GPT2 sequence-classification model built from configuration (width 32, two heads, context 256, dropout 0); CPU float32, batch 8, exactly 20 AdamW steps at learning rate .001, no margin or centering, `max_length` 192 without truncation. An initial loss and gradient check against a direct calculation comes first.

## Constructed token loop

- Vocabulary `[PAD, BOS, EOS, one, sentence, France, Italy, Paris, Rome, is, capital, of, .]`. A prompt is BOS + `one` or `sentence` + a country. A short answer is capital + EOS; a long answer is capital + `is capital of` + country + `.` + EOS.
- Data: eight demonstrations (both lengths for each prompt, so the starting policy follows instructions imperfectly) and eight constructed comparisons (four prefer the requested length, four prefer the correct capital).
- Models: the Causal Language Modeling lesson's decoder (width 32, two heads, two layers, context 16, dropout 0) with a value head on each pre-action hidden state. Seed 31, CPU float32, two Torch threads.
- SFT: 120 AdamW updates at learning rate .003, gradient-norm clip 1, token-mean loss on response tokens including EOS.
- Reward model: a separate decoder of the same size with a scalar head on the last valid token; seed 37, 120 AdamW updates at .002, weight decay .01, mean pair softplus. Its scores are centred once by the mean training-response score and it is then frozen.
- PPO: the reference is a frozen copy of the SFT actor. Temperature 1 over the full vocabulary (PAD or BOS draws stay visible as sampled tokens). A response ends at EOS or after eight actions, both treated as terminal (bootstrap 0). Twenty rounds of 16 responses; per-action reward −.1 × (old − reference log probability) plus the centred learned score on the last action; γ 1, λ .95, valid-only advantage normalization. Four epochs per rollout, minibatches of four whole trajectories, token-mean losses, total loss = clipped policy loss + .5 × value MSE, clip ε .2, AdamW .001, gradient-norm clip 1.
- Evaluation: the SFT checkpoint and rounds 5, 10, 15 and 20, eight responses per prompt with sampling seed 901. Reported: learned proxy score, the exact-response criterion (correct capital and requested length), sampled sequence log ratio, length, EOS and malformed counts, and the literal outputs. The same four prompts are reused, so this shows the mechanism, not held-out generalization.

## Algebra and framework checks

- Categorical gradients, GAE, head gradients and clipping cases are checked analytically, by finite differences and with autograd. The baseline Monte Carlo uses 20,000 draws with seed 41.
- The Transformers bridge builds its own small GPT2 language model with a value head (width 32, two heads, two layers, dropout 0). It checks that gathered log probabilities and GPT2's native causal loss give the same objective, then takes one actor/value update. Its architecture differs from the lesson's decoder, so weight-by-weight parity is not claimed.
