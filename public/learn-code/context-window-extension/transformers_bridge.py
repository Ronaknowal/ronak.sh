"""Compare rope_extension.py with the frequency functions in Hugging Face transformers.

Run:  python transformers_bridge.py      (from the folder that holds rope_extension.py)
Needs: NumPy, PyTorch and transformers 5.5.4. It builds small configurations in
memory, so nothing is downloaded and no weights are loaded.

transformers keeps these functions in transformers.modeling_rope_utils. Each one
returns (inverse frequencies, attention factor). The attention factor multiplies
cos and sin, so it scales both the rotated query and the rotated key.
"""
import math

import numpy as np
import torch
import transformers
from transformers import LlamaConfig
from transformers.modeling_rope_utils import ROPE_INIT_FUNCTIONS
from transformers.models.llama.modeling_llama import LlamaRotaryEmbedding

import rope_extension as scratch

WIDTH, BASE, TRAIN_LENGTH, FACTOR = scratch.WIDTH, scratch.BASE, scratch.TRAIN_LENGTH, scratch.FACTOR


def config_for(parameters, max_positions):
    """A two-head Llama configuration whose head width equals the rotary width."""
    parameters = {'rope_theta': BASE, **parameters}
    return LlamaConfig(hidden_size=2 * WIDTH, num_attention_heads=2, num_key_value_heads=2,
                       max_position_embeddings=max_positions, rope_parameters=parameters)


def library(kind, parameters, max_positions, seq_len=None):
    config = config_for({'rope_type': kind, **parameters}, max_positions)
    inv_freq, attention_factor = ROPE_INIT_FUNCTIONS[kind](config, torch.device('cpu'), seq_len=seq_len)
    return inv_freq.double().numpy(), float(attention_factor), config


def report(name, ours, theirs, attention_factor):
    error = float(np.max(np.abs(ours - theirs) / ours))
    np.testing.assert_allclose(theirs, ours, rtol=2e-6)
    print(f'{name:<24} largest relative difference {error:.1e}   attention factor {attention_factor:.6f}')


def main():
    if transformers.__version__ != '5.5.4':
        raise SystemExit(f'This comparison was written for transformers 5.5.4, found {transformers.__version__}.')
    torch.set_num_threads(1)
    target = int(TRAIN_LENGTH * FACTOR)
    theta = scratch.rope_frequencies(WIDTH, BASE)
    print('transformers', transformers.__version__, '| torch', torch.__version__.split('+')[0])
    print(f'rotary width {WIDTH}, base {BASE:g}, trained length {TRAIN_LENGTH}, factor {FACTOR:g}')
    print()

    theirs, factor, _ = library('linear', {'factor': FACTOR}, target)
    report('linear  (PI)', scratch.position_interpolation(theta, FACTOR), theirs, factor)

    for length in (TRAIN_LENGTH, 2 * TRAIN_LENGTH, target):
        theirs, factor, _ = library('dynamic', {'factor': 1.0}, TRAIN_LENGTH, seq_len=length)
        ours = scratch.dynamic_base_change(WIDTH, BASE, TRAIN_LENGTH, length)
        report(f'dynamic at {length:>5}', ours, theirs, factor)

    yarn_parameters = {'factor': FACTOR, 'original_max_position_embeddings': TRAIN_LENGTH}
    theirs, factor, _ = library('yarn', yarn_parameters, target)
    ours, _ = scratch.yarn_library(WIDTH, BASE, TRAIN_LENGTH, FACTOR)
    report('yarn', ours, theirs, factor)
    assert math.isclose(factor, scratch.yarn_scale(FACTOR), rel_tol=1e-12)
    paper = scratch.yarn_paper(theta, TRAIN_LENGTH, FACTOR)
    gap = np.abs(paper - theirs) / theta
    print(f'  paper ramp in turns vs library ramp in pair index: largest gap {gap.max():.4f} '
          f'of the trained frequency, at pair {int(gap.argmax())}')

    theirs, factor, _ = library('yarn', {**yarn_parameters, 'attention_factor': 1.0}, target)
    print(f'  yarn with "attention_factor": 1.0 -> attention factor {factor:.6f} (temperature switched off)')

    llama_parameters = {'factor': FACTOR, 'low_freq_factor': 1.0, 'high_freq_factor': 4.0,
                        'original_max_position_embeddings': TRAIN_LENGTH}
    theirs, factor, _ = library('llama3', llama_parameters, target)
    report('llama3', scratch.llama3_rule(theta, TRAIN_LENGTH, FACTOR), theirs, factor)

    pairs = WIDTH // 2
    short, long = [1.0] * pairs, np.linspace(1.0, FACTOR, pairs).tolist()
    longrope_parameters = {'short_factor': short, 'long_factor': long,
                           'original_max_position_embeddings': TRAIN_LENGTH}
    for seq_len in (TRAIN_LENGTH, TRAIN_LENGTH + 1):
        theirs, factor, _ = library('longrope', longrope_parameters, target, seq_len=seq_len)
        chosen = np.array(long if seq_len > TRAIN_LENGTH else short)
        report(f'longrope at {seq_len}', theta / chosen, theirs, factor)
    print(f'  longrope default attention factor sqrt(1 + ln s / ln L) = '
          f'{math.sqrt(1 + math.log(FACTOR) / math.log(TRAIN_LENGTH)):.6f}')

    # The attention factor reaches the model through the rotary module: cos and sin are multiplied by it.
    _, _, config = library('yarn', yarn_parameters, target)
    rotary = LlamaRotaryEmbedding(config)
    hidden = torch.zeros(1, 3, 2 * WIDTH)
    cos, sin = rotary(hidden, torch.tensor([[0, 1, 2]]))
    print()
    print(f'rotary module, yarn: cos at position 0 = {float(cos[0, 0, 0]):.6f}; '
          f'cos^2 + sin^2 at position 2 = {float(cos[0, 2, 0] ** 2 + sin[0, 2, 0] ** 2):.6f}')
    print('so a query-key dot product is multiplied by the square of the attention factor')


if __name__ == '__main__':
    main()
