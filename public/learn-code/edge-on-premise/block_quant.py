"""Q8_0 and Q4_0 block quantization, the way GGUF files store weights, applied to GPT-2.

Every block of 32 weights gets one FP16 scale d. Q8_0 stores each weight as a signed
byte q with w ~ q * d. Q4_0 stores a 4-bit code q in 0..15 with w ~ (q - 8) * d, two
codes per byte. The rounding rules follow llama.cpp's reference quantizers.

The programme quantizes every weight matrix of GPT-2 small (124M parameters), measures
the bytes, the weight error and the model's perplexity on the first chapter of Alice's
Adventures in Wonderland, and writes two example blocks to quant_blocks.json. The last
format keeps the token embedding, which GPT-2 also uses as its output layer, in Q8_0.
GPT-2's weights come from the Hugging Face Hub (about 550 MB, downloaded once).
"""
import json
import math
from pathlib import Path

import numpy as np
import torch
from transformers import GPT2LMHeadModel, GPT2TokenizerFast

BLOCK = 32
HERE = Path(__file__).parent


def round_half_away(x):
    """C's roundf: halves go away from zero (NumPy's rint would round them to even)."""
    return np.trunc(x + np.copysign(0.5, x))


def quantize_q8_0(w):
    """w: (rows, cols) with cols a multiple of 32. Returns FP16 scales and int8 codes."""
    blocks = w.reshape(-1, BLOCK).astype(np.float32)
    d = np.abs(blocks).max(axis=1, keepdims=True) / 127
    inv = np.divide(1.0, d, out=np.zeros_like(d), where=d != 0)
    q = round_half_away(blocks * inv).astype(np.int8)
    return d.astype(np.float16), q


def dequantize_q8_0(d, q, shape):
    return (q.astype(np.float32) * d.astype(np.float32)).reshape(shape)


def quantize_q4_0(w):
    """Scale from the signed value of largest magnitude, so that value maps to code 0 (-8 * d)."""
    blocks = w.reshape(-1, BLOCK).astype(np.float32)
    rows = np.arange(len(blocks))
    extreme = blocks[rows, np.abs(blocks).argmax(axis=1)][:, None]
    d = extreme / -8
    inv = np.divide(1.0, d, out=np.zeros_like(d), where=d != 0)
    q = np.minimum(15, np.floor(blocks * inv + 8.5)).astype(np.uint8)
    packed = q[:, :16] | (q[:, 16:] << 4)          # element j low nibble, j + 16 high nibble
    return d.astype(np.float16), q, packed


def dequantize_q4_0(d, q, shape):
    return ((q.astype(np.float32) - 8) * d.astype(np.float32)).reshape(shape)


def weight_matrices(model):
    """GPT-2 stores Conv1D weights as (in, out); blocks run along the input dimension."""
    for i, block in enumerate(model.transformer.h):
        for name, layer in [('attn.c_attn', block.attn.c_attn), ('attn.c_proj', block.attn.c_proj),
                            ('mlp.c_fc', block.mlp.c_fc), ('mlp.c_proj', block.mlp.c_proj)]:
            yield f'h.{i}.{name}', layer.weight, True
    yield 'wte (also the output layer)', model.transformer.wte.weight, False


def perplexity(model, ids, window=1024):
    nll, count = 0.0, 0
    with torch.no_grad():
        for start in range(0, len(ids) - 1, window):
            chunk = torch.tensor(ids[start:start + window + 1])[None]
            if chunk.shape[1] < 2:
                break
            logits = model(chunk[:, :-1]).logits
            loss = torch.nn.functional.cross_entropy(logits[0], chunk[0, 1:], reduction='sum')
            nll += loss.item()
            count += chunk.shape[1] - 1
    return math.exp(nll / count), count


def main():
    torch.manual_seed(0)
    tokenizer = GPT2TokenizerFast.from_pretrained('gpt2')
    text = (HERE / 'alice-chapter1.txt').read_text(encoding='utf-8')
    ids = tokenizer(text)['input_ids']
    model = GPT2LMHeadModel.from_pretrained('gpt2').eval()
    original = {name: p.detach().clone() for name, p, _ in weight_matrices(model)}
    n_weights = sum(p.numel() for p in original.values())
    print(f'GPT-2 small: {n_weights:,} weights in {len(original)} matrices; {len(ids):,} tokens of text')

    base, counted = perplexity(model, ids)
    print(f'\n{"format":<15} {"bytes":>13} {"bits/weight":>12} {"rel. RMS error":>15} {"perplexity":>11}')
    print(f'{"F32":<15} {4 * n_weights:>13,} {32:>12.2f} {0:>15.4f} {base:>11.3f}')

    blocks_out = {}
    for fmt in ['Q8_0', 'Q4_0', 'Q4_0, wte Q8_0']:
        total_bytes, err2, ref2 = 0, 0.0, 0.0
        for name, param, conv in weight_matrices(model):
            w = original[name].numpy()
            rows = w.T if conv else w                 # (out, in): contiguous runs along "in"
            if fmt == 'Q8_0' or (fmt.endswith('wte Q8_0') and name.startswith('wte')):
                d, q = quantize_q8_0(rows)
                back = dequantize_q8_0(d, q, rows.shape)
                total_bytes += d.nbytes + q.nbytes
            else:
                d, q, packed = quantize_q4_0(rows)
                back = dequantize_q4_0(d, q, rows.shape)
                total_bytes += d.nbytes + packed.nbytes
            err2 += float(((back - rows) ** 2).sum())
            ref2 += float((rows ** 2).sum())
            param.data = torch.from_numpy(np.ascontiguousarray(back.T if conv else back))
            if fmt == 'Q4_0' and name == 'h.0.attn.c_attn':
                blocks = rows.reshape(-1, BLOCK)
                ratio = np.abs(blocks).max(axis=1) / np.median(np.abs(blocks), axis=1)
                for label, index in [('typical', int(np.argsort(ratio)[len(ratio) // 2])),
                                     ('outlier', int(ratio.argmax()))]:
                    blocks_out[label] = {
                        'matrix': name, 'block': index,
                        'weights': [round(float(v), 5) for v in blocks[index]],
                        'scale': float(d[index, 0]),
                        'codes': [int(c) for c in q[index]],
                        'max_over_median': round(float(ratio[index]), 2),
                    }
        ppl, _ = perplexity(model, ids)
        print(f'{fmt:<15} {total_bytes:>13,} {8 * total_bytes / n_weights:>12.2f} '
              f'{math.sqrt(err2 / ref2):>15.4f} {ppl:>11.3f}')
        for name, param, _ in weight_matrices(model):
            param.data = original[name].clone()

    print(f'\nperplexity measured over {counted:,} predicted tokens')
    for label in ['typical', 'outlier']:
        b = blocks_out[label]
        used = len(set(b['codes']))
        print(f'{label:>8} block {b["block"]} of {b["matrix"]}: largest/median magnitude '
              f'{b["max_over_median"]}, scale d = {b["scale"]:.5f}, {used} of 16 codes used')
    (HERE / 'quant_blocks.json').write_text(json.dumps(blocks_out, indent=1), encoding='utf-8')


if __name__ == '__main__':
    main()
