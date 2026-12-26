"""Three more ringing melons after one sweet one: judged apart, together, and one after another."""
import numpy as np

share, sweet = np.array([.50, .25, .25]), np.array([.9, .1, .5])
after = share * sweet / (share @ sweet)                 # weight of each kind of field after one sweet ringing melon
one = after @ sweet
print(f"one more sweet: {one:.4f}")
print(f"all three sweet:  together {after @ sweet ** 3:.3f}   apart {one ** 3:.3f}")
print(f"none of three:    together {after @ (1 - sweet) ** 3:.3f}   apart {(1 - one) ** 3:.3f}")
again = after * sweet / one                             # the first of them was sweet: read it as a cut one
two = again @ sweet
third = again * sweet / two
print(f"one after another: {one:.4f} x {two:.4f} x {third @ sweet:.4f} = {one * two * (third @ sweet):.3f}")
