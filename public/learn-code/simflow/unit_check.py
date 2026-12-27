"""Two ways to catch a unit slip without Brian2: a tiny dimension check, and the exact case.
Runs with NumPy only."""
import sys
sys.path.insert(0, __file__.rsplit("/", 1)[0] if "/" in __file__ else ".")
from simlib import exact_rate, simulate


class Q:
    """A number with dimensions, as powers of volt and second (enough for this equation)."""
    def __init__(self, value, volt=0, second=0):
        self.v, self.d = value, (volt, second)
    def __sub__(self, other):
        if self.d != other.d:
            raise ValueError(f"cannot subtract: units {self.d} and {other.d} differ")
        return Q(self.v - other.v, *self.d)
    def __truediv__(self, other):
        return Q(self.v / other.v, self.d[0] - other.d[0], self.d[1] - other.d[1])


def check(name, lhs, rhs):
    ok = lhs.d == rhs.d
    print(f"{name}: left side (volt, second) powers {lhs.d}, right side {rhs.d} -> {'accepted' if ok else 'stopped'}")


v, El, tau = Q(-0.060, volt=1), Q(-0.060, volt=1), Q(0.020, second=1)
dv_dt = Q(0.0, volt=1, second=-1)
check("dv/dt = (El - v)/tau", dv_dt, (El - v) / tau)
check("dv/dt = El - v      ", dv_dt, El - v)

# the exact case catches the slip too: the same program, tau typed 0.02 where milliseconds are counted
I = 2.26
want = float(exact_rate([I])[0])
for tau_typed in [20.0, 0.02]:
    got = float(simulate("exact-inside", [I], 0.1, 3000.0, tau=tau_typed)[0][0])
    status = "agrees" if abs(got - want) < 0.01 * want else "DISAGREES"
    print(f"tau typed {tau_typed:g}: program {got:.2f} Hz, formula with tau = 20 ms {want:.2f} Hz -> {status}")
