"""The library route: export GPT-2 to ONNX and let ONNX Runtime quantize it.

Two ONNX Runtime quantizers are compared with the FP32 model:
  int8         quantize_dynamic: weights as 8-bit integers with one scale per matrix,
               activations quantized on the fly
  int8-chan    the same with one weight scale per output channel
  int4         MatMul4BitsQuantizer: weight-only, blocks of 32 along the input dimension
               with one scale each, symmetric (the layout idea of Q4_0), run by MatMulNBits
               with 8-bit arithmetic (accuracy_level 4)
  int4-head32  the same, but the output layer (lm_head) kept in FP32
For each file the programme prints its size, the perplexity on Alice chapter 1 and the
median time of a one-token forward pass on this CPU, which reads every weight once.
Files are written to a temporary folder and deleted at the end.
"""
import math
import statistics
import tempfile
import time
from pathlib import Path

import numpy as np
import onnx
import onnxruntime as ort
import torch
from onnxruntime.quantization import QuantType, quantize_dynamic
from onnxruntime.quantization.matmul_4bits_quantizer import MatMul4BitsQuantizer
from transformers import GPT2LMHeadModel, GPT2TokenizerFast

HERE = Path(__file__).parent


class GPT2(torch.nn.Module):
    """GPT-2 small written out with plain tensor operations and no KV cache, built from
    the Hugging Face weights. Every projection is an nn.Linear, so the export contains
    MatMul nodes that both quantizers recognise."""

    def __init__(self, hf):
        super().__init__()
        sd = {k: v.detach() for k, v in hf.state_dict().items()}
        self.heads = hf.config.n_head
        self.wte = torch.nn.Parameter(sd['transformer.wte.weight'])
        self.wpe = torch.nn.Parameter(sd['transformer.wpe.weight'])
        self.blocks = torch.nn.ModuleList()
        for i in range(hf.config.n_layer):
            p = f'transformer.h.{i}.'
            block = torch.nn.Module()
            for name in ['ln_1', 'ln_2']:
                ln = torch.nn.LayerNorm(768, eps=hf.config.layer_norm_epsilon)
                ln.weight.data, ln.bias.data = sd[p + name + '.weight'], sd[p + name + '.bias']
                setattr(block, name, ln)
            for name in ['attn.c_attn', 'attn.c_proj', 'mlp.c_fc', 'mlp.c_proj']:
                w = sd[p + name + '.weight']               # Conv1D stores (in, out)
                linear = torch.nn.Linear(w.shape[0], w.shape[1])
                linear.weight.data, linear.bias.data = w.T.contiguous(), sd[p + name + '.bias']
                setattr(block, name.replace('.', '_'), linear)
            self.blocks.append(block)
        self.ln_f = torch.nn.LayerNorm(768, eps=hf.config.layer_norm_epsilon)
        self.ln_f.weight.data, self.ln_f.bias.data = sd['transformer.ln_f.weight'], sd['transformer.ln_f.bias']
        self.lm_head = torch.nn.Linear(768, self.wte.shape[0], bias=False)
        self.lm_head.weight.data = sd['transformer.wte.weight'].clone()   # tied in GPT-2

    def forward(self, input_ids):
        positions = torch.cumsum(torch.ones_like(input_ids), dim=1) - 1     # shape-agnostic for export
        x = self.wte[input_ids] + self.wpe[positions]
        for b in self.blocks:
            q, k, v = b.attn_c_attn(b.ln_1(x)).split(768, dim=2)
            q, k, v = [z.reshape(1, -1, self.heads, 64).transpose(1, 2) for z in (q, k, v)]
            scores = q @ k.transpose(-1, -2) / 8.0
            future = torch.ones_like(scores[0, 0]).triu(1).bool()           # causal mask
            att = torch.softmax(scores.masked_fill(future, float('-inf')), dim=-1)
            x = x + b.attn_c_proj((att @ v).transpose(1, 2).reshape(1, -1, 768))
            h = b.mlp_c_fc(b.ln_2(x))
            h = 0.5 * h * (1 + torch.tanh(0.7978845608028654 * (h + 0.044715 * h ** 3)))
            x = x + b.mlp_c_proj(h)
        return self.lm_head(self.ln_f(x))


def perplexity(session, ids, window=1024):
    nll, count = 0.0, 0
    for start in range(0, len(ids) - 1, window):
        chunk = np.array(ids[start:start + window + 1], dtype=np.int64)[None]
        logits = session.run(None, {'input_ids': chunk[:, :-1]})[0][0]
        logits = logits - logits.max(axis=1, keepdims=True)
        logp = logits - np.log(np.exp(logits).sum(axis=1, keepdims=True))
        nll -= float(logp[np.arange(chunk.shape[1] - 1), chunk[0, 1:]].sum())
        count += chunk.shape[1] - 1
    return math.exp(nll / count)


def one_token_ms(session, repeats=60):
    x = np.array([[464]], dtype=np.int64)        # "The"
    for _ in range(5):
        session.run(None, {'input_ids': x})
    times = []
    for _ in range(repeats):
        start = time.perf_counter()
        session.run(None, {'input_ids': x})
        times.append(1000 * (time.perf_counter() - start))
    return statistics.median(times)


def main():
    tokenizer = GPT2TokenizerFast.from_pretrained('gpt2')
    ids = tokenizer((HERE / 'alice-chapter1.txt').read_text(encoding='utf-8'))['input_ids']
    hf = GPT2LMHeadModel.from_pretrained('gpt2').eval()
    model = GPT2(hf).eval()
    probe = torch.tensor([ids[:64]])
    with torch.no_grad():
        gap = (model(probe) - hf(probe).logits).abs().max().item()
    print(f'rewritten GPT-2 against the transformers model: largest logit difference {gap:.1e}')
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        paths = {name: tmp / f'gpt2-{name}.onnx' for name in ['fp32', 'int8', 'int8-chan', 'int4', 'int4-head32']}
        torch.onnx.export(model, (torch.tensor([[464, 3290]]),), str(paths['fp32']), input_names=['input_ids'],
                          output_names=['logits'], dynamic_axes={'input_ids': {1: 'tokens'}, 'logits': {1: 'tokens'}},
                          opset_version=17, dynamo=False)
        quantize_dynamic(str(paths['fp32']), str(paths['int8']), weight_type=QuantType.QInt8)
        quantize_dynamic(str(paths['fp32']), str(paths['int8-chan']), weight_type=QuantType.QInt8, per_channel=True)
        for name, keep in [('int4', []), ('int4-head32', ['/lm_head/MatMul'])]:
            quantizer = MatMul4BitsQuantizer(onnx.load(str(paths['fp32'])), block_size=32, is_symmetric=True,
                                             accuracy_level=4, nodes_to_exclude=keep)
            quantizer.process()
            quantizer.model.save_model_to_file(str(paths[name]), use_external_data_format=False)

        options = ort.SessionOptions()
        options.intra_op_num_threads = 6
        print(f'onnxruntime {ort.__version__}, CPU execution provider, 6 threads')
        print(f'{"model":<12} {"file MB":>8} {"perplexity":>11} {"1-token ms":>11} {"tokens/s":>9}')
        for name, path in paths.items():
            session = ort.InferenceSession(str(path), options, providers=['CPUExecutionProvider'])
            ops = {node.op_type for node in onnx.load(str(path)).graph.node}
            ms = one_token_ms(session)
            print(f'{name:<12} {path.stat().st_size / 1e6:>8.1f} {perplexity(session, ids):>11.3f} '
                  f'{ms:>11.2f} {1000 / ms:>9.1f}   ' + ', '.join(sorted(ops & {'MatMul', 'MatMulInteger', 'DynamicQuantizeLinear', 'MatMulNBits', 'Gather'})))
            del session


if __name__ == '__main__':
    main()
