"""The arithmetic behind the lesson's two delivery labs, as plain functions.

delivery(): when each token reaches the reader, given how many tokens go into one
event and how many bytes a buffering proxy holds before it forwards anything.
idle(): whether a connection survives a silent stretch, given keep-alive comments
and an idle timeout. Both are models with declared numbers, not measurements.
"""
FLUSH = dict(tokens=40, first_ms=400, tpot_ms=30, net_ms=40, event_bytes=150, token_bytes=5)
IDLE = dict(first_s=0.5, before=10, after=20, spacing_s=0.05)


def delivery(flush_every, proxy_bytes, f=FLUSH):
    events = []
    for start in range(0, f["tokens"], flush_every):
        count = min(flush_every, f["tokens"] - start)
        events.append(dict(first=start + 1, count=count,
                           write_ms=f["first_ms"] + (start + count - 1) * f["tpot_ms"],
                           bytes=f["event_bytes"] + count * f["token_bytes"]))
    held, waiting = 0, []
    for event in events:                       # the proxy forwards once it holds proxy_bytes
        waiting.append(event)
        held += event["bytes"]
        if not proxy_bytes or held >= proxy_bytes:
            for e in waiting:
                e["forward_ms"] = event["write_ms"]
            waiting, held = [], 0
    for e in waiting:                          # whatever is left goes out at the end
        e["forward_ms"] = events[-1]["write_ms"]
    for e in events:
        e["arrive_ms"] = e["forward_ms"] + f["net_ms"]
    arrivals = sorted({e["arrive_ms"] for e in events})
    gaps = [b - a for a, b in zip(arrivals, arrivals[1:])]
    return dict(ttft_ms=events[0]["arrive_ms"], last_ms=events[-1]["arrive_ms"],
                largest_gap_ms=max(gaps, default=0), releases=len(arrivals),
                total_bytes=sum(e["bytes"] for e in events),
                held_ms=events[0]["forward_ms"] - events[0]["write_ms"])


def idle(silence_s, keepalive_s, timeout_s, f=IDLE):
    r = lambda x: round(x, 3)
    writes = [(r(f["first_s"] + i * f["spacing_s"]), "token") for i in range(f["before"])]
    quiet_from = writes[-1][0]
    resume_at = r(quiet_from + silence_s)
    if keepalive_s:
        t = r(quiet_from + keepalive_s)
        while t < resume_at:                   # a comment each time the server has been quiet this long
            writes.append((t, "comment"))
            t = r(t + keepalive_s)
    writes += [(r(resume_at + i * f["spacing_s"]), "token") for i in range(f["after"])]
    writes.sort()
    closed_at, longest = None, 0
    for (a, _), (b, _) in zip(writes, writes[1:]):
        gap = r(b - a)
        longest = max(longest, gap)
        if closed_at is None and gap >= timeout_s:
            closed_at = r(a + timeout_s)       # silent for the whole timeout: the balancer closes
    delivered = sum(1 for t, kind in writes if kind == "token" and (closed_at is None or t < closed_at))
    return dict(closed_at=closed_at, longest_gap_s=longest, delivered=delivered,
                tokens=f["before"] + f["after"])


if __name__ == "__main__":
    print("flush every | proxy buffer | first token | largest gap | releases | last token")
    for n, proxy in [(1, 0), (4, 0), (1, 4096), (1, 8192)]:
        d = delivery(n, proxy)
        print(f"{n:>11} | {proxy or 'off':>12} | {d['ttft_ms']:>8} ms | {d['largest_gap_ms']:>8} ms |"
              f" {d['releases']:>8} | {d['last_ms']:>7} ms")
    print("\nsilence | keep-alive | idle timeout | longest quiet | outcome")
    for silence, keep, timeout in [(20, None, 60), (90, None, 60), (90, 15, 60)]:
        d = idle(silence, keep, timeout)
        outcome = (f"closed at {d['closed_at']} s, {d['delivered']} of {d['tokens']} tokens"
                   if d["closed_at"] is not None else f"all {d['tokens']} tokens")
        print(f"{silence:>5} s | {str(keep) + ' s' if keep else 'off':>10} | {timeout:>10} s |"
              f" {d['longest_gap_s']:>11} s | {outcome}")
