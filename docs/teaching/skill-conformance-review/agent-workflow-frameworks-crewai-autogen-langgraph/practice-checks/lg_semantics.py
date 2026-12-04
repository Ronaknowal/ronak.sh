"""Check the LangGraph behaviour the lesson's drawing and practice 3 rely on.

Local environment: langgraph 1.0.9 with InMemorySaver (the SQLite saver is not
installed here). The graph is the lesson's langgraph_workflow.py graph, plus a
counter of how often each node body starts and a 'notice' sent before interrupt.
"""
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from typing import TypedDict

sys.path.insert(0, r'C:/Personal Projects and files/Portfolio/Portfolio/public/learn-code/agent-workflow-frameworks-crewai-autogen-langgraph')
from langgraph.graph import StateGraph, START, END
from langgraph.types import interrupt, Command
from langgraph.checkpoint.memory import InMemorySaver
from durable_workflow import EffectStore, validate_proposal, validate_identity

starts = {'plan': 0, 'approve': 0, 'apply': 0}
notices = []


class State(TypedDict, total=False):
    run_id: str
    proposal: dict
    approved: bool
    receipt: dict


def build(saver, effects, crash=False):
    def plan(state):
        starts['plan'] += 1
        validate_identity(state['run_id'])
        return {'proposal': validate_proposal({'tool': 'increment_counter', 'amount': 1})}

    def approve(state):
        starts['approve'] += 1
        notices.append(state['run_id'])  # the practice's notice, before interrupt
        decision = interrupt({'review_proposal': state['proposal']})
        if type(decision) is not bool:
            raise ValueError('boolean')
        return {'approved': decision}

    def apply(state):
        starts['apply'] += 1
        receipt = effects.apply(state['run_id'] + ':apply:v1', state['proposal'])
        if crash:
            raise RuntimeError('Simulated crash after tool commit')
        return {'receipt': receipt}

    g = StateGraph(State)
    g.add_node('plan', plan); g.add_node('approve', approve); g.add_node('apply', apply)
    g.add_edge(START, 'plan'); g.add_edge('plan', 'approve')
    g.add_conditional_edges('approve', lambda s: 'apply' if s['approved'] else END)
    g.add_edge('apply', END)
    return g.compile(checkpointer=saver)


with TemporaryDirectory() as d:
    effects = EffectStore(Path(d) / 'effects.sqlite')
    saver = InMemorySaver()
    config = {'configurable': {'thread_id': 'ticket-1'}, 'recursion_limit': 12}
    paused = build(saver, effects).invoke({'run_id': 'ticket-1'}, config)
    print('session 1: interrupt' if paused.get('__interrupt__') else 'no interrupt', dict(starts), 'counter', effects.value())
    g1 = build(saver, effects)
    print('  next after session 1:', g1.get_state(config).next)
    try:
        build(saver, effects, crash=True).invoke(Command(resume=True), config)
    except RuntimeError as e:
        print('session 2 raised:', e)
    snap = build(saver, effects).get_state(config)
    print('  after session 2:', dict(starts), 'counter', effects.value(), 'next', snap.next, 'approved', snap.values.get('approved'))
    result = build(saver, effects).invoke(None, config)
    print('session 3:', dict(starts), 'counter', effects.value(), 'receipt', result.get('receipt'))
    rc = {'configurable': {'thread_id': 'ticket-2'}}
    g = build(saver, effects)
    g.invoke({'run_id': 'ticket-2'}, rc)
    rej = g.invoke(Command(resume=False), rc)
    print('ticket-2:', dict(starts), 'counter', effects.value(), 'approved', rej.get('approved'), 'receipt' in rej)
    print('notices:', notices)
