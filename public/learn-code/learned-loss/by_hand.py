"""One training step with a loss that has two numbers, and the slope of the judged cost in both. No library needed."""
def step(p, q, start=20, trips=(18, 26), rate=.5, later=24):
    above = sum(max(y - start, 0) for y in trips) / len(trips)      # mean surprise of the trips above the advice
    below = sum(max(start - y, 0) for y in trips) / len(trips)
    advice = start + rate * (p * above - q * below)
    cost, per_minute = (3 * (later - advice), -3) if later > advice else (advice - later, 1)
    return advice, cost, per_minute * rate * above, -per_minute * rate * below

p, q = 1, 1
for turn in range(3):
    advice, cost, dp, dq = step(p, q)
    print(f'p {p:.2f}, q {q:.2f}: advice {advice:.2f}, cost {cost:.2f}, slope in p {dp:.2f}, in q {dq:.2f}')
    p, q = p - .1 * dp, q - .1 * dq
h = 1e-6
print(f'check by small changes: {(step(1 + h, 1)[1] - step(1 - h, 1)[1]) / 2 / h:.2f}, {(step(1, 1 + h)[1] - step(1, 1 - h)[1]) / 2 / h:.2f}')
