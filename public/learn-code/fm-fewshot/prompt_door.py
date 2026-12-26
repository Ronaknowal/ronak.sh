"""The prompt door: a real ready-made model that reads examples in its input.

GPT-2 small is read from the machine's own store; nothing is downloaded.

The examples are read once and their states kept, so each judge note costs only
its own few words. **Every note must be asked on its own.** The states a model
keeps are changed in place when it reads on, so a cache handed straight to the
next note leaves the previous note in front of it: 277 words before the first
note and 310 after three. `score` therefore copies the kept states for each
batch and never reuses them, and `test_notes_kept_apart` checks it.
"""
import os
import numpy as np
import torch

os.environ.setdefault("HF_HUB_OFFLINE", "1")
os.environ.setdefault("TRANSFORMERS_OFFLINE", "1")
torch.set_num_threads(1)

# Our world's words as a reader of English would write them.
WORD = {"hedgetrimmer": "hedge trimmer", "circsaw": "circular saw",
        "prunesaw": "pruning saw", "frayedlead": "frayed lead",
        "deadswitch": "dead switch", "heatgun": "heat gun",
        "crowbar": "crow bar"}


def english(word):
    return WORD.get(word, word)


def note_text(tool, fault):
    return f"Tool: {english(tool)}. Fault: {english(fault)}. Sort:"


INSTRUCTION = ("Each tool returned to the tool library is sorted into repair "
               "or ready.\n")


def load():
    from transformers import GPT2LMHeadModel, GPT2TokenizerFast
    tok = GPT2TokenizerFast.from_pretrained("gpt2")
    model = GPT2LMHeadModel.from_pretrained("gpt2")
    model.eval()
    return tok, model


def _head_text(shown, instruction=True):
    head = INSTRUCTION if instruction else ""
    for t, f, y in shown:
        head += note_text(t, f) + (" repair" if y else " ready") + "\n"
    return head


@torch.no_grad()
def score(tok, model, shown, queries, instruction=True, batch=20):
    """Log-odds of " repair" against " ready" for every query, asked apart.

    The prompt is read once; every batch of notes gets its own copy of the
    kept states, so no note is ever read after another.
    """
    import copy
    rep = tok(" repair")["input_ids"][0]
    red = tok(" ready")["input_ids"][0]
    head = _head_text(shown, instruction)
    if head:
        ids = tok(head, return_tensors="pt")["input_ids"]
        kept = model(ids, use_cache=True).past_key_values
        n_head = ids.shape[1]
    else:
        kept, n_head = None, 0

    out = []
    for start in range(0, len(queries), batch):
        chunk = queries[start:start + batch]
        rows = [tok(note_text(t, f))["input_ids"] for t, f in chunk]
        lens = [len(r) for r in rows]
        width = max(lens)
        pad = tok.eos_token_id
        q = torch.tensor([r + [pad] * (width - len(r)) for r in rows],
                         dtype=torch.long)
        B = q.shape[0]
        kwargs = {}
        if kept is not None:
            # a copy for this batch, never the states themselves
            cache = copy.deepcopy(kept)
            cache.batch_repeat_interleave(B)
            kwargs["past_key_values"] = cache
            kwargs["position_ids"] = torch.arange(
                n_head, n_head + width).unsqueeze(0).expand(B, -1)
        logits = model(q, use_cache=False, **kwargs).logits
        for i, L in enumerate(lens):
            lg = logits[i, L - 1]
            out.append(float(lg[rep] - lg[red]))
    return np.array(out)


def test_notes_kept_apart(tok, model, shown, queries):
    """One note scored alone must equal the same note scored last."""
    alone = score(tok, model, shown, queries[:1])
    last = score(tok, model, shown, queries)
    big = score(tok, model, shown, queries, batch=len(queries))
    return (float(abs(alone[0] - last[0])),
            float(np.max(np.abs(last - big))))
