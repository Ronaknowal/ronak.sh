"""Author check: compare every practice answer value with every number the
lesson's labs can print (at the labs' own rounding) and with the saved
programme outputs. Run with python -B from the repo root after export.
"""
import json
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[5]
CODE = ROOT / "public" / "learn-code" / "hybrid-search"
sys.path.insert(0, str(CODE))

from fusion import channel_rankings, convex, rrf  # noqa: E402
from hs_data import load_queries  # noqa: E402
from retrieval_metrics import evaluate, ndcg_at_k, recall_at_k, reciprocal_rank  # noqa: E402
from bm25_scratch import MINI  # noqa: E402
from hs_data import tokenize  # noqa: E402

PRACTICE = ["0.539", "1.714", "0.912", "1.794", "0.691", "1.051", "1.133", "0.947", "4.153", "1.059", "0.698",
            "3.153", "0.648", "1.829", "0.566", "−0.336", "−0.707", "−0.591", "−0.405", "−0.354", "12.40", "9.91",
            "2.79", "0.03227", "0.03202", "0.03175", "0.01613", "0.01587", "0.855", "0.476", "0.463", "0.375",
            "0.951", "0.927", "2.18", "1.74", "0.374", "0.532", "0.168", "0.397", "3.762", "1.492", "0.861",
            "2.631", "0.699", "0.916", "0.886", "0.844"]


def fmt(v, d):
    s = f"{v:.{d}f}"
    return ("−" + s[1:]) if s.startswith("-") else s


def lab_values():
    out = set()
    docs = [tokenize(t) for t in MINI]
    N, lens = len(docs), [len(d) for d in docs]
    avg = sum(lens) / N
    terms = list(dict.fromkeys(tokenize("fuse trips the controller")))
    for kind in ("lucene", "rsj"):
        for k10 in range(0, 31):
            for b20 in range(0, 21):
                k1, b = k10 / 10, b20 / 20
                for d, toks in enumerate(docs):
                    tot = 0
                    for t in terms:
                        n = sum(t in x for x in docs)
                        ratio = (N - n + 0.5) / (n + 0.5)
                        idf = math.log(ratio) if kind == "rsj" else math.log(1 + ratio)
                        out.add(fmt(idf, 3))
                        tf = toks.count(t)
                        if tf:
                            tot += idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * lens[d] / avg))
                    out.add(fmt(tot, 3))
                out.add(fmt(k1, 1)); out.add(fmt(b, 2))
    lists = channel_rankings()
    val = load_queries("validation")
    settings = [("rrf", k) for k in range(1, 101)] + [("convex", a / 20) for a in range(21)]
    for method, p in settings:
        runs = {}
        for q in val:
            sp, de = lists[q["id"]]
            fused = rrf([sp, de], k=p) if method == "rrf" else convex(sp, de, alpha=p)
            ids = [d for d, _ in fused]
            runs[q["id"]] = ids
            out.add(fmt(ndcg_at_k(ids, q["relevant"], 10), 3))
            for _, s in fused[:8]:
                out.add(fmt(s, 4))
            for _, s in sp[:8] + de[:8]:
                out.add(fmt(s, 3))
        for v in evaluate(runs, val).values():
            out.add(fmt(v, 3))
    depth = json.loads((CODE / "saved-results" / "rerank_depth.json").read_text(encoding="utf-8"))
    for split in ("validation", "test"):
        for m in depth[split].values():
            for v in m.values():
                out.add(fmt(v, 3))
    for v in depth["latency_ms"].values():
        out.add(fmt(v, 1))
    return out


def output_text():
    text = ""
    for p in (CODE / "saved-results").glob("*.txt"):
        text += p.read_text(encoding="utf-8")
    return text.replace("-", "−")


if __name__ == "__main__":
    labs = lab_values()
    outputs = output_text()
    hits = 0
    for v in PRACTICE:
        in_lab = v in labs or v.replace("−", "-") in labs
        in_out = re.search(r"(?<![\d.])" + re.escape(v) + r"(?!\d)", outputs)
        if in_lab or in_out:
            hits += 1
            print(f"{v.replace(chr(8722), '-')}: lab={in_lab} output={bool(in_out)}")
    print("lab values:", len(labs), "| practice values with a match:", hits, "of", len(PRACTICE))
