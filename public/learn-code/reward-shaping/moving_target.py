"""One place that returns to itself and pays a bonus. How well does the learned value follow? Exact recursions."""
GAMMA = 0.95
MARKS = (10, 100, 1000, 10000)


def true_value(k, fades, gamma=GAMMA):
    """Discounted sum of the bonuses that are still to come after visit k."""
    return sum(gamma ** j * ((k + 1 + j) ** -0.5 if fades else 1.0) for j in range(2000 if gamma else 1))


def learned(rate, fades, gamma=GAMMA, last=MARKS[-1]):
    q, out = 0.0, {}
    for k in range(1, last + 1):
        q += rate(k) * ((k ** -0.5 if fades else 1.0) + gamma * q - q)
        if k in MARKS:
            out[k] = q
    return out


RATES = {"0.5": lambda k: 0.5, "0.1": lambda k: 0.1, "1/k": lambda k: 1 / k, "20/(19 + k)": lambda k: 20 / (19 + k)}

if __name__ == "__main__":
    for fades, gamma, title in ((False, GAMMA, "steady bonus of 1, looking ahead"), (True, 0.0, "bonus 1/sqrt(k), no looking ahead"), (True, GAMMA, "bonus 1/sqrt(k), looking ahead")):
        print(f"{title}\n  {'visits k':12s}" + "".join(f"{k:>9,d}" for k in MARKS))
        print(f"  {'true value':12s}" + "".join(f"{true_value(k, fades, gamma):9.3f}" for k in MARKS))
        for name, rate in RATES.items():
            print(f"  {name:12s}" + "".join(f"{x:9.3f}" for x in learned(rate, fades, gamma).values()))
