"""Practice 1 check: two workers interleave on one run of durable_workflow.py (Python 3.12.8, standard library)."""
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
sys.path.insert(0, r'C:/Personal Projects and files/Portfolio/Portfolio/public/learn-code/agent-workflow-frameworks-crewai-autogen-langgraph')
from durable_workflow import EffectStore, Workflow

def setup(d):
    e = EffectStore(Path(d) / 'e.sqlite')
    a = Workflow(Path(d) / 'r.sqlite', e)
    b = Workflow(Path(d) / 'r.sqlite', EffectStore(Path(d) / 'e.sqlite'))
    assert a.advance('ticket-9')['stage'] == 'awaiting_approval'
    return e, a, b

# The steps advance() performs, split so they can interleave.
def decide(state, approval):
    return {**state, 'stage': 'ready' if approval else 'rejected'}

for order in ('A writes first', 'B finishes first'):
    with TemporaryDirectory() as d:
        e, A, B = setup(d)
        sa, sb = A.load('ticket-9'), B.load('ticket-9')          # both read awaiting_approval
        ra, rb = decide(sa, False), decide(sb, True)
        if order == 'A writes first':
            A.save('ticket-9', ra)
            B.save('ticket-9', rb)
            receipt = B.effects.apply('ticket-9:apply:v1', rb['proposal'])
            B.save('ticket-9', {**rb, 'stage': 'complete', 'receipt': receipt})
        else:
            B.save('ticket-9', rb)
            receipt = B.effects.apply('ticket-9:apply:v1', rb['proposal'])
            B.save('ticket-9', {**rb, 'stage': 'complete', 'receipt': receipt})
            A.save('ticket-9', ra)
        final = A.load('ticket-9')
        print(order, '-> stage', final['stage'], '| receipt' if 'receipt' in final else '| no receipt', '| counter', e.value())
