"""Train the byte-level language model, checkpoint it, and resume it.

  python train.py --out run                              # the full 1,500-update run
  python train.py --resume run/step-1000.pt --stop-at 1100 --out resumed
  python train.py --resume run/step-1000.pt --stop-at 1100 --drop optimizer --out broken

--drop restores the weights but deliberately leaves out one or more of
optimizer, step and rng, to show what each piece of saved state does.
Every run uses one CPU thread, so a run repeats exactly on the same machine.
"""
import argparse
import json
import time
from pathlib import Path

import torch
import torch.nn.functional as F

from lm_common import (HERE, VOCAB, ByteLM, Config, bits_per_byte, load_checkpoint, lr_at,
                       make_optimizer, read_split, sample_batch, save_checkpoint, sha256_file,
                       stream, target_nll, text_bytes)


def tune_bpb(model, cfg, tune_ids, tune_bytes):
    return bits_per_byte(target_nll(model, tune_ids, cfg.context, cfg.context // 2).sum().item(), tune_bytes)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", required=True)
    parser.add_argument("--resume")
    parser.add_argument("--stop-at", type=int)
    parser.add_argument("--drop", default="", help="comma list from: optimizer, step, rng")
    parser.add_argument("--save-at", default="1000,1100")
    args = parser.parse_args()
    torch.set_num_threads(1)
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=False)          # never overwrite an earlier run

    cfg = Config()
    torch.manual_seed(cfg.seed)                         # weight initialisation and dropout stream
    model = ByteLM(cfg)
    optimizer = make_optimizer(model, cfg)
    data_rng = torch.Generator().manual_seed(cfg.seed + 1)   # batch positions only
    step, history = 0, {"train_loss": [], "lr": [], "tune_bpb": {}}
    manifest_sha = sha256_file(HERE / "corpus" / "manifest.json")
    code_sha = {name: sha256_file(HERE / name) for name in ("lm_common.py", "train.py")}

    drop = {d for d in args.drop.split(",") if d}
    if args.resume:
        ckpt = load_checkpoint(args.resume)
        assert ckpt["manifest_sha256"] == manifest_sha, "the corpus changed since this checkpoint"
        model.load_state_dict(ckpt["model"])
        if "optimizer" not in drop:
            optimizer.load_state_dict(ckpt["optimizer"])
        if "step" not in drop:
            step = ckpt["step"]
            history = ckpt["history"]
        if "rng" not in drop:
            data_rng.set_state(ckpt["data_rng"])
            torch.set_rng_state(ckpt["torch_rng"])
        updates = (args.stop_at or cfg.steps) - ckpt["step"]
    else:
        updates = (args.stop_at or cfg.steps)
    save_at = {int(s) for s in args.save_at.split(",") if s}

    train_ids = stream(read_split("train"))
    tune_records = read_split("tune")
    tune_ids, tune_bytes = stream(tune_records), text_bytes(tune_records)
    best = (float("inf"), None)
    started = time.time()
    for _ in range(updates):
        lr = lr_at(step, cfg)
        for group in optimizer.param_groups:
            group["lr"] = lr
        model.train()
        inputs, targets = sample_batch(train_ids, cfg, data_rng)        # (B, T) and (B, T)
        logits = model(inputs)                                          # (B, T, 257)
        loss = F.cross_entropy(logits.reshape(-1, VOCAB), targets.reshape(-1))
        optimizer.zero_grad(set_to_none=True)
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        optimizer.step()
        step += 1                                                       # a completed update
        history["train_loss"].append(round(loss.item(), 6))
        history["lr"].append(lr)
        if step % cfg.eval_every == 0 or step == cfg.steps:
            score = tune_bpb(model, cfg, tune_ids, tune_bytes)          # eval mode: no random draws
            history["tune_bpb"][str(step)] = round(score, 6)
            print(f"update {step:5d}  train loss {loss.item():.4f} nats  lr {lr:.2e}  tune {score:.4f} bits per byte", flush=True)
            if score < best[0]:
                best = (score, step)
                save_checkpoint(out / "best.pt", model, optimizer, step, data_rng, cfg,
                                {"history": history, "manifest_sha256": manifest_sha, "code_sha256": code_sha})
        if step in save_at:
            save_checkpoint(out / f"step-{step}.pt", model, optimizer, step, data_rng, cfg,
                            {"history": history, "manifest_sha256": manifest_sha, "code_sha256": code_sha})
    save_checkpoint(out / "last.pt", model, optimizer, step, data_rng, cfg,
                    {"history": history, "manifest_sha256": manifest_sha, "code_sha256": code_sha})
    final = tune_bpb(model, cfg, tune_ids, tune_bytes)
    summary = {"stopped_at": step, "updates_this_run": updates, "dropped": sorted(drop),
               "final_tune_bpb": final, "best": {"tune_bpb": best[0], "step": best[1]},
               "tokens_seen_this_run": updates * cfg.batch * cfg.context,
               "wall_seconds": round(time.time() - started, 1),
               "manifest_sha256": manifest_sha, "code_sha256": code_sha, "config": vars(cfg),
               "train_loss": history["train_loss"], "lr": history["lr"], "tune_bpb": history["tune_bpb"]}
    (out / "summary.json").write_text(json.dumps(summary, indent=1) + "\n", encoding="utf-8")
    print(f"stopped at update {step}; final tune {final:.4f} bits per byte; "
          f"best {best[0]:.4f} at update {best[1]}; {summary['wall_seconds']} s (varies)")


if __name__ == "__main__":
    main()
