"""The shared bicycle: where does the seat come to rest, and how much discomfort is left?"""
import numpy as np

best = np.array([64.0, 76.0])        # Ana, Bo: best height in cm
a = np.array([1.0, 0.2])             # sensitivity
alpha = 0.5                          # a try moves the seat by alpha times the slope of the discomfort


def left_at(seat, tries):
    """Where each rider leaves the seat after some tries."""
    seat = np.full(2, float(seat))
    for _ in range(tries):
        seat = seat - alpha * a * (seat - best)
    return seat


def discomfort(seat, tries):
    return (0.5 * a * (left_at(seat, tries) - best) ** 2).mean()


def walk(tries, start=70.0, eps=0.5, evenings=2000):
    """The caretaker's rule: go the share eps of the way to where the seat was left (mean of both riders)."""
    seat = start
    for _ in range(evenings):
        seat = seat + eps * (left_at(seat, tries).mean() - seat)
    return seat


def balance(weights):
    return (weights * best).sum() / weights.sum()


keep = 1 - alpha * a                 # share of the distance that is left after one try
rests = {"Reptile": lambda J: balance(1 - keep ** J), "joint": lambda J: balance(a), "first-order": lambda J: balance(a * keep ** J),
         "MAML": lambda J: balance(a * keep ** (2 * J)), "middle": lambda J: best.mean()}

if __name__ == "__main__":
    print("one rider an evening, two tries, start 70, half of the way")
    seat = 70.0
    for i, who in enumerate(["Ana", "Bo"]):
        end = left_at(seat, 2)[i]
        print(f"  {who:<4} finds {seat:.2f}, leaves {end:.2f}; the evening seat is {seat + 0.5 * (end - seat):.2f}")
        seat += 0.5 * (end - seat)
    for eps in (0.5, 0.1):
        seat, seen = 70.0, []
        for evening in range(4000):
            seat += eps * (left_at(seat, 2)[evening % 2] - seat)
            seen.append(seat)
        print(f"  share {eps}: after many evenings it swings between {min(seen[-2:]):.2f} and {max(seen[-2:]):.2f}")
    print("both riders each evening:", " ".join(f"{walk(2, evenings=n):.2f}" for n in (1, 2, 3)), "...", f"{walk(2):.2f}")
    print("\nrests at" + "".join(f"{n:>13}" for n in rests))
    for J in (1, 2, 5, 20):
        assert abs(walk(J) - rests["Reptile"](J)) < 1e-9
        print(f"{J:>2} tries" + "".join(f"{f(J):13.2f}" for f in rests.values()))
    print("discomfort after the tries")
    for J in (1, 2, 5, 20):
        print(f"{J:>2} tries" + "".join(f"{discomfort(f(J), J):13.3f}" for f in rests.values()))
