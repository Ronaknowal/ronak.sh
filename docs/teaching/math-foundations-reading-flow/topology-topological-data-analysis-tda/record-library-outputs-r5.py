"""Execute the three GUDHI library programmes and record their exact output.

Run with a Python that has numpy==2.3.5, scikit-learn==1.7.2 and gudhi==3.13.0
(an isolated environment outside the repository):
    python -B record-library-outputs-r5.py
Writes src/learn/data/topology-reading-outputs.js, which the lesson displays.
"""
import json
import pathlib
import platform
import subprocess
import sys

sys.dont_write_bytecode = True
ROOT = pathlib.Path(__file__).resolve().parents[4]
ASSETS = ROOT / 'public/learn-assets/topology-tda'
PROGRAMS = {
    'digitsOutput': 'digits_cubical.py',
    'outlierOutput': 'outlier_dtm.py',
    'imageOutput': 'persistence_image_contrast.py',
}

lines = ['// Exact stdout of the GUDHI programmes in public/learn-assets/topology-tda/,',
         f'// recorded by docs/teaching/math-foundations-reading-flow/topology-topological-data-analysis-tda/record-library-outputs-r5.py',
         f'// with Python {platform.python_version()}. Do not edit by hand; rerun the recorder.']
for name, program in PROGRAMS.items():
    result = subprocess.run([sys.executable, '-B', str(ASSETS / program)], capture_output=True, text=True,
                            check=True, cwd=pathlib.Path.home())
    lines.append(f'export const {name} = {json.dumps(result.stdout.rstrip())};')
(ROOT / 'src/learn/data/topology-reading-outputs.js').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print('recorded', ', '.join(PROGRAMS.values()))
