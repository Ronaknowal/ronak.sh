"""Check that the rewritten practice tasks' setups and answers do not appear outside the practice section.

Run from the repository root:  python -B docs/teaching/skill-conformance-review/t-sne-umap-manifold-learning/check_practice_leaks.py

It searches the lesson body (everything except the practice section), every topic drawing and lab file,
and every public program and output file for each task's distinctive operands and answers. The lab
reach of each task is argued in the comments, because labs compute from their own fixed values:
- L1-L3 use only the seven-vertex U graph; L4/L5 have three candidates (task 10 needs four);
- L6 fixes A = 0 and B = 1 (task 11 needs a fixed pair at distance 2);
- L10 offers only the 300 saved digits (task 7 uses another collection);
- L11 fixes the recipe (2/3, 1/3) with neighbors 0 and 6 (task 14 needs neighbors 1 and 3 mapped to 4 and 10);
- L12 is the three-node chain with ends 0 and 3 (task 15 has four nodes);
- no lab computes Gram spectra, diffusion steps, density radii, Rips complexes or allocations.
"""
import pathlib, re, sys
sys.stdout.reconfigure(encoding='utf-8')
root = pathlib.Path('.')
topic = (root / 'src/learn/data/topics/t-sne-umap-manifold-learning.jsx').read_text(encoding='utf8')
start = topic.index('data-lesson-ending="practice"')
end = topic.index('</section>', start)
body = topic[:start] + topic[end:]
others = [p.read_text(encoding='utf8') for p in (root / 'src/learn/components/lesson-labs/manifold-reading-flow').glob('*.*') if p.suffix in ('.jsx', '.mjs', '.js', '.css')]
others += [p.read_text(encoding='utf8', errors='replace') for p in (root / 'public/learn-assets/manifold-learning').rglob('*') if p.is_file() and p.suffix in ('.py', '.txt', '.md')]
haystack = '\n'.join([body] + others)

checks = {
    7: ['clip 417', '1033', '1490', '1888', '1210', '5/8 = .625', 'R_8'],
    9: ['(16, 4)', '2.5/2', '(3, 0)'],
    10: ['(2, 2, 2, 5)', '2.465222', 'target perplexity 2.5', 'target 3.5'],
    11: ['13/44', '.295455', '44/65', '.676923', '(0, 2, 5)'],
    12: ['once per five', 'δ/25', 'delta/25', 'weight .2 '],
    13: ['18.105368', '1.772034', '2√889', '2.621360', '3.380205', '6.001565'],
    14: ['(2)(10) = 16', '(−1)(4)', 'positions 4 and 10'],
    15: ['(2, 0, 3, 7)', '= 29', 'sum is 58', 'ordered sum is 58'],
    16: ['(.5, 0, .5, 0)', '(0, .75, 0, .25)', 'four-stop'],
    17: ['6.4', '57.6', 'ln 9', '2.197225'],
    18: ['2 × 1 rectangle', '[2, √5)', '2.236068'],
    19: ['12.8 GB', '320 GB', '14.4 MB', '40,000'],
}
failures = 0
for task, needles in checks.items():
    for needle in needles:
        hits = [m.start() for m in re.finditer(r'(?<![\d.])' + re.escape(needle) + r'(?!\d)', haystack)]
        if hits:
            failures += 1
            context = haystack[max(0, hits[0] - 60):hits[0] + 60].replace('\n', ' ')
            print(f'task {task}: "{needle}" appears outside practice: …{context}…')
print('leak hits:', failures)
sys.exit(1 if failures else 0)
