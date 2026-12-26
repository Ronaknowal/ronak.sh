"""The same pool by a library: statsmodels' combine_effects with the DerSimonian-Laird spread,
on the record drawn in section 5 (design bias 0.16, one dull result in ten, useless treatment,
first record). Prints both, to the digits they agree on."""
import json, os, sys
import numpy as np
from statsmodels.stats.meta_analysis import combine_effects
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from literature import pool

HERE = os.path.dirname(os.path.abspath(__file__))
groups = json.load(open(os.path.join(HERE, "lab_records.json")))
group = next(g for g in groups if g["bias"] == 0.16 and g["chance"] == 0.1)
record = next(r for r in group["records"] if r["effect"] == 0.0 and r["run"] == 0)
pub = np.array(record["pub"], bool)
est, se = np.array(record["est"])[pub], np.array(record["se"])[pub]

ours = pool(est, se)
res = combine_effects(est, se ** 2, method_re="dl")
frame = res.summary_frame()
lib = frame.loc["random effect", ["eff", "ci_low", "ci_upp"]].to_numpy()
print(f"published studies: {pub.sum()}")
print(f"literature.pool        estimate {ours[0]:.4f}  interval {ours[1]:.4f} to {ours[2]:.4f}")
print(f"statsmodels, DL        estimate {lib[0]:.4f}  interval {lib[1]:.4f} to {lib[2]:.4f}")
print("largest difference:", f"{np.max(np.abs(np.array(ours) - lib)):.2e}")
