"""Three small networks for the same clips. Processor only.

python train_namers.py times-one-way --seed 11 --rate .002       told the times, sees only what was said so far
python train_namers.py order-one-way --seed 11 --rate .002       told only the order (CTC), sees only what was said so far
python train_namers.py order-whole --seed 11 --rate .002         told only the order (CTC), sees the whole clip
Add --speed-test 50 to time 50 steps on clips that are used nowhere else; it prints no score.
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import argparse
import csv
import time

import numpy as np
import torch
from torch import nn

import nine_sounds as ns
from scoring import CACHE, load, rate, write_down

THREADS = 1                                                 # the number can change the last digits of a result
torch.set_num_threads(THREADS)


class Namer(nn.Module):
    """40 bands -> one convolution (a column every 2 frames) -> one GRU -> 10 scores per column."""

    def __init__(self, whole):
        super().__init__()
        self.see = nn.Conv1d(40, 96, 3, stride=2)
        self.remember = nn.GRU(96, 56 if whole else 96, batch_first=True, bidirectional=whole)
        self.name = nn.Linear(112 if whole else 96, 10)

    def forward(self, x, columns):
        x = nn.functional.pad(x.transpose(1, 2), (1, 1))       # column j sees the frames 2j - 1, 2j and 2j + 1
        x = torch.relu(self.see(x)).transpose(1, 2)
        packed = nn.utils.rnn.pack_padded_sequence(x, columns, batch_first=True, enforce_sorted=False)
        x, _ = nn.utils.rnn.pad_packed_sequence(self.remember(packed)[0], batch_first=True)
        return self.name(x).log_softmax(2)


def batch(clips, mean, sd):
    frames = [2 * (len(a) // 2) for _, a, _ in clips]
    x = np.zeros((len(clips), max(frames), 40), "f4")
    for i, (_, a, _) in enumerate(clips):
        x[i, :frames[i]] = ((a - mean) / sd)[:frames[i]]
    return torch.tensor(x), torch.tensor([n // 2 for n in frames])


def column_names(times, columns):
    middle = (2 * np.arange(columns) + .5) * .01                # column j stands for the frames 2j and 2j + 1
    names = np.zeros(columns, int)
    for start, end, name in times:
        names[(middle >= start) & (middle < end)] = name
    return names


def loss_of(out, columns, clips, told_times):
    if told_times:
        true = torch.full(out.shape[:2], -100)
        for i, (_, _, t) in enumerate(clips):
            true[i, :columns[i]] = torch.tensor(column_names(t, int(columns[i])))
        return nn.functional.nll_loss(out.transpose(1, 2), true)
    order = [[s[2] for s in t] for _, _, t in clips]
    return nn.functional.ctc_loss(out.transpose(0, 1), torch.tensor(sum(order, [])), columns, torch.tensor([len(o) for o in order]))


def score(net, clips, mean, sd):
    net.eval()
    out = []
    with torch.no_grad():
        for i in range(0, len(clips), 100):
            x, columns = batch(clips[i:i + 100], mean, sd)
            out += [o[:n].numpy() for o, n in zip(net(x, columns), columns)]
    net.train()
    return out


def main():
    p = argparse.ArgumentParser()
    p.add_argument("arm", choices=("times-one-way", "order-one-way", "order-whole"))
    p.add_argument("--seed", type=int, default=11)
    p.add_argument("--rate", type=float, default=.002)
    p.add_argument("--passes", type=int, default=12)
    p.add_argument("--speed-test", type=int, default=0)
    a = p.parse_args()
    train = ns.part("training", voices=4, seed=900) * 10 if a.speed_test else load("training")
    everything = np.concatenate([t for _, t, _ in train])
    mean, sd = everything.mean(0), everything.std(0)
    torch.manual_seed(a.seed)
    rng = np.random.default_rng(a.seed)
    net = Namer(a.arm == "order-whole")
    adam = torch.optim.Adam(net.parameters(), a.rate)
    dev = None if a.speed_test else load("development")
    began, steps, best = time.time(), 0, (1e9, 0, None)
    print(f"{a.arm}, seed {a.seed}, rate {a.rate:g}, {sum(q.numel() for q in net.parameters()):,} numbers, {THREADS} thread", flush=True)
    for turn in range(1, a.passes + 1):
        mix = rng.permutation(len(train))
        for i in range(0, len(mix), 32):
            clips = [train[k] for k in mix[i:i + 32]]
            x, columns = batch(clips, mean, sd)
            loss = loss_of(net(x, columns), columns, clips, a.arm.startswith("times"))
            adam.zero_grad()
            loss.backward()
            nn.utils.clip_grad_norm_(net.parameters(), 5)
            adam.step()
            steps += 1
            if steps == a.speed_test:
                print(f"{steps} steps in {time.time() - began:.1f} s")
                return
        found = rate(dev, [[n for n, _ in write_down(s.argmax(1))] for s in score(net, dev, mean, sd)])
        if found < best[0]:
            best = found, turn, {k: v.clone() for k, v in net.state_dict().items()}
        print(f"  pass {turn:2d}  development error rate {found:5.1f} %", flush=True)
    file = CACHE / f"{a.arm}-{a.seed}-{a.rate:g}.pt"
    torch.save(dict(net=best[2], mean=torch.tensor(mean), sd=torch.tensor(sd), dev=best[0], turn=best[1]), str(file) + ".tmp")
    os.replace(str(file) + ".tmp", file)
    with open("training_log.csv", "a", newline="") as f:
        csv.writer(f).writerow([a.arm, a.seed, a.rate, best[1], round(best[0], 3), steps, round(time.time() - began)])
    print(f"kept pass {best[1]}: {best[0]:.1f} %, {steps} steps, {time.time() - began:.0f} s")


if __name__ == "__main__":
    main()
