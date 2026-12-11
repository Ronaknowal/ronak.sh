"""What fits on a device, and how fast it can decode.

Memory = weights + KV cache + runtime buffers, against the memory a device leaves free.
Decode speed is bounded by memory bandwidth: every generated token reads every weight
matrix once (the input embedding table only one row) and the whole KV cache so far, so
    tokens per second <= bandwidth / bytes read per token.
The second part compares that bound with llama.cpp's published Apple Silicon runs.
"""
import json
from pathlib import Path

HERE = Path(__file__).parent
SPECS = json.loads((HERE / 'specs.json').read_text(encoding='utf-8'))
GB = 1e9


def weight_bytes(model, bits):
    return model['params'] * bits / 8


def kv_bytes_per_token(model, bytes_per_value):
    return 2 * model['layers'] * model['kv_heads'] * model['head_dim'] * bytes_per_value   # K and V


def bytes_read_per_token(model, bits, context, bytes_per_value):
    skipped = 0 if model['tied_output'] else model['embedding_params']   # lookup reads one row
    return (model['params'] - skipped) * bits / 8 + context * kv_bytes_per_token(model, bytes_per_value)


def budget(model, bits, kv_tokens):
    w = weight_bytes(model, bits)
    kv = kv_tokens * kv_bytes_per_token(model, SPECS['kv_bytes_per_value'])
    return w, kv, w + kv + SPECS['runtime_buffers_gb'] * GB


def main():
    kv_tokens = 8192
    devices = SPECS['devices']
    print(f'Memory needed with {kv_tokens:,} tokens of FP16 KV cache, '
          f'plus {SPECS["runtime_buffers_gb"]} GB of runtime buffers')
    print('free memory: ' + ', '.join(f'{k} {d["memory_gb"] - d["reserved_gb"]} GB' for k, d in devices.items()))
    print(f'\n{"model":<14} {"format":<7} {"weights":>8} {"KV":>6} {"total":>7}  fits on')
    for name, model in SPECS['models'].items():
        for fmt, bits in SPECS['formats_bits_per_weight'].items():
            w, kv, total = budget(model, bits, kv_tokens)
            fits = [k for k, d in devices.items() if total <= (d['memory_gb'] - d['reserved_gb']) * GB]
            print(f'{name:<14} {fmt:<7} {w / GB:>7.2f}G {kv / GB:>5.2f}G {total / GB:>6.2f}G  '
                  + (', '.join(fits) if fits else 'none'))

    model = SPECS['models']['llama-3.1-8b']
    print(f'\nDecode bound for llama-3.1-8b at {kv_tokens:,} tokens of context (tokens/s)')
    print(f'{"device":<22}' + ''.join(f'{fmt:>9}' for fmt in SPECS['formats_bits_per_weight']))
    for key, d in devices.items():
        row = [d['bandwidth_gb_s'] * GB / bytes_read_per_token(model, bits, kv_tokens, 2)
               for bits in SPECS['formats_bits_per_weight'].values()]
        print(f'{key:<22}' + ''.join(f'{v:>9.1f}' for v in row))

    runs = json.loads((HERE / 'llamacpp_apple_measurements.json').read_text(encoding='utf-8'))
    shape = runs['model_shape']
    print(f'\nllama.cpp tg128, {runs["model"]}: measured / bound (share of bound)')
    for chip in runs['chips']:
        cells = []
        for fmt, bits in runs['bits_per_weight'].items():
            measured = chip['tg128'][fmt]
            bound = chip['bandwidth_gb_s'] * GB / bytes_read_per_token(shape, bits, 64, 2)
            cells.append(f'{fmt} —' if measured is None else
                         f'{fmt} {measured:.1f}/{bound:.1f} ({measured / bound:.0%})')
        print(f'{chip["chip"]:<24} ' + '   '.join(cells))
    print('\npp512 tokens/s, lowest–highest over the formats: '
          + '; '.join(f'{c["chip"].split(" (")[0]} {min(v for v in c["pp512"].values() if v):.0f}–'
                      f'{max(v for v in c["pp512"].values() if v):.0f}' for c in runs['chips']))


if __name__ == '__main__':
    main()
