"""Project reading-flow-manuscript-r2.md into the reader lesson DivergenceReadingLesson.jsx.

The manuscript stays the editable content source; this script makes a mechanical,
repeatable projection. Programme blocks become RemoteCodeBlocks that load the exact
public files, after checking that each displayed block equals that file's bytes.

Run from the application root: python -B <this file>
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SOURCE = HERE / 'reading-flow-manuscript-r2.md'
TARGET = ROOT / 'src/learn/components/lesson-labs/DivergenceReadingLesson.jsx'
ASSETS = ROOT / 'public/learn-assets/divergences'
ASSET_URL = '/learn-assets/divergences/'

problems = []


def js(text):
    return json.dumps(text, ensure_ascii=False)


def inline(text):
    """Convert links, bold, code spans and sub/superscripts to JSX children."""
    out, pos = [], 0
    pattern = re.compile(r'\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|<(sub|sup)>(.+?)</\5>')
    for match in pattern.finditer(text):
        if match.start() > pos:
            out.append('{' + js(text[pos:match.start()]) + '}')
        if match.group(1) is not None:
            out.append('<a href={' + js(match.group(2)) + '}>' + inline(match.group(1)) + '</a>')
        elif match.group(3) is not None:
            out.append('<strong>' + inline(match.group(3)) + '</strong>')
        elif match.group(4) is not None:
            out.append('<code>{' + js(match.group(4)) + '}</code>')
        else:
            out.append(f'<{match.group(5)}>' + inline(match.group(6)) + f'</{match.group(5)}>')
        pos = match.end()
    if pos < len(text):
        out.append('{' + js(text[pos:]) + '}')
    return ''.join(out) or '{""}'


def table(lines, caption):
    rows = [[c.strip() for c in line.strip().strip('|').split('|')] for line in lines]
    headers, body = rows[0], rows[2:]
    head = ', '.join('<>' + inline(h) + '</>' for h in headers)
    rows_js = ', '.join('[' + ', '.join('<>' + inline(c) + '</>' for c in row) + ']' for row in body)
    return f'<NeuralTable caption={{{js(caption)}}} headers={{[{head}]}} rows={{[{rows_js}]}} />'


def check_programme(name, code, output=False):
    path = ASSETS / (name + ('.stdout.txt' if output else ''))
    if not path.exists():
        problems.append(f'missing file {path.name}')
        return
    actual = path.read_text(encoding='utf-8').rstrip('\n')
    if actual != code.rstrip('\n'):
        problems.append(f'displayed block differs from {path.name}')


def convert(markdown):
    lines = markdown.splitlines()
    out, i = [], 0
    paragraph = []
    opening_roles = ['summary', 'prerequisites', 'route']
    in_opening = True
    current_file = None
    pending_caption = None
    section_open = None  # closing tag for an ending section
    practice_mode = False
    details_open = False  # a practice solution stays disclosed until the next heading

    def close_details():
        nonlocal details_open
        if details_open:
            out.append('</details>')
            details_open = False

    def flush():
        nonlocal paragraph, in_opening, details_open
        if not paragraph:
            return
        text = ' '.join(paragraph).strip()
        paragraph = []
        if in_opening and opening_roles:
            out.append(f'<Prose opening="{opening_roles.pop(0)}">{inline(text)}</Prose>')
            return
        hint = re.match(r'\*\*(Hint|Solution)\.\*\*\s*(.*)', text)
        if hint:
            label = 'Hint' if hint.group(1) == 'Hint' else 'Show solution'
            if practice_mode and hint.group(1) == 'Solution':
                # Later paragraphs, programmes and outputs of this task belong to its solution.
                close_details()
                out.append(f'<details><summary>{label}</summary><Prose>{inline(hint.group(2))}</Prose>')
                details_open = True
                return
            out.append(f'<details><summary>{label}</summary><Prose>{inline(hint.group(2))}</Prose></details>')
            return
        out.append(f'<Prose>{inline(text)}</Prose>')

    def close_section():
        nonlocal section_open
        if section_open:
            out.append(section_open)
            section_open = None

    while i < len(lines):
        line = lines[i]
        if line.startswith('# '):
            i += 1
            continue
        if line.startswith('## '):
            flush()
            close_details()
            in_opening = False
            title = line[3:].strip()
            close_section()
            if title.startswith('10. '):
                out.append('<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">')
                section_open = '</section>'
                practice_mode = True
            elif title == 'Further learning':
                out.append('<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning" data-lesson-resource-list="">')
                section_open = '</section>'
            elif title == 'Technical references':
                out.append('<section className="lesson-ending lesson-ending--references" data-lesson-ending="references" data-lesson-resource-list="">')
                section_open = '</section>'
            elif title == 'Readiness and next steps':
                out.append('<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">')
                section_open = '</section>'
            out.append(f'<H2>{{{js(title)}}}</H2>')
            i += 1
            continue
        if line.startswith('### '):
            flush()
            close_details()
            out.append(f'<H3>{{{js(line[4:].strip())}}}</H3>')
            i += 1
            continue
        drawing = re.fullmatch(r'\[\[(D\d\d)\]\]', line.strip())
        if drawing:
            flush()
            out.append(f'<Drawing id="{drawing.group(1)}" />')
            i += 1
            continue
        if line.startswith('$$'):
            flush()
            block = [line[2:]]
            if not (line.endswith('$$') and len(line) > 4):
                i += 1
                while not lines[i].rstrip().endswith('$$'):
                    block.append(lines[i])
                    i += 1
                block.append(lines[i].rstrip()[:-2])
            else:
                block = [line[2:-2]]
            tex = '\n'.join(block).strip()
            out.append('<div className="neural-equation" role="region" aria-label="Mathematical expression; scroll horizontally if needed" tabIndex={0}><MathBlock>{' + js(tex) + '}</MathBlock></div>')
            i += 1
            continue
        disclosure = re.fullmatch(r'Disclosure: (.+)', line.strip())
        if disclosure:
            flush()
            if not practice_mode:
                problems.append('Disclosure: is reserved for practice material')
            close_details()
            out.append(f'<details><summary>{{{js(disclosure.group(1))}}}</summary>')
            details_open = True
            i += 1
            continue
        caption_line = re.fullmatch(r'Table: (.+)', line.strip())
        if caption_line:
            flush()
            pending_caption = caption_line.group(1)
            i += 1
            continue
        file_line = re.fullmatch(r'File: `([^`]+)`', line.strip())
        if file_line:
            flush()
            current_file = file_line.group(1)
            i += 1
            continue
        if line.strip() == 'Recorded output:':
            flush()
            i += 1
            continue
        if line.startswith('```'):
            flush()
            language = line[3:].strip()
            i += 1
            block = []
            while not lines[i].startswith('```'):
                block.append(lines[i])
                i += 1
            code = '\n'.join(block)
            if current_file is None:
                problems.append('code block without a File: line')
            elif language == 'python':
                check_programme(current_file, code)
                out.append(f'<Payload file={{{js(current_file)}}} />')
            else:
                check_programme(current_file, code, output=True)
                out.append(f'<Payload file={{{js(current_file + ".stdout.txt")}}} output />')
                current_file = None
            i += 1
            continue
        if line.startswith('|'):
            flush()
            block = []
            while i < len(lines) and lines[i].startswith('|'):
                block.append(lines[i])
                i += 1
            if pending_caption is None:
                problems.append('table without a "Table:" caption line: ' + block[0][:60])
            out.append(table(block, pending_caption or 'Table'))
            pending_caption = None
            continue
        if line.startswith('- '):
            flush()
            items = []
            while i < len(lines) and lines[i].startswith('- '):
                items.append('<li>' + inline(lines[i][2:].strip()) + '</li>')
                i += 1
            out.append('<ul>' + ''.join(items) + '</ul>')
            continue
        if not line.strip():
            flush()
            i += 1
            continue
        paragraph.append(line.strip())
        i += 1
    flush()
    close_details()
    close_section()
    return '\n\n'.join(out)


def rendered_paragraphs(body):
    """Learner-visible text of each generated paragraph, list item and table caption."""
    pieces = re.findall(r'<Prose[^>]*>(.*?)</Prose>|<li>(.*?)</li>|caption=\{("(?:[^"\\]|\\.)*")\}', body, flags=re.S)
    out = []
    for prose, item, caption in pieces:
        if caption:
            out.append(json.loads(caption))
            continue
        strings = re.findall(r'\{("(?:[^"\\]|\\.)*")\}', prose or item)
        out.append(''.join(json.loads(s) for s in strings))
    return out


def repeated_sentences(paragraphs):
    """Sentences of eight or more words that a reader would meet twice."""
    seen, repeats = set(), set()
    for paragraph in paragraphs:
        for sentence in re.split(r'(?<=[.!?])\s+', paragraph):
            words = sentence.split()
            if len(words) < 8:
                continue
            key = ' '.join(words)
            if key in seen:
                repeats.add(key[:80])
            seen.add(key)
    return sorted(repeats)


HEADER = '''// Generated by docs/teaching/math-foundations-reading-flow/f-divergences-integral-probability-metrics/convert-manuscript-r2.py
// from reading-flow-manuscript-r2.md. Edit the manuscript and rerun the script.
import { Prose, H2, H3 } from '../content';
import { MathBlock } from '../content/Math.jsx';
import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { NeuralTable } from './NeuralLessonElements.jsx';
import Drawing from './DivergenceReadingDrawings.jsx';
import { DivergenceStudy } from './DivergenceReadingElements.jsx';
import './lesson-flow.css';
import './divergence-reading.css';

function Payload({ file, output = false }) {
  return <section className="fd-programme" data-payload={file}><RemoteCodeBlock source={'%s' + file} filename={file} language={output ? 'output' : 'python'} /></section>;
}

export default function DivergenceReadingLesson() {
  return <DivergenceStudy><div className="lesson-pilot lesson-flow divergence-reading">
''' % ASSET_URL

FOOTER = '''
</div></DivergenceStudy>;
}
'''

markdown = SOURCE.read_text(encoding='utf-8')
body = convert(markdown)
problems.extend('repeated sentence: ' + s for s in repeated_sentences(rendered_paragraphs(body)))
if problems:
    sys.exit('Projection stopped:\n' + '\n'.join(problems))
TARGET.write_text(HEADER + body + FOOTER, encoding='utf-8')
print('wrote', TARGET.relative_to(ROOT), len(body), 'characters;', body.count('<Drawing'), 'drawings;', body.count('<Payload'), 'programme panels')
