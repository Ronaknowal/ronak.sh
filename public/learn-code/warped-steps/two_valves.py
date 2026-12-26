import numpy as np

show = lambda a: np.array2string(np.asarray(a) + 0.0, precision=3, suppress_small=True)
plan = np.array([[2., 1.], [1., 2.]])           # degrees downstairs, upstairs for one turn of each valve
weak = np.array([[2., -1.], [-1., 2.]])         # weak pump: one valve starves the other radiator
wish = np.array([3., 0.])                       # downstairs 3 degrees warmer, upstairs as it is


def discomfort(house, w):
    return 0.5 * np.sum((house @ w - wish) ** 2)


def slope(house, w, wish=wish):
    return house.T @ (house @ w - wish)


def evenings(house, P, n):
    w, seen = np.zeros(2), []
    for _ in range(n + 1):
        seen.append(discomfort(house, w))
        w = w - P @ slope(house, w)
    return seen


H = plan.T @ plan
P = np.linalg.inv(H)
print('slope at the start', show(slope(plan, np.zeros(2))), ' right answer', show(np.linalg.solve(plan, wish)))
print('curvature', H.tolist(), ' sharpness', show(np.linalg.eigvalsh(H)), ' 9 P =', np.round(9 * P).tolist())
print('plain step .2 :', show(evenings(plan, .2 * np.eye(2), 3)), ' after ten', round(evenings(plan, .2 * np.eye(2), 10)[-1], 3))
print('matrix P      :', show(evenings(plan, P, 1)))

# learn P from two past houses: the slope for P is -(slope after)(slope before)'
P, change = np.eye(2) / 9, 0
for past in ([3., 0.], [0., 3.]):
    before = slope(plan, np.zeros(2), np.array(past))
    after = slope(plan, -P @ before, np.array(past))
    change = change - np.outer(after, before) / 2
    print('past wish', past, 'before', show(before), 'after', show(after))
P = P - 2 / 9 * change
print('learned 9 P =', np.round(9 * P, 6).tolist())

print('weak pump     :', show(evenings(weak, P, 3)), ' sharpness of P H', show(np.sort(np.linalg.eigvals(P @ weak.T @ weak))))
