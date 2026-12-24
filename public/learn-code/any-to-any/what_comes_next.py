"""Who decides the next kind, how strays grow with length, and what an allowed list changes.

python -B what_comes_next.py     (seconds; needs NumPy and PyTorch; the last part also Transformers)
"""
import numpy as np
import torch


def shares(scores):
    e = np.exp(np.array(scores) - max(scores))
    return e / e.sum()


names = ["stop", "open a board", "open a horn call"]
print("After the last word, scores 2, 1, 0:")
for name, share in zip(names, shares([2, 1, 0])):
    print(f"  {name:<17}{100 * share:5.1f}%")

print("\nOne code in 1,000 is of the wrong kind. Blocks without any such code:")
for length in (48, 256, 1024):
    print(f"  {length:>5} codes {100 * 0.999 ** length:5.1f}%")


def allowed_now(ids, open_board, end, colours, length):
    """Codes that may come next while a board is being written."""
    since = len(ids) - 1 - max(i for i, code in enumerate(ids) if code == open_board)
    return [end] if since == length else colours


# A list of nine codes: 0-3 words, 4-6 colours, 7 opens a board, 8 ends a block. A board here has 3 codes.
colours, OPEN, END = [4, 5, 6], 7, 8
scores = torch.tensor([[2.6, 0.1, 0.0, 0.3, 1.2, 2.0, 0.4, -1.0, 1.5]])
print("\nBoard of three codes, one written. Next code:")
for text, ids in (("one colour written", [0, OPEN, 5]), ("three colours written", [0, OPEN, 5, 5, 4])):
    mask = torch.full_like(scores, float("-inf"))
    mask[0, allowed_now(ids, OPEN, END, colours, 3)] = 0
    print(f"  {text}: without the list code {scores.argmax().item()}, with it code {(scores + mask).argmax().item()}")

try:
    from transformers import PrefixConstrainedLogitsProcessor
    library = PrefixConstrainedLogitsProcessor(lambda row, ids: allowed_now(ids.tolist(), OPEN, END, colours, 3), num_beams=1)
    print("  the same with Transformers:", [library(torch.tensor([ids]), scores).argmax().item() for ids in ([0, OPEN, 5], [0, OPEN, 5, 5, 4])])
except ImportError:
    print("  (Transformers is not installed)")
