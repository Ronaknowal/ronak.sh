"""python -B make_data.py : writes src/learn/data/meta-continual-results.js from public/learn-code/meta-continual/runs/summary.json."""
import glob, json, os
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../..")
s = json.load(open(os.path.join(ROOT, "public/learn-code/meta-continual/runs/summary.json")))
def r(v, n=6):
    if isinstance(v, float): return round(v, n)
    if isinstance(v, list): return [r(x, n) for x in v]
    if isinstance(v, dict): return {k: r(x, n) for k, x in v.items()}
    return v
j = lambda v: json.dumps(r(v), separators=(",", ":"), ensure_ascii=False)
out = "/* Written by make_data.py from public/learn-code/meta-continual/runs/summary.json (report.py). */\n"
out += "/* Part A: share right in December, one number for each of the 8 worlds: case, way of seeing, learner. */\n"
out += f"export const A = {j(s['a'])};\n"
out += "/* Part B: for each row and region [December, right after, change], each a list over the worlds (null where not scored). */\n"
out += f"export const B = {j(s['b'])};\n"
out += "/* Paired differences with their 95% t intervals. */\n"
out += f"export const LINES = {j({k: {q: v[q] for q in ('x', 'y', 'diff', 'lo', 'hi', 'wins', 'worlds')} for k, v in s['lines'].items()})};\n"
out += "/* Score tables: mean over the 8 worlds, and world 4101 alone. Row: after which delivery. Column: which honey. */\n"
out += f"export const TABLES = {j(r(s['tables'], 4))};\nexport const TABLES_ONE = {j(r(s['table_world'], 4))};\n"
out += f"export const A_TABLES = {j(s['a_tables'])};\n"
# Replay with 15 rounds (150 slopes) where its best was 40: December for each world, read from the final season files.
Bf = [json.load(open(p)) for p in sorted(glob.glob(os.path.join(ROOT, "public/learn-code/meta-continual/runs/b_final_*.json")))]
dec = lambda r, key: [sum(w[r][key]["december, right after, change"][0]) / len(w[r][key]["december, right after, change"][0]) for w in Bf]
r15 = {key: {r: dec(r, key + " r15") for r in ("home", "abroad") if key + " r15" in Bf[0][r]} for key in ("random10", "even10", "even22", "head10")}
out += "/* Replay with 15 rounds (150 slopes), December for each world; its best number of rounds is in B[...].settings. */\n"
out += f"export const REPLAY_R15 = {j(r15)};\n"
open(os.path.join(ROOT, "src/learn/data/meta-continual-results.js"), "w", encoding="utf8", newline="\n").write(out)
print(len(out), "characters")
