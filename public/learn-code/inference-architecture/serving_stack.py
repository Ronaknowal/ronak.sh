"""A small serving stack: gateway, router, batching workers and a streaming relay.

Standard library only. Time is a virtual clock that advances one decode step
(25 ms) at a time, so every run prints the same trace. The workers do not run
a model; each step appends one placeholder token to every running sequence,
which is all the stack around the worker needs to see.

Hot path:  client -> gateway (auth, validate, quota) -> router (pool, worker)
           -> worker (admit, prefill chunks, decode steps) -> relay -> client
Cold path: the quota buckets and the metrics counters.
"""
import asyncio
import math
from collections import Counter, deque
from dataclasses import dataclass, field

STEP_S = 0.025            # one decode step of virtual time
PREFILL_CHUNK = 2048      # prompt tokens a worker prefills per step


class Clock:
    def __init__(self):
        self.step = 0

    def now(self):
        return self.step * STEP_S


class TokenBucket:
    """Lazy-refill token bucket. Safe here because one event loop runs all
    coroutines and `charge` never awaits between reading and writing."""

    def __init__(self, capacity, per_second, clock):
        self.capacity, self.rate, self.clock = capacity, per_second, clock
        self.level, self.last = float(capacity), clock.now()

    def charge(self, amount):
        if amount > self.capacity:
            return math.inf                            # can never fit this bucket
        now = self.clock.now()
        self.level = min(self.capacity, self.level + (now - self.last) * self.rate)
        self.last = now
        if amount <= self.level:
            self.level -= amount
            return 0.0
        return (amount - self.level) / self.rate      # seconds until it would fit


@dataclass
class Request:
    rid: str
    key: str
    prompt_tokens: int
    max_tokens: int
    read_every: int = 1           # client reads one chunk every n steps
    out: asyncio.Queue = None
    worker: str = ""
    produced: int = 0
    first_step: int = None
    status: str = "waiting"


@dataclass
class Worker:
    name: str
    slots: int
    waiting: deque = field(default_factory=deque)
    running: list = field(default_factory=list)

    def load(self):
        return len(self.running) + len(self.waiting)

    def step(self, clock, metrics):
        while self.waiting and len(self.running) < self.slots:
            req = self.waiting.popleft()
            req.prefill_left = math.ceil(req.prompt_tokens / PREFILL_CHUNK)
            self.running.append(req)
        for req in list(self.running):
            if req.prefill_left:                       # one prompt chunk this step
                req.prefill_left -= 1
                if req.prefill_left:
                    continue
            try:
                req.out.put_nowait(f"t{req.produced}")  # relay buffer for this client
            except asyncio.QueueFull:                   # close the stream, free the slot
                req.status = "disconnected: client too slow"
                metrics["slow_client_disconnects"] += 1
                self.running.remove(req)
                while not req.out.empty():
                    req.out.get_nowait()
                req.out.put_nowait(None)
                continue
            if req.first_step is None:
                req.first_step = clock.step
            req.produced += 1
            metrics["tokens_out"] += 1
            if req.produced == req.max_tokens:
                req.status = "complete"
                self.running.remove(req)
                req.out.put_nowait(None)                 # end of stream


class Router:
    def __init__(self, pools):
        self.pools = pools                               # (max context, workers)

    def place(self, req):
        for max_context, workers in self.pools:
            if req.prompt_tokens + req.max_tokens <= max_context:
                return min(workers, key=lambda w: (w.load(), w.name))
        return None


class Gateway:
    def __init__(self, keys, buckets, router, metrics, buffer_chunks=8):
        self.keys, self.buckets, self.router = keys, buckets, router
        self.metrics, self.buffer_chunks = metrics, buffer_chunks

    def submit(self, req):
        tenant = self.keys.get(req.key)
        if tenant is None:
            return self.reject(req, 401, "unknown API key")
        if req.prompt_tokens <= 0 or req.max_tokens <= 0:
            return self.reject(req, 400, "prompt and max_tokens must be positive")
        wait = self.buckets[tenant].charge(req.prompt_tokens + req.max_tokens)
        if wait == math.inf:
            return self.reject(req, 400, "larger than the tenant's burst allowance")
        if wait:
            return self.reject(req, 429, f"retry-after {math.ceil(wait)} s")
        worker = self.router.place(req)
        if worker is None:
            return self.reject(req, 400, "longer than every pool's context")
        req.out = asyncio.Queue(maxsize=self.buffer_chunks)
        req.worker = worker.name
        worker.waiting.append(req)
        self.metrics["accepted"] += 1
        return 200, req.worker

    def reject(self, req, code, reason):
        req.status = f"{code} {reason}"
        self.metrics[f"rejected_{code}"] += 1
        return code, reason


async def client(req, clock, received):
    """Reads its stream; a slow client only reads every `read_every` steps."""
    queue, last_read = req.out, None
    while True:
        while clock.step % req.read_every or clock.step == last_read:
            await asyncio.sleep(0)
        chunk = await queue.get()
        last_read = clock.step
        if chunk is None:
            return
        received[req.rid] += 1
        await asyncio.sleep(0)


async def main():
    clock, metrics, received = Clock(), Counter(), Counter()
    small = [Worker("small-1", 2), Worker("small-2", 2)]
    large = [Worker("large-1", 2)]
    router = Router([(4096, small), (32768, large)])
    buckets = {t: TokenBucket(8000, 2000, clock) for t in ("team-a", "team-b")}
    gateway = Gateway({"key-a": "team-a", "key-b": "team-b"}, buckets, router, metrics)
    requests = [Request("r1", "key-a", 400, 12), Request("r2", "key-a", 900, 12),
                Request("r3", "key-x", 300, 12), Request("r4", "key-b", 6000, 12),
                Request("r5", "key-a", 7000, 12), Request("r6", "key-b", 300, 40, read_every=4),
                Request("r7", "key-b", 0, 12), Request("r8", "key-b", 500, 12),
                Request("r9", "key-a", 200, 12), Request("r10", "key-b", 20000, 12)]
    readers = []
    for req in requests:
        code, detail = gateway.submit(req)
        print(f"{req.rid}: {code} {detail}")
        if code == 200:
            readers.append(asyncio.create_task(client(req, clock, received)))
    workers = small + large
    while any(w.running or w.waiting for w in workers):
        clock.step += 1
        for w in workers:
            w.step(clock, metrics)
        for _ in range(4):                       # let every client run
            await asyncio.sleep(0)
    for task in readers:
        task.cancel()
    print()
    for req in requests:
        if req.worker:
            print(f"{req.rid} on {req.worker}: {req.status}; first token at step "
                  f"{req.first_step} ({req.first_step * STEP_S * 1000:.0f} ms); "
                  f"produced {req.produced}, client read {received[req.rid]}")
    print()
    print("metrics:", dict(sorted(metrics.items())))


if __name__ == "__main__":
    asyncio.run(main())
