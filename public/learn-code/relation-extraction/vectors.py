"""Frozen marker vectors: the last layer of bert-base-uncased at the first "@" and the first "#", joined. No training."""
import os
import time

os.environ.setdefault("OMP_NUM_THREADS", "4")
os.environ["HF_HUB_OFFLINE"] = os.environ["TRANSFORMERS_OFFLINE"] = "1"

import numpy as np
import torch
from transformers import AutoModel, AutoTokenizer

import questions as Q
import worlds as W
from check_test import load_test
from fine_tune import NAME, encode, save


def hidden_inputs():
    """Every wording with the names replaced by their types; company pairs also asked the other way round."""
    out = []
    for w in W.load_wordings() + load_test():
        for swapped in (False, True) if w["types"] == ("company", "company") else (False,):
            row = dict(types=w["types"], first="", second="", wording=w, extra={}, swapped=swapped)
            out.append((w["text"], swapped, W.marked(row, hide_names=True)))
    return out


if __name__ == "__main__":
    device = "cuda" if torch.cuda.is_available() else "cpu"
    if device == "cuda":
        torch.cuda.set_per_process_memory_fraction(0.6)
    torch.set_num_threads(4)
    tok, model = AutoTokenizer.from_pretrained(NAME), AutoModel.from_pretrained(NAME).to(device).eval()

    @torch.no_grad()
    def vectors(texts):
        out = []
        for i in range(0, len(texts), 128):
            batch, at = encode(tok, texts[i:i + 128], device)
            h = model(**batch).last_hidden_state
            n = torch.arange(len(h), device=device)
            out.append(torch.cat([h[n, at[:, 0]], h[n, at[:, 1]]], 1).float().cpu())
        return torch.cat(out).numpy()

    start = time.time()
    got = dict(hidden=vectors([x[2] for x in hidden_inputs()]), train=vectors([W.marked(r) for r in Q.world("train")]),
               dev=vectors([W.marked(r) for r in Q.world("dev")]), test=vectors([W.marked(r) for r in Q.test_questions()]))
    Q.RUNS.mkdir(parents=True, exist_ok=True)
    save(Q.RUNS / "vectors.npz", lambda p: np.savez(p, **got))
    print({k: v.shape for k, v in got.items()}, f"{device}, {time.time() - start:.0f} s")
