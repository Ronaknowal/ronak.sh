"""Who waits for whom? A simulation with made-up milliseconds.   python workers.py

NO MACHINE IS TIMED HERE and no real workers are started. One program keeps a list of
"who finishes when" and moves a clock from event to event.
"""
import heapq

import numpy as np

STEP, CHOOSE, PIECE = 1.0, 0.2, 20            # simulated ms per world step, per policy call; steps per piece
BATCH, LEARN = 8, 8.0                         # pieces per update, simulated ms per update


def rounds(actors, every, varied=True, step=STEP, updates=2000, seed=0):
    """Everybody waits: after each step ("step") or after each piece ("piece"). Then the learner works alone.
    Learning time grows with the batch, as it does for `overlap`. Returns steps per simulated ms."""
    rng = np.random.default_rng(seed)
    shape = (updates, PIECE, actors)
    times = rng.exponential(step, shape) if varied else np.full(shape, step)
    slowest = times.max(2).sum(1) if every == "step" else times.sum(1).max(1)
    total = (slowest + PIECE * CHOOSE).sum() + updates * LEARN * actors / BATCH
    return updates * PIECE * actors / total


def overlap(actors, queue=16, step=STEP, learn=LEARN, updates=4000, seed=0):
    """Nobody waits. An actor copies the weights, plays one piece, puts it in the queue (if there is
    room) and goes on. The learner takes 8 pieces whenever they are there."""
    rng, version, clock, busy = np.random.default_rng(seed), 0, 0.0, 0.0
    events, waiting, held, lags, learning, filled = [], [], [], [], False, 0.0

    def play(actor, start):
        length = rng.gamma(PIECE, step) + PIECE * CHOOSE       # the sum of 20 varied steps
        heapq.heappush(events, (start + length, actor, version))

    for actor in range(actors):
        play(actor, rng.uniform(0, PIECE * step))
    while version < updates:
        now, actor, made_by = heapq.heappop(events)
        filled += len(waiting) * (now - clock)
        clock = now
        if actor < 0:                                          # the learner has finished an update
            version, learning = version + 1, False
        elif len(waiting) < queue:
            waiting.append(made_by)
            play(actor, clock)
        else:
            held.append((actor, made_by))                      # no room: the actor holds its piece
        if not learning and len(waiting) >= BATCH:
            taken, waiting = waiting[:BATCH], waiting[BATCH:]
            if version >= updates // 5:                        # leave out the start
                lags += [version - v for v in taken]
            learning, busy = True, busy + learn
            heapq.heappush(events, (clock + learn, -1, version))
            while held and len(waiting) < queue:
                actor, made_by = held.pop(0)
                waiting.append(made_by)
                play(actor, clock)
    return dict(speed=updates * BATCH * PIECE / clock, busy=busy / clock, queue=filled / clock, lag=float(np.mean(lags)))


if __name__ == "__main__":
    print("SIMULATED times. Speed is in steps per simulated ms.")
    print("\nWhich part limits? Queue holds 16 pieces.")
    print("                          speed  learner busy  pieces waiting")
    for actors in (12, 48):
        for name, change in (("as it is", {}), ("world twice as fast", dict(step=STEP / 2)), ("learner twice as fast", dict(learn=LEARN / 2))):
            r = overlap(actors, **change)
            print(f"{actors:2d} actors, {name:22s}{r['speed']:5.1f}{r['busy']:11.0%}{r['queue']:13.1f}")
    print("\n32 actors: waiting or not")
    for name, speed in (("all wait after every step", rounds(32, "step")), ("all wait after every piece", rounds(32, "piece")),
                        ("nobody waits", overlap(32)["speed"]), ("all wait, equal step times", rounds(32, "step", varied=False))):
        print(f"{name:28s}{speed:5.1f}")
    print("\nMore actors, same learner. Queue holds 16 pieces.")
    print("actors  speed  learner busy  policy lag   (actors + pieces waiting) / 8")
    for actors in (8, 16, 24, 32, 64, 128, 256):
        r = overlap(actors)
        print(f"{actors:6d}{r['speed']:7.1f}{r['busy']:11.0%}{r['lag']:12.1f}{(actors + r['queue']) / BATCH:16.1f}")
    print("\nAverage of the slowest of N, if times are exponential with mean 1:",
          ", ".join(f"N={n}: {sum(1 / k for k in range(1, n + 1)):.2f}" for n in (1, 8, 32, 128)))
