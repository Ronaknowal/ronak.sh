"""Which in-flight requests can finish before a spot replica is reclaimed?

When the notice arrives the replica stops taking new requests at once. A request
finishes in place if its remaining tokens, at its decode speed, end before the
notice expires minus a safety margin. Every other request must start again on
another replica, which first recomputes its prompt and the tokens generated so far.
Run: python spot_drain.py
"""

# (name, prompt tokens, tokens generated so far, tokens still to generate)
IN_FLIGHT = [("A", 800, 400, 240), ("B", 2200, 300, 900), ("C", 600, 1200, 1800),
             ("D", 1500, 700, 3300), ("E", 3000, 500, 4500), ("F", 400, 100, 600)]
DECODE_TOKENS_PER_S = 30       # per request, at this replica's batch size (assumed)
MARGIN_S = 5                   # leave time to flush the last tokens and deregister


def drain_plan(notice_s, requests=IN_FLIGHT, speed=DECODE_TOKENS_PER_S, margin=MARGIN_S):
    finish, move = [], []
    for name, prompt, done, left in requests:
        seconds = left / speed
        (finish if seconds <= notice_s - margin else move).append((name, seconds, prompt + done))
    return finish, move


for notice in (120, 30):       # AWS spot notice; Azure spot notice
    finish, move = drain_plan(notice)
    print(f"notice {notice} s: finish in place " +
          ", ".join(f"{n} ({s:.0f} s)" for n, s, _ in finish))
    print(f"  move {len(move)}: " + ", ".join(f"{n} (recompute {r} tokens)" for n, _, r in move)
          + f"; total recompute {sum(r for *_, r in move)} tokens")
