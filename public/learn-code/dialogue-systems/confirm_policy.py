"""One detail of a booking: accept it, confirm it, or ask again? All costs are counted in turns."""
import random

HEARINGS = [(.99, .45), (.90, .25), (.70, .15), (.40, .15)]   # belief that the best guess is right, how often it occurs
WRONG = 20                                                    # what a wrong booking costs; chosen, not measured


def move_costs(p, again, notices, wrong=WRONG):
    """Expected cost of each move at belief p. `again` is the expected cost of starting over."""
    miss = 1 - p
    return {
        "accept": miss * wrong,
        "implicit": 0.2 + miss * (notices * 2 + (1 - notices) * wrong),
        "explicit": 1 + miss * 2,
        "ask again": 1 + again,
    }


def settle(notices, wrong=WRONG, rounds=200):
    """C = expected cost of the best move. It appears on both sides, so repeat the line until it stops changing."""
    C, history = 0.0, [0.0]
    for _ in range(rounds):
        C = sum(share * min(move_costs(p, C, notices, wrong).values()) for p, share in HEARINGS)
        history.append(C)
    return C, history


def best_moves(C, notices):
    return {p: min(costs, key=costs.get) for p, _ in HEARINGS for costs in [move_costs(p, C, notices)]}


def cost_of(policy, notices, rounds=2000):
    """Expected cost of a fixed table of moves, for users who notice with this chance."""
    C = 0.0
    for _ in range(rounds):
        C = sum(share * move_costs(p, C, notices)[policy[p]] for p, share in HEARINGS)
    return C


def simulate(policy, notices, dialogues=200_000, seed=1):
    """Play the dialogues instead of computing with chances."""
    rng, turns, wrong = random.Random(seed), 0.0, 0
    beliefs, shares = zip(*HEARINGS)
    for _ in range(dialogues):
        while True:
            p = rng.choices(beliefs, shares)[0]
            right, move = rng.random() < p, policy[p]
            if move == "ask again":
                turns += 1
                continue
            turns += {"accept": 0, "implicit": 0.2, "explicit": 1}[move]
            if not right:
                caught = move == "explicit" or (move == "implicit" and rng.random() < notices)
                turns += 2 if caught else WRONG
                wrong += not caught
            break
    return turns / dialogues, wrong / dialogues


if __name__ == "__main__":
    C, history = settle(.7)
    print("C after rounds 0-3:", *[f"{c:.3f}" for c in history[:4]], "... settled:", f"{C:.3f}\n")
    print("belief  accept  implicit  explicit  ask again  cheapest")
    for p, _ in HEARINGS:
        c = move_costs(p, C, .7)
        print(f"{p:<8.2f}{c['accept']:<8.2f}{c['implicit']:<10.2f}{c['explicit']:<10.2f}{c['ask again']:<11.2f}{min(c, key=c.get)}")
    tiers = best_moves(C, .7)
    print("\npolicy              expected turns lost")
    print(f"{'cheapest move':<20}{cost_of(tiers, .7):.3f}")
    for move in ("accept", "implicit", "explicit"):
        print(f"{'always ' + move:<20}{cost_of(dict.fromkeys(tiers, move), .7):.3f}")
    print("cheapest move, 200,000 simulated bookings: {:.3f} turns, {:.1%} wrong".format(*simulate(tiers, .7)))

    real = (1, .7, .5, .3)
    print("\nshare of errors the real user notices:", *[f"{u:>6}" for u in real])
    for tuned in (1, .9, .7, .5, .3):
        policy = best_moves(settle(tuned)[0], tuned)
        print(f"  tuned on a user who notices {tuned:<9}", *[f"{cost_of(policy, u):6.3f}" for u in real])
    print(f"  {'best possible':<36}", *[f"{settle(u)[0]:6.3f}" for u in real])
