"""Two-card reference calculation. Synthetic, offline, standard Python 3.10+.
Copyright 2026 Truitt Jermaine Cousin. System Three research release terms.
"""
from fractions import Fraction

def natural(x):
    if type(x) is not int or x < 1:
        raise ValueError('positive integer required')
    return x

def bits(m):
    return (natural(m)-1).bit_length()

def sizes(n):
    natural(n)
    return n*n, n*(n-1), n*(n-1)//2

def pair(a,b,n):
    natural(n)
    if any(type(i) is not int or not 0 <= i < n for i in (a,b)):
        raise ValueError('outside catalog')
    return a*n+b

def unpair(key,n):
    natural(n)
    if type(key) is not int or not 0 <= key < n*n:
        raise ValueError('outside pair space')
    return divmod(key,n)

def run(first,second,values=(2,8,20)):
    # A returns the mean as a singleton. F keeps values strictly above 10.
    funcs={'A':lambda v:(Fraction(sum(v),len(v)),) if v else (),
           'F':lambda v:tuple(x for x in v if x>10)}
    return funcs[second](funcs[first](values))

if __name__=='__main__':
    for n in (205,100000):
        square,directed,unordered=sizes(n)
        for label,m in [('all',square),('distinct ordered',directed),
                        ('distinct unordered',unordered),('16 neighbors',16*n)]:
            print(n,label,m,bits(m),'bits')
    print('AF',run('A','F'),'FA',run('F','A'))
    print('Two-way distinctions on all triples drawn from 0 to 20 inclusive')
    from itertools import product
    print(sum(run('A','F',v)!=run('F','A',v) for v in product(range(21),repeat=3)), 'of',21**3)
