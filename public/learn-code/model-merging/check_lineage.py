"""Before merging two Hugging Face checkpoints, compare what can be compared from their files.

Run:  python check_lineage.py MODEL_A MODEL_B
Each argument is a local directory or a model id that is already in the Hugging Face cache;
nothing is downloaded. Matching files are necessary for a merge, not proof that both models
were fine-tuned from the same base: confirm that from the model cards and training records.
"""
import json
import os
import sys
from pathlib import Path

os.environ.setdefault("HF_HUB_OFFLINE", "1")
from huggingface_hub import try_to_load_from_cache
from safetensors import safe_open

FIELDS = ("model_type", "architectures", "vocab_size", "hidden_size", "n_embd", "num_hidden_layers",
          "n_layer", "num_attention_heads", "n_head", "num_key_value_heads", "max_position_embeddings",
          "n_positions", "rope_theta", "sliding_window", "tie_word_embeddings")


def local_file(model, name):
    path = Path(model) / name
    if path.is_file():
        return path
    cached = try_to_load_from_cache(model, name)
    return Path(cached) if isinstance(cached, str) else None


def describe(model):
    config = json.loads(local_file(model, "config.json").read_text())
    weights = local_file(model, "model.safetensors")
    shapes = {}
    if weights:
        with safe_open(weights, "pt") as f:
            shapes = {k: tuple(f.get_slice(k).get_shape()) for k in f.keys()}
    tokenizer = local_file(model, "tokenizer.json")
    vocab = json.loads(tokenizer.read_text(encoding="utf-8"))["model"] if tokenizer else None
    return config, shapes, vocab   # the token-to-id table and merge rules, not padding settings


def relative_distance(a, b):
    """|B - A| / |A| over every tensor, read one tensor at a time."""
    num = den = 0.0
    with safe_open(local_file(a, "model.safetensors"), "pt") as fa:
        with safe_open(local_file(b, "model.safetensors"), "pt") as fb:
            for k in fa.keys():
                ta, tb = fa.get_tensor(k).double(), fb.get_tensor(k).double()
                num += float(((tb - ta) ** 2).sum())
                den += float((ta ** 2).sum())
    return (num / den) ** 0.5


def compare(a, b):
    (ca, sa, va), (cb, sb, vb) = describe(a), describe(b)
    problems = []
    for field in FIELDS:
        if (field in ca or field in cb) and ca.get(field) != cb.get(field):
            problems.append(f"config {field}: {ca.get(field)!r} vs {cb.get(field)!r}")
    if sa.keys() != sb.keys():
        problems.append(f"parameter names: {len(sa.keys() ^ sb.keys())} names appear in only one model")
    else:
        bad = [k for k in sa if sa[k] != sb[k]]
        if bad:
            problems.append(f"shapes differ for {len(bad)} tensors, e.g. {bad[0]}")
    if va != vb:
        problems.append("tokenizer vocabularies differ")
    print(f"{a}  vs  {b}")
    print(f"  tensors: {len(sa)} vs {len(sb)}")
    for p in problems:
        print("  mismatch:", p)
    if problems:
        print("  do not merge these checkpoints")
    else:
        print(f"  files match; relative weight distance |B - A| / |A| = {relative_distance(a, b):.4f}")


if __name__ == "__main__":
    compare(sys.argv[1], sys.argv[2])
