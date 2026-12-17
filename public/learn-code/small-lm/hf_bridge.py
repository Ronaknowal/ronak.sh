"""The same experiment through Hugging Face Transformers, and why per-token perplexity misleads.

Part 1 builds a GPT-2-architecture model from a configuration (random weights, nothing
downloaded) at the size of our decoder, trains it on the same byte batches, saves it
with save_pretrained plus the optimizer, scheduler and random states, reloads
everything and checks that the resumed run matches the uninterrupted one exactly.

Part 2 scores the test paragraphs with the pretrained 124M-parameter GPT-2, which must
already be in the local Hugging Face cache, and reports its loss per token and per byte.

Run: HF_HUB_OFFLINE=1 python hf_bridge.py --out hf-run
"""
import argparse
import math
import sys
from pathlib import Path

import torch
from transformers import AutoTokenizer, GPT2Config, GPT2LMHeadModel, get_cosine_schedule_with_warmup

from lm_common import EOS, VOCAB, Config, bits_per_byte, read_split, sample_batch, stream, target_nll, text_bytes

UPDATES, SAVE_AT = 300, 200


class Logits(torch.nn.Module):
    """Adapter so target_nll can call a Hugging Face model like our ByteLM."""
    def __init__(self, model):
        super().__init__()
        self.model = model

    def forward(self, ids):
        return self.model(input_ids=ids).logits


def fresh(cfg):
    torch.manual_seed(cfg.seed)
    config = GPT2Config(vocab_size=VOCAB, n_positions=cfg.context, n_embd=cfg.width, n_layer=cfg.layers,
                        n_head=cfg.heads, resid_pdrop=cfg.dropout, embd_pdrop=cfg.dropout, attn_pdrop=cfg.dropout,
                        bos_token_id=EOS, eos_token_id=EOS)
    model = GPT2LMHeadModel(config)
    optimizer = torch.optim.AdamW(model.parameters(), lr=cfg.peak_lr, betas=(0.9, 0.95), weight_decay=cfg.weight_decay)
    scheduler = get_cosine_schedule_with_warmup(optimizer, cfg.warmup, UPDATES)
    return model, optimizer, scheduler, torch.Generator().manual_seed(cfg.seed + 1)


def train(model, optimizer, scheduler, data_rng, cfg, train_ids, updates):
    model.train()
    for _ in range(updates):
        inputs, _ = sample_batch(train_ids, cfg, data_rng)
        loss = model(input_ids=inputs, labels=inputs).loss     # the model shifts labels internally
        optimizer.zero_grad(set_to_none=True)
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        optimizer.step()
        scheduler.step()
    return loss.item()


def part1(out, cfg):
    train_ids = stream(read_split("train"))
    model, optimizer, scheduler, data_rng = fresh(cfg)
    print(f"GPT2LMHeadModel from GPT2Config: {sum(p.numel() for p in model.parameters()):,} parameters, random weights")
    train(model, optimizer, scheduler, data_rng, cfg, train_ids, SAVE_AT)
    model.save_pretrained(out / "checkpoint")                   # config.json + model.safetensors
    torch.save({"optimizer": optimizer.state_dict(), "scheduler": scheduler.state_dict(),
                "data_rng": data_rng.get_state(), "torch_rng": torch.get_rng_state()}, out / "checkpoint" / "training_state.pt")
    print("saved:", ", ".join(sorted(p.name for p in (out / "checkpoint").iterdir())))
    last = train(model, optimizer, scheduler, data_rng, cfg, train_ids, UPDATES - SAVE_AT)
    reference = {k: v.clone() for k, v in model.state_dict().items()}
    print(f"uninterrupted: update {UPDATES}, last batch loss {last:.6f} nats")

    resumed = GPT2LMHeadModel.from_pretrained(out / "checkpoint")   # a new object built from the files
    data_rng = torch.Generator()
    optimizer = torch.optim.AdamW(resumed.parameters(), lr=cfg.peak_lr, betas=(0.9, 0.95), weight_decay=cfg.weight_decay)
    scheduler = get_cosine_schedule_with_warmup(optimizer, cfg.warmup, UPDATES)
    state = torch.load(out / "checkpoint" / "training_state.pt", weights_only=True)
    optimizer.load_state_dict(state["optimizer"])
    scheduler.load_state_dict(state["scheduler"])
    data_rng.set_state(state["data_rng"])
    torch.set_rng_state(state["torch_rng"])
    last = train(resumed, optimizer, scheduler, data_rng, cfg, train_ids, UPDATES - SAVE_AT)
    same = all(torch.equal(reference[k], v) for k, v in resumed.state_dict().items())
    print(f"resumed from update {SAVE_AT}: last batch loss {last:.6f} nats; weights identical to uninterrupted: {same}")
    tune = read_split("tune")
    score = target_nll(Logits(resumed), stream(tune), cfg.context, cfg.context // 2).sum().item()
    print(f"tune after {UPDATES} updates: {bits_per_byte(score, text_bytes(tune)):.4f} bits per byte")


@torch.no_grad()
def part2():
    tokenizer = AutoTokenizer.from_pretrained("gpt2")
    model = GPT2LMHeadModel.from_pretrained("gpt2").eval()
    test = read_split("test")
    nats, tokens = 0.0, 0
    for record in test:                                          # EOS as context, then the paragraph and EOS
        ids = torch.tensor([[tokenizer.eos_token_id] + tokenizer.encode(record["text"]) + [tokenizer.eos_token_id]])
        loss = model(input_ids=ids, labels=ids).loss.item()      # mean over len - 1 targets
        nats += loss * (ids.shape[1] - 1)
        tokens += ids.shape[1] - 1
    n_bytes = text_bytes(test)
    print(f"\npretrained GPT-2 on the test paragraphs: {tokens} targets (GPT-2 tokens incl. EOS) for {n_bytes} bytes")
    print(f"  {nats / tokens:.4f} nats per token, per-token perplexity {math.exp(nats / tokens):.2f}")
    print(f"  {bits_per_byte(nats, n_bytes):.4f} bits per byte")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", required=True)
    out = Path(parser.parse_args().out)
    out.mkdir(parents=True, exist_ok=False)
    torch.set_num_threads(1)
    part1(out, Config())
    part2()


if __name__ == "__main__":
    main()
