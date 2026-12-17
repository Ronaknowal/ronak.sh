"""Check tokens and tensor shapes before spending compute on training.

Prints one sentence as byte IDs, the shape of every tensor on the way from a batch
to the loss, the parameter count, the untrained loss against ln 257, and whether
the model can memorise one fixed batch.

Run: python shapes_check.py
"""
import math
import sys

import torch
import torch.nn.functional as F

from lm_common import EOS, VOCAB, ByteLM, Config, decode, encode, make_optimizer, read_split, sample_batch, stream


def main():
    sys.stdout.reconfigure(encoding="utf-8")       # curly quotes print on any console
    torch.set_num_threads(1)
    cfg = Config()
    sentence = "\u201cO\u00f9 est ma chatte?\u201d"           # from Alice, a training paragraph
    ids = encode(sentence) + [EOS]
    print(f"text {sentence!r}: {len(sentence)} characters -> {len(ids) - 1} byte IDs + EOS")
    print("IDs", ids)
    print("decoded back:", repr(decode(ids)))

    torch.manual_seed(cfg.seed)
    model = ByteLM(cfg)
    train_ids = stream(read_split("train"))
    inputs, targets = sample_batch(train_ids, cfg, torch.Generator().manual_seed(cfg.seed + 1))
    print(f"\ntraining stream: {len(train_ids)} IDs; batch inputs {tuple(inputs.shape)}, targets {tuple(targets.shape)}")
    print("targets are inputs moved one place left:", torch.equal(inputs[:, 1:], targets[:, :-1]))

    shapes = {}
    for name, module in [("token embedding", model.token), ("block 1", model.blocks[0]),
                         ("block 2", model.blocks[1]), ("final norm", model.norm), ("head", model.head)]:
        module.register_forward_hook(lambda m, i, o, name=name: shapes.update({name: tuple(o.shape)}))
    model.eval()
    with torch.no_grad():
        logits = model(inputs)
    for name, shape in shapes.items():
        print(f"  {name:16} -> {shape}")
    print(f"  position table   -> {tuple(model.position.weight.shape)} (added to every row)")

    counts = {"embeddings (shared with head)": model.token.weight.numel(), "positions": model.position.weight.numel(),
              "blocks": sum(p.numel() for p in model.blocks.parameters()),
              "final norm": sum(p.numel() for p in model.norm.parameters())}
    total = sum(p.numel() for p in model.parameters())
    print("\nparameters:", ", ".join(f"{k} {v:,}" for k, v in counts.items()), f"= {total:,}")

    loss = F.cross_entropy(logits.reshape(-1, VOCAB), targets.reshape(-1)).item()
    print(f"\nuntrained loss {loss:.4f} nats per target; ln {VOCAB} = {math.log(VOCAB):.4f} (uniform guess)")

    model.train()
    optimizer = make_optimizer(model, cfg)
    for update in range(1, 201):
        for group in optimizer.param_groups:
            group["lr"] = 1e-3
        loss = F.cross_entropy(model(inputs).reshape(-1, VOCAB), targets.reshape(-1))
        optimizer.zero_grad(set_to_none=True)
        loss.backward()
        optimizer.step()
        if update in (1, 50, 100, 200):
            print(f"one fixed batch, update {update:3d}: loss {loss.item():.4f}")


if __name__ == "__main__":
    main()
