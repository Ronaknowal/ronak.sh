from fractions import Fraction as F

def sums(increments):
    value = left = right = symmetric = quadratic = F(0)
    for increment in increments:
        after = value+increment
        left += value*increment
        right += after*increment
        symmetric += (value+after)*increment/2
        quadratic += increment**2
        value = after
    return value,left,right,symmetric,quadratic

increments = [F(1,2),F(-1,4),F(3,4),F(-1,2)]
terminal,left,right,symmetric,quadratic = sums(increments)
for name,value in [('endpoint',terminal),('left',left),('right',right),
                   ('symmetric',symmetric),('sum of squares',quadratic)]:
    print(name,str(value))
print('left identity:',2*left == terminal**2-quadratic)
print('right minus left:',str(right-left))
print('Brownian Ito target for T=1:',str((terminal**2-1)/2))
