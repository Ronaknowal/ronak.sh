"""Who owns a request's KV blocks while they move from prefill to decode?

Run:  python kv_lease.py
Standard library only.

The prefill replica keeps a request's blocks after its prefill ends, because the
decode replica has not copied them yet. The blocks carry a lease: if the lease
runs out before the decode replica reports that it has finished reading them,
the prefill replica frees them anyway. Once the decode replica has the request
in its queue, it sends heartbeats until its read is done, while the request
waits and while it reads; each heartbeat that arrives before expiry renews the
lease. vLLM's NIXL connector documents this shape: the lease (kv_lease_duration,
30 s by default) is extended by heartbeats while the request is queued on the
decoder, and the blocks are freed if neither a heartbeat nor a read notification
arrives in time. The heartbeat interval and the timings below are chosen for the
example.
"""

LEASE = 30.0      # seconds a lease lasts after it is granted or renewed
HEARTBEAT = 5.0   # seconds between heartbeats while the decode side holds the request


class Blocks:
    """The prefill side's record of one request's KV blocks."""

    def __init__(self, request, gigabytes):
        self.request, self.gigabytes = request, gigabytes
        self.state, self.expires = "computing", None
        self.log = []

    def move(self, t, state, why):
        self.state = state
        self.log.append(f"{t:6.1f} s  {state:<12} {why}")

    def prefill_done(self, t):
        self.expires = t + LEASE
        self.move(t, "held on P", f"lease until {self.expires:.1f} s")

    def heartbeat(self, t, reading):
        if self.state in ("held on P", "claimed by D") and t < self.expires:
            self.expires = t + LEASE
            doing = "reading" if reading else "queued"
            self.move(t, "claimed by D", f"heartbeat ({doing}), lease until {self.expires:.1f} s")

    def read_done(self, t):
        if self.state == "freed":
            self.log.append(f"{t:6.1f} s  {'':<12} late read report refused: blocks already reused")
            return False
        self.move(t, "owned by D", "decode side has a full copy")
        self.move(t, "freed", f"P releases {self.gigabytes:.2f} GB")
        return True

    def tick(self, t):
        """Called by the prefill replica's housekeeping loop."""
        if self.state in ("held on P", "claimed by D") and t >= self.expires:
            self.move(t, "freed", f"lease expired; P reclaims {self.gigabytes:.2f} GB")


def scenario(title, queued_at, read_start, read_seconds, crash_at=None):
    """Prefill ends at 0 s. The decode side queues the request at queued_at (None: never)
    and reads its blocks from read_start for read_seconds."""
    print(title)
    b = Blocks("r17", 1.31)
    b.prefill_done(0.0)
    t, read_end = 0.0, read_start + read_seconds
    beats = queued_at
    outcome = "decode replica lost; the request must be prefilled again"
    while t <= 120.0:
        alive = crash_at is None or t < crash_at
        if not alive and b.state == "freed":
            break
        if alive and beats is not None and abs(t - beats) < 1e-9 and t < read_end:
            b.heartbeat(t, reading=t >= read_start)
            beats += HEARTBEAT
        if alive and abs(t - read_end) < 1e-9:
            ok = b.read_done(t)
            outcome = "decode side starts generating" if ok else "decode side must recompute the prefill or fail"
            break
        b.tick(t)
        t = round(t + 0.5, 1)
    for line in b.log:
        print("   " + line)
    print("   outcome: " + outcome)
    print()


scenario("1. Normal hand-off: queued at 0.5 s, read at 2 s taking 0.5 s", 0.5, 2.0, 0.5)
scenario("2. Busy decode replica: queued at 0.5 s, read only at 40 s", 0.5, 40.0, 0.5)
scenario("3. Decode replica crashes at 12 s, during a read from 2 s to 22 s", 0.5, 2.0, 20.0, crash_at=12.0)
scenario("4. No decode replica takes the request; a late read arrives at 40 s", None, 40.0, 0.5)
