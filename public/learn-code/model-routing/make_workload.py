"""Generate the synthetic evaluation table used throughout the lesson.

Each row is one request that was sent to BOTH a small and a large model, with the
answers graded right or wrong. That is the table a team builds before choosing a
router: without both answers you cannot tell what a routing decision cost.

The hidden difficulty of each request drives everything else, but it is not written
to the file. A router only sees what it could see in production: the prompt's length,
whether it contains code, how many reasoning phrases it uses and how many questions
it asks. A cascade additionally sees the small model's confidence in its own answer.

Run:  python make_workload.py      (writes workload.csv next to this file)
"""
import csv
import math
import os
import random

SEED = 2026
ROWS = 1200                       # the first 600 are "train", the rest "test"
CATEGORIES = [                    # name, share of traffic, difficulty exponent, prompt tokens, output tokens
    ("chat", 0.40, 1.6, 120, 180),
    ("extraction", 0.25, 2.0, 900, 60),
    ("code", 0.20, 1.0, 400, 320),
    ("reasoning", 0.15, 0.6, 250, 420),
]


def sigmoid(z):
    return 1.0 / (1.0 + math.exp(-z))


def make_rows(seed=SEED, rows=ROWS):
    rng = random.Random(seed)
    out = []
    for i in range(rows):
        u, total = rng.random(), 0.0
        for name, share, exponent, prompt_base, output_base in CATEGORIES:
            total += share
            if u < total:
                break
        d = rng.random() ** exponent            # hidden difficulty in [0, 1]; larger is harder
        prompt_tokens = max(8, round(prompt_base * math.exp(0.9 * d + rng.gauss(0.0, 0.5))))
        has_code = 1 if name == "code" else int(rng.random() < (0.08 if name == "chat" else 0.03))
        reasoning_words = sum(rng.random() < (0.15 + 0.6 * d if name == "reasoning" else 0.05 + 0.25 * d) for _ in range(3))
        questions = 1 + sum(rng.random() < 0.35 * d for _ in range(2))
        skill = rng.random()                    # one draw for both models, so a request the small
        if rng.random() < 0.1:                  # model gets right is usually right for the large one;
            skill_large = rng.random()          # one in ten is graded independently
        else:
            skill_large = skill
        small_correct = int(skill < sigmoid(3.2 - 5.0 * d))
        large_correct = int(skill_large < sigmoid(4.0 - 3.4 * d))
        confidence = -0.3 - 2.2 * d - (0.0 if small_correct else 1.3) + rng.gauss(0.0, 0.6)
        confidence = round(min(-0.05, max(-8.0, confidence)), 2)
        small_tokens = max(5, round(output_base * math.exp(rng.gauss(0.0, 0.4))))
        large_tokens = max(5, round(small_tokens * 1.1))
        out.append({
            "id": f"r{i:04d}", "split": "train" if i < rows // 2 else "test", "category": name,
            "prompt_tokens": prompt_tokens, "has_code": has_code, "reasoning_words": reasoning_words,
            "questions": questions, "small_correct": small_correct, "large_correct": large_correct,
            "small_confidence": confidence, "small_tokens": small_tokens, "large_tokens": large_tokens,
        })
    return out


def main():
    rows = make_rows()
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "workload.csv")
    with open(path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]), lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    print(f"wrote {len(rows)} rows to workload.csv")
    for split in ("train", "test"):
        part = [r for r in rows if r["split"] == split]
        s = sum(r["small_correct"] for r in part) / len(part)
        l = sum(r["large_correct"] for r in part) / len(part)
        print(f"{split:5s}: {len(part)} rows, small model right on {s:.1%}, large model right on {l:.1%}")
    for name, *_ in CATEGORIES:
        part = [r for r in rows if r["category"] == name]
        s = sum(r["small_correct"] for r in part) / len(part)
        l = sum(r["large_correct"] for r in part) / len(part)
        print(f"  {name:10s} {len(part):4d} rows  small {s:.1%}  large {l:.1%}")


if __name__ == "__main__":
    main()
