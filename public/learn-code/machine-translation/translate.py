"""Train a small Transformer translator, then search for outputs with beams.

  python translate.py                                       explains what it needs
  python translate.py --blender FOLDER                      prepare, train, decode
  python translate.py --blender FOLDER --minutes 9          stop after 9 minutes; run again to continue
  python translate.py --blender FOLDER --say "Abrir la foto"    candidates for one message, once trained
"""
import argparse, functools, json, math, os, random, time
from pathlib import Path
import torch
import torch.nn as nn
import torch.nn.functional as F
from metrics import bleu, bleu_counts, chrf, chrf_counts, corpus_scores, paired_bootstrap
from prepare_data import HERE, NO_BLENDER, add_blender_option, blender_or_none, load_blender, split_blender

PAD, START, END, UNKNOWN = 0, 1, 2, 3
LONGEST = 40                                                # pieces the decoder may write
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"


class Translator(nn.Module):
    """Three encoder and three decoder blocks, one vocabulary for every language."""

    def __init__(self, vocabulary, width=256, heads=8, blocks=3, hidden=768, dropout=0.2):
        super().__init__()
        self.width = width
        self.pieces = nn.Embedding(vocabulary, width, padding_idx=PAD)
        self.places = nn.Embedding(256, width)
        for table in (self.pieces, self.places):
            nn.init.normal_(table.weight, 0, width**-0.5)
        shape = dict(d_model=width, nhead=heads, dim_feedforward=hidden, dropout=dropout,
                     batch_first=True, norm_first=True)
        self.encoder = nn.TransformerEncoder(nn.TransformerEncoderLayer(**shape), blocks,
                                             nn.LayerNorm(width), enable_nested_tensor=False)
        self.decoder = nn.TransformerDecoder(nn.TransformerDecoderLayer(**shape), blocks, nn.LayerNorm(width))
        self.drop = nn.Dropout(dropout)

    def embed(self, ids):
        return self.drop((self.pieces(ids) + self.places(torch.arange(ids.size(1), device=ids.device))) * math.sqrt(self.width))

    def encode(self, source):
        return self.encoder(self.embed(source), src_key_padding_mask=source == PAD)

    def decode(self, memory, source, prefix):
        """Scores for the next piece after every prefix position."""
        n = prefix.size(1)
        future = torch.triu(torch.ones(n, n, dtype=torch.bool, device=prefix.device), 1)
        states = self.decoder(self.embed(prefix), memory, tgt_mask=future,
                              memory_key_padding_mask=source == PAD)
        return states @ self.pieces.weight.T                # output layer shares the input table


def pad(rows):
    longest = max(map(len, rows))
    return torch.tensor([r + [PAD] * (longest - len(r)) for r in rows], device=DEVICE)


def make_batches(pairs, rng, budget=1400):
    """Similar lengths together; at most `budget` positions on either side of a batch."""
    pairs = pairs[:]
    rng.shuffle(pairs)
    batches = []
    for start in range(0, len(pairs), 3000):
        batch, longest = [], 0
        for pair in sorted(pairs[start:start + 3000], key=lambda p: len(p[0]) + len(p[1])):
            size = max(len(pair[0]), len(pair[1]))
            if batch and max(longest, size) * (len(batch) + 1) > budget:
                batches.append(batch)
                batch, longest = [], 0
            batch.append(pair)
            longest = max(longest, size)
        batches.append(batch)
    rng.shuffle(batches)
    return batches


@torch.no_grad()
def greedy(model, sources):
    model.eval()
    outputs = [None] * len(sources)
    order = sorted(range(len(sources)), key=lambda i: len(sources[i]))
    for start in range(0, len(order), 100):
        ids = order[start:start + 100]
        source = pad([sources[i] for i in ids])
        memory = model.encode(source)
        prefix = torch.full((len(ids), 1), START, device=DEVICE)
        done = torch.zeros(len(ids), dtype=torch.bool, device=DEVICE)
        for _ in range(LONGEST):
            following = model.decode(memory, source, prefix)[:, -1].argmax(-1)
            following[done] = PAD
            prefix = torch.cat([prefix, following[:, None]], 1)
            done |= following == END
            if done.all():
                break
        for i, row in zip(ids, prefix[:, 1:].tolist()):
            row = row[:row.index(END)] if END in row else row
            outputs[i] = [p for p in row if p > UNKNOWN]
    return outputs


@torch.no_grad()
def beam(model, source, width):
    """Finished candidates as (log probability, pieces with END). Stops once `width` have finished."""
    model.eval()
    source = torch.tensor([source], device=DEVICE)
    memory = model.encode(source)
    live, finished = [(0.0, [START])], []
    for _ in range(LONGEST):
        prefix = torch.tensor([pieces for _, pieces in live], device=DEVICE)
        k = len(live)
        step = model.decode(memory.expand(k, -1, -1), source.expand(k, -1), prefix)[:, -1].log_softmax(-1)
        step[:, [PAD, START]] = -1e9
        total = (step + torch.tensor([s for s, _ in live], device=DEVICE)[:, None]).flatten()
        values, places = total.topk(2 * width)
        longer = []
        for rank, (value, place) in enumerate(zip(values.tolist(), places.tolist())):
            candidate = (value, live[place // step.size(1)][1] + [place % step.size(1)])
            if candidate[1][-1] == END:
                if rank < width:
                    finished.append((candidate[0], candidate[1][1:]))
            elif len(longer) < width:
                longer.append(candidate)
        live = longer
        if len(finished) >= width or not live:
            break
    return finished or [(s, pieces[1:]) for s, pieces in live]


def choose(candidates, exponent):
    """Largest log P / length^exponent; length counts the END piece."""
    return max(candidates, key=lambda c: c[0] / len(c[1]) ** exponent)


def prepare_device():
    torch.set_num_threads(2)
    if DEVICE == "cuda":
        torch.cuda.set_per_process_memory_fraction(0.6)     # leave room for other programmes
    print("device:", DEVICE, flush=True)


def train(tokenizer, pairs, dev_pairs, steps, seed, save, minutes=None, checks=6, rate=1.5e-3, warmup=400, **shape):
    """Keep the weights with the best development chrF. `save` lets a later call continue.

    `pairs` is a list, or a function that returns the list for one pass; `shape` goes to Translator."""
    pieces = functools.lru_cache(None)(tokenizer.encode)
    source_ids = lambda text: pieces(text) + [END]
    dev_sources, dev_references = [source_ids(s) for s, _ in dev_pairs], [t for _, t in dev_pairs]
    torch.manual_seed(seed)
    model = Translator(tokenizer.get_piece_size(), **shape).to(DEVICE)
    optimizer = torch.optim.AdamW(model.parameters(), rate, betas=(0.9, 0.98), weight_decay=0.01)
    step, epoch, position, best, began = 0, 0, 0, (-1.0, None, 0), time.time()
    if save.exists():
        state = torch.load(save, weights_only=False, map_location="cpu")
        model.load_state_dict(state["model"]); optimizer.load_state_dict(state["optimizer"])
        step, epoch, position, best = state["step"], state["epoch"], state["position"], state["best"]
        torch.set_rng_state(state["random"])
        if DEVICE == "cuda":
            torch.cuda.set_rng_state(state["random_cuda"])
        print(f"continuing from step {step}", flush=True)
    while step < steps:
        data = [(source_ids(s), [START] + pieces(t) + [END]) for s, t in (pairs(epoch) if callable(pairs) else pairs)]
        batches = make_batches(data, random.Random(1000 * seed + epoch))
        while position < len(batches) and step < steps:
            model.train()
            source, target = (pad([p[side] for p in batches[position]]) for side in (0, 1))
            step, position = step + 1, position + 1
            for group in optimizer.param_groups:            # rise for `warmup` steps, then fall
                group["lr"] = rate * (step / warmup if step < warmup else max(0.05, 1 - step / steps))
            scores = model.decode(model.encode(source), source, target[:, :-1])
            loss = F.cross_entropy(scores.flatten(0, 1), target[:, 1:].flatten(),
                                   ignore_index=PAD, label_smoothing=0.1)
            optimizer.zero_grad(); loss.backward()
            nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
            if step % (steps // checks) == 0:
                outputs = [tokenizer.decode(o) for o in greedy(model, dev_sources)]
                dev_bleu, dev_chrf = corpus_scores(outputs, dev_references)
                print(f"step {step:>5}  loss {loss.item():.2f}  development BLEU {dev_bleu:.1f}  chrF {dev_chrf:.1f}"
                      f"  {time.time() - began:.0f} s", flush=True)
                if dev_chrf > best[0]:
                    best = (dev_chrf, {k: v.clone() for k, v in model.state_dict().items()}, step)
            if minutes and time.time() - began > 60 * minutes and step < steps:
                part = save.with_suffix(".part")            # a run stopped while writing leaves the old file whole
                torch.save(dict(model=model.state_dict(), optimizer=optimizer.state_dict(), step=step, epoch=epoch,
                                position=position, best=best, random=torch.get_rng_state(),
                                random_cuda=torch.cuda.get_rng_state() if DEVICE == "cuda" else None), part)
                os.replace(part, save)
                print(f"paused at step {step} of {steps}; run the same command again", flush=True)
                return None
        if position >= len(batches):
            epoch, position = epoch + 1, 0
    model.load_state_dict(best[1])
    print(f"kept step {best[2]}", flush=True)
    return model


def short_messages(folder, longest=10):
    """The split of prepare_data.py, cut to messages of at most `longest` English words."""
    cache = HERE / "blender-split.json"
    data = json.loads(cache.read_text(encoding="utf8")) if cache.exists() else split_blender(load_blender(folder))
    cache.write_text(json.dumps(data, ensure_ascii=False), encoding="utf8")
    few = data["train"][:2000]                              # the only messages with Catalan pairs
    keep = lambda rows: [r for r in rows if len(r["en"].split()) <= longest]
    return {**{k: keep(v) for k, v in data.items()}, "few": keep(few)}


def shared_vocabulary(data, size=4000, name="vocabulary"):
    import sentencepiece as spm
    path = HERE / f"{name}.model"
    if not path.exists():
        lines = [r[l] for l in ("en", "es", "sk") for r in data["train"]] + [r["ca"] for r in data["few"]] * 3
        spm.SentencePieceTrainer.train(sentence_iterator=iter(lines), model_prefix=str(path.with_suffix("")),
                                       vocab_size=size, model_type="bpe", pad_id=PAD, bos_id=START,
                                       eos_id=END, unk_id=UNKNOWN, character_coverage=1.0, minloglevel=2)
    return spm.SentencePieceProcessor(model_file=str(path))


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    add_blender_option(parser)
    parser.add_argument("--steps", type=int, default=3000)
    parser.add_argument("--minutes", type=float)
    parser.add_argument("--say", metavar="TEXT")
    args = parser.parse_args()
    folder = blender_or_none(args.blender)
    if not folder:
        print(NO_BLENDER + "\nThis programme needs about 17,000 pairs. The 57 written pairs cannot train a translator,"
              "\nso it stops here. The scores measured with Blender 4.5 are in results-translate.txt.")
        return
    prepare_device()
    data = short_messages(folder)
    tokenizer = shared_vocabulary(data)
    pairs = {k: [(r["es"], r["en"]) for r in data[k]] for k in ("train", "dev", "test")}
    print({k: len(v) for k, v in pairs.items()}, "Spanish to English")
    finished = HERE / "spanish-english.pt"
    if finished.exists():
        model = Translator(tokenizer.get_piece_size()).to(DEVICE)
        model.load_state_dict(torch.load(finished, map_location=DEVICE))
    else:
        model = train(tokenizer, pairs["train"], pairs["dev"], args.steps, 0, HERE / "spanish-english-paused.pt", args.minutes)
        if model is None:
            return
        torch.save(model.state_dict(), finished)
        if args.minutes:
            print("trained; run the same command again to translate")
            return
    ids = lambda text: tokenizer.encode(text) + [END]
    text = lambda pieces: tokenizer.decode([p for p in pieces if p > UNKNOWN])
    if args.say:
        for score, pieces in sorted(beam(model, ids(args.say), 8), reverse=True):
            print(f"log P {score:7.2f}  length {len(pieces):>2}  {text(pieces) or '(empty)'}")
        return
    outputs = first = [tokenizer.decode(o) for o in greedy(model, [ids(s) for s, _ in pairs["test"]])]
    print("test, greedy: BLEU %.1f  chrF %.1f" % corpus_scores(outputs, [t for _, t in pairs["test"]]))

    exponents = [0, 0.3, 0.6, 1.0, 1.5, 2.0]
    references = {k: [t for _, t in pairs[k]] for k in ("dev", "test")}
    best = (-1, None, None)
    print("\ndevelopment set\nwidth  exponent   BLEU   chrF  length ratio  empty outputs")
    pools = {}
    for width in (1, 4, 32):
        pools[width] = [beam(model, ids(s), width) for s, _ in pairs["dev"]]
        for exponent in exponents if width > 1 else [0]:
            chosen = [choose(c, exponent)[1] for c in pools[width]]
            outputs = [text(c) for c in chosen]
            dev_bleu, dev_chrf = corpus_scores(outputs, references["dev"])
            ratio = sum(len(tokenizer.encode(o)) for o in outputs) / sum(len(tokenizer.encode(r)) for r in references["dev"])
            print(f"{width:>5}{exponent:>10}{dev_bleu:>7.1f}{dev_chrf:>7.1f}{ratio:>14.3f}{sum(not o for o in outputs):>15}", flush=True)
            if dev_chrf > best[0]:
                best = (dev_chrf, width, exponent)
    _, width, exponent = best
    outputs = [text(choose(beam(model, ids(s), width), exponent)[1]) for s, _ in pairs["test"]]
    print(f"chosen on development data: width {width}, exponent {exponent}")
    print("test, chosen setting: BLEU %.1f  chrF %.1f" % corpus_scores(outputs, references["test"]))
    print("\nchosen setting minus greedy, same test messages, 2,000 draws")
    for name, counts, score in (("BLEU", bleu_counts, bleu), ("chrF", chrf_counts, chrf)):
        a, b = ([counts(o, r) for o, r in zip(system, references["test"])] for system in (outputs, first))
        difference, (low, high), _ = paired_bootstrap(a, b, score)
        print(f"{name}: {difference:+.1f}, 95% interval [{low:+.1f}, {high:+.1f}]")
        (HERE / f"counts-search-{name}.json").write_text(json.dumps([a, b]))


if __name__ == "__main__":
    main()
