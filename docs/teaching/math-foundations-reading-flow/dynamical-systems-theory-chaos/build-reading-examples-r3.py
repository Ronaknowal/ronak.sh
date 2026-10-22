"""Write src/learn/data/dynamical-systems-reading-examples.js from the prepared programmes.

Run from the application root: python -B docs/teaching/math-foundations-reading-flow/dynamical-systems-theory-chaos/build-reading-examples-r3.py
The code and recorded outputs are copied byte for byte (line endings normalised to LF).
"""
import json
import pathlib

root = pathlib.Path('docs/teaching/math-foundations-reading-flow/dynamical-systems-theory-chaos/content-prepared/programmes-r3')
order = [
    ('cooling', 'dynamics_cooling.py', 'Compare Euler updates with exact cooling at one horizon'),
    ('scalar', 'dynamics_scalar.py', 'Evaluate the marginal cubic solutions and the potential rate'),
    ('transient', 'dynamics_transient.py', 'Use the matrix exponential to expose transient growth'),
    ('hopf', 'dynamics_hopf.py', 'Return radii and the radial return multiplier'),
    ('cycles', 'dynamics_cycles.py', 'An exact two-cycle and finite logistic tails'),
    ('pairSeparation', 'dynamics_pair_separation.py', 'Fifty updates of two nearby logistic starts'),
    ('exponent', 'dynamics_exponent.py', 'Finite tangent averages and a growth-model horizon'),
    ('tent', 'dynamics_tent.py', 'Inverse words, a dyadic orbit and the invariant CDF'),
    ('rk4', 'lorenz_rk4_scratch.py', 'Vector RK4 for the Lorenz system from scratch'),
    ('lorenz', 'dynamics_lorenz.py', 'An adaptive DOP853 solution compared at two tolerances'),
    ('energy', 'dynamics_energy.py', 'Endpoint energies of forward and symplectic Euler'),
    ('products', 'dynamics_products.py', 'Ordered Jacobian products'),
    ('practice', 'dynamics_practice.py', 'Complete implementation solutions for the practice tasks'),
]
entries = {}
for key, filename, title in order:
    code = (root / filename).read_text(encoding='utf-8').replace('\r\n', '\n')
    expected = (root / (filename + '.stdout.txt')).read_text(encoding='utf-8').replace('\r\n', '\n').rstrip('\n')
    entries[key] = {'title': title, 'file': filename, 'language': 'python', 'code': code, 'expected': expected}
out = pathlib.Path('src/learn/data/dynamical-systems-reading-examples.js')
out.write_text('// Complete Python programmes and their recorded outputs for the Dynamical Systems lesson.\n'
               '// Generated from docs/teaching/math-foundations-reading-flow/dynamical-systems-theory-chaos/content-prepared/programmes-r3.\n'
               'export const dynamicalSystemsReadingExamples = ' + json.dumps(entries, indent=2, ensure_ascii=False) + ';\n',
               encoding='utf-8', newline='\n')
print('wrote', out, len(entries), 'programmes')
