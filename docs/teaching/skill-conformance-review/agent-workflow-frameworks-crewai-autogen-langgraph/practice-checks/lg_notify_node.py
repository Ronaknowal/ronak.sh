"""Variant: the notice moves into its own node between plan and approve (langgraph 1.0.9, InMemorySaver)."""
from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.types import interrupt, Command
from langgraph.checkpoint.memory import InMemorySaver
notices = []
class S(TypedDict, total=False):
    run_id: str
    approved: bool
def build(saver):
    g = StateGraph(S)
    g.add_node('plan', lambda s: {})
    def notify(s):
        notices.append(s['run_id']); return {}
    def approve(s):
        return {'approved': interrupt('review')}
    g.add_node('notify', notify); g.add_node('approve', approve); g.add_node('apply', lambda s: {})
    g.add_edge(START, 'plan'); g.add_edge('plan', 'notify'); g.add_edge('notify', 'approve')
    g.add_conditional_edges('approve', lambda s: 'apply' if s['approved'] else END); g.add_edge('apply', END)
    return g.compile(checkpointer=saver)
saver = InMemorySaver()
for tid, ok in (('ticket-1', True), ('ticket-2', False)):
    c = {'configurable': {'thread_id': tid}}
    build(saver).invoke({'run_id': tid}, c)
    build(saver).invoke(Command(resume=ok), c)
print('notices:', notices)
