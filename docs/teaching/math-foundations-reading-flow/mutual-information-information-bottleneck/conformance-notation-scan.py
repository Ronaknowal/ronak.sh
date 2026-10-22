"""Source-level scan for raw sub/superscript notation in learner text of the
Mutual Information lesson (skill failure mode 18). Run with python -B from the
repository root. Equations and inline <InlineMath>/<code> spans are exempt;
everything else in a JS string literal is learner text or an SVG label."""
import re, sys, pathlib
root = pathlib.Path(__file__).resolve().parents[4]
lab = root / 'src/learn/components/lesson-labs'
files = ['InformationReadingLesson.jsx', 'InformationFiniteDrawings.jsx', 'InformationBottleneckDrawings.jsx',
         'InformationVariationalDrawings.jsx', 'InformationEstimationDrawings.jsx', 'InformationDrawingKit.jsx']
literal = re.compile(r'"(?:[^"\\\n]|\\.)*"|\'(?:[^\'\\\n]|\\.)*\'|`[^`]*`')
raw = re.compile(r'[A-Za-zα-ωΣ)]_[A-Za-z{(α-ω0-9]|\^[(\-−0-9A-Za-z{]')
skip = re.compile(r'<(Equation|InlineMath|code)>')
found = []
for name in files:
    for n, line in enumerate((lab / name).read_text(encoding='utf8').split('\n'), 1):
        # drop exempt spans
        cleaned = re.sub(r'<(Equation|InlineMath|code)>\{(?:"(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\')\}</\1>', '', line)
        for m in literal.finditer(cleaned):
            t = m.group(0)
            if 'learn-assets' in t or 'http' in t or t.startswith(("'ir-", '"ir-')):
                continue
            # identifiers in code-ish literals (keys, classnames) are not learner text
            if re.fullmatch(r'["\'`][a-z0-9\-./#:]*["\'`]', t):
                continue
            # file names and Python/scikit-learn identifiers (snake_case words) are code, not notation
            t = re.sub(r'\b[a-z][a-z0-9]+(?:_[a-z0-9]+)+(?:\.py|\.csv|\.txt)?\b', '', t)
            # bit-twiddling template expressions such as ${a^b} are code
            t = re.sub(r'\$\{[^}]*\}', '', t)
            if raw.search(t):
                found.append(f'{name}:{n}: {t[:140]}')
print('\n'.join(found) if found else 'no raw sub/superscript notation in learner literals')
sys.exit(1 if found else 0)
