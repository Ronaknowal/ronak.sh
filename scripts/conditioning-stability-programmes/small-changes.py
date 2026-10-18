import math
from decimal import Decimal, localcontext

x = 2.0**-54
with localcontext() as context:
    context.prec = 100
    exact_input = Decimal.from_float(x)
    references = [exact_input.exp() - 1, (1 + exact_input).ln()]
for name, naive, specialized, reference in [
    ("exp change", math.exp(x) - 1, math.expm1(x), references[0]),
    ("log change", math.log(1 + x), math.log1p(x), references[1]),
]:
    print(f"{name}: naive={naive:.10e}, specialized={specialized:.10e}")
    print(f"  same-input Decimal100 reference={reference:.10e}")
print("Specialized does not mean exact for every input or every library build.")
