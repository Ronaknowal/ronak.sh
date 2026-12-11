# Context Window Extension: research record and claim ledger

Written 9–10 December 2026 for the revision-1 rewrite of `src/learn/data/topics/context-window-extension.jsx`. Every source below was read (web pages fetched on 9–10 December 2026; library source read from the installed package). "Read" means the cited section or file; nothing is attributed to a page that was not read.

## Scope and ownership

- This lesson owns: why RoPE models fail past the trained length (unseen relative angles per pair; softmax spreading over more keys), Position Interpolation, base change (NTK-aware) and dynamic scaling, YaRN (by-parts ramp and temperature), the llama3 rule as a ramp, LongRoPE at summary depth, the transformers implementation and config fields, released-model recipes, evaluation and failure modes.
- Linked, not re-taught: RoPE derivation and relative-angle property, the first geometric pass over PI/NTK/YaRN, XPos, LongRoPE2's objective and dynamic-cache rephasing (Positional Encodings §3 and §8); KV-cache memory (KV-Cache & Memory Management); architectural long-context alternatives (Long-Context Sequence Models, Sparse & Linear Attention, Ring Attention). Next lesson: Retrieval-Augmented Generation.

## Sources read

| Source | Parts read | Used for |
| --- | --- | --- |
| Chen, Wong, Chen, Tian, *Extending Context Window of LLMs via Positional Interpolation*, arXiv 2306.15595 (v1 27 Jun 2023), HTML v2 | abstract; §2.2, Fig. 2; §2.3 Eq. 4, Theorem 2.1; §3.1; §3.3 Table 4 | PI rule; perplexity >10³ when extrapolating; fitted score up to ~8000 outside vs ~±1 inside; ≤1000 steps to 32768; Pile; passkey ~200 steps; direct FT 2560 after >10,000 steps; ~600× bound |
| Peng, Quesnelle, Fan, Shippole, *YaRN*, arXiv 2309.00071, HTML v2 | §1, §3.1 (Def. 1, Eqs. 14–16), §3.2 (Eqs. 13, 17–20), §3.3, §3.4 (Eqs. 21–22, 25), App. A.2, §4.1–4.2 | NTK-aware base change and attribution to bloc97 [6]; "performs much better … non-fine-tuned"; "some dimensions are slightly extrapolated"; s set higher in practice; by-parts ramp with α=1, β=32; dynamic s=max(1,l'/L), emozilla [14], cache-before-RoPE warning; √(1/t)=0.1 ln s+1 applied to q and k; empirical fit, entropy only suggested; 400 steps s=16 on PG19 64k, +200 steps s=32 |
| Ding et al., *LongRoPE*, arXiv 2402.13753 (21 Feb 2024) | abstract | searched non-uniform factors, 8× without fine-tuning, 256k fine-tune then second interpolation to 2048k, 8k readjustment, LLaMA2 and Mistral, ≤1k steps |
| Liu et al., *Lost in the Middle*, arXiv 2307.03172 (TACL) | abstract | U-shape quotes; no mechanism claimed |
| Llama 3 report, arXiv 2407.21783 HTML v3 | §3.2, §3.4.2 | base 500,000; 8K→128K in six stages, ~800B tokens; advance criteria |
| Llama 3.1 8B Instruct `config.json` (unsloth mirror of the gated release) | rope_scaling block | llama3, factor 8, low 1, high 4, original 8192, max 131072, head_dim 128 |
| DeepSeek-V3 report arXiv 2412.19437 HTML v2 §4.3; `config.json` | §4.3; rope_scaling | YaRN s=40, α=1, β=32 on decoupled shared key; 2×1000 steps, 32K bs 1920, 128K bs 480, lr 7.3e-6; config factor 40, mscale 1, mscale_all_dim 1, original 4096 |
| Qwen3-8B model card | "Processing Long Texts" | native 32,768; YaRN factor 4 to 131,072; static-YaRN caveat; factor 2 for ~65,536 |
| Phi-3-mini-128k-instruct `config.json` | rope_scaling | longrope, original 4096, max 131072, 48 factors per list |
| transformers 5.5.4 installed source: `modeling_rope_utils.py`, `models/llama/modeling_llama.py`, `models/deepseek_v3/modeling_deepseek_v3.py` | full rope functions; rotary module; attention; DeepSeek softmax scale | rope types; YaRN index ramp with floor/ceil; attention_factor on cos/sin; dynamic formula; longrope short/long and sqrt(1+ln s/ln L); llama3 rule; rotated keys stored in cache; rotate_half pairing; DeepSeek multiplies softmax scale by mscale² |
| Tancik et al. 2020, arXiv 2006.10739 | title/abstract page (URL checked) | named as the Fourier-features motivation only |
| EleutherAI blog "YaRN" | URL resolved (200) | further-learning link only; no claim taken from it |

Not reachable: the bloc97 and emozilla Reddit posts (site refuses automated fetches). The lesson attributes them only through YaRN's references [6] and [14].

## Claim ledger (lesson claim → evidence)

| Claim on the page | Evidence |
| --- | --- |
| θᵢ, λᵢ, rᵢ, multipliers per pair for d=32, b=10000, L=4096, s=8 | `rope_extension-output.txt` (run 9 Dec 2026, Python 3.12.8, NumPy 2.4.4); same values from `context-extension-models.js` (node check) |
| Base change keeps pair 0, divides last pair by s; new base 91,895.9 | programme assertion and output |
| llama3 rule = by-parts ramp α=1, β=4 | programme assertion; derivation from transformers `_compute_llama3_parameters` |
| Dynamic base at 8× equals static factor-8 base change; last-pair multipliers 0.6667/0.5/0.125 | programme output |
| Pairs 12–15 leave the trained arc beyond 4095; base change leaves 12–14 slightly outside at 32,760 (pair 12: 0.988 vs 0.652 turns) | computed from output table; angle lab state |
| Attention row: 0.0515 → 0.0067 weight, 11.02 → 14.27 bits; corrected 0.0577 / 13.39; 0.3286 at 4096 corrected | programme output (model of scores, labelled as such) |
| YaRN scale 1.207944, logit multiplier 1.459129; cos at position 0 equals attention factor | both outputs |
| transformers YaRN ramp from pair 5 to 12; max paper/library gap 0.3442 at pair 8 | both outputs |
| attention_factor 1.0 disables temperature | bridge output |
| longrope default attention factor 1.118034 | bridge output |
| Wrong width example: 10000^(−126/4096) ≈ 0.753 vs ≈ 0.00012 | computed (Python) |
| Released-model facts | sources above, with section numbers on the page |

## Decisions

- No perplexity curves: no measured runs were made; published numbers are quoted with locators instead (review finding 3).
- Temperature drawn with a declared score model, not an invented trained-model heat map.
- YaRN explained with the paper's ramp and the library's ramp side by side, since checkpoints follow the library.
