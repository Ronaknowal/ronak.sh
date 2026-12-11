"""One chat request traced through a serving system, with a tracer written from scratch.

A trace is a tree of spans. Every span carries the trace ID it belongs to, its own span ID
and the span ID of its parent. When work crosses a process or a queue, the caller writes a
W3C `traceparent` header (version-traceid-parentid-flags) and the callee continues the same
trace from it. Times come from a fixed script of events, so every run prints the same trace.
"""
import json
import random

RNG = random.Random(2026)


def new_trace_id():
    return f"{RNG.getrandbits(128):032x}"  # 16 bytes, 32 hex characters


def new_span_id():
    return f"{RNG.getrandbits(64):016x}"  # 8 bytes, 16 hex characters


class Span:
    def __init__(self, tracer, name, trace_id, parent_id, start, attributes=None):
        self.tracer, self.name = tracer, name
        self.trace_id, self.span_id, self.parent_id = trace_id, new_span_id(), parent_id
        self.start, self.end = start, None
        self.attributes = dict(attributes or {})

    def child(self, name, start, attributes=None):
        return self.tracer.start(name, start, parent=self, attributes=attributes)

    def finish(self, end):
        self.end = end
        self.tracer.finished.append(self)
        return self

    def traceparent(self, sampled=True):
        return f"00-{self.trace_id}-{self.span_id}-{'01' if sampled else '00'}"


class Tracer:
    def __init__(self):
        self.finished = []

    def start(self, name, start, parent=None, attributes=None):
        trace_id = parent.trace_id if parent else new_trace_id()
        return Span(self, name, trace_id, parent.span_id if parent else None, start, attributes)

    def continue_from(self, header, name, start, attributes=None):
        """Start a span in another process from a traceparent header."""
        version, trace_id, parent_id, flags = header.split("-")
        assert version == "00" and len(trace_id) == 32 and len(parent_id) == 16
        return Span(self, name, trace_id, parent_id, start, attributes)


def inference(gateway, tracer, model, start, queue_ms, prefill_ms, out_tokens, tpot_ms, prompt_tokens, finish):
    """The gateway's client span for one model call, and the engine's spans inside it."""
    call = gateway.child(f"chat {model}", start, {
        "gen_ai.operation.name": "chat", "gen_ai.provider.name": "self-hosted",
        "gen_ai.request.model": model, "gen_ai.usage.input_tokens": prompt_tokens})
    header = call.traceparent()  # sent with the HTTP request to the engine
    engine = tracer.continue_from(header, "engine request", start + 1)
    t = start + 1
    engine.child("queue", t).finish(t + queue_ms)
    t += queue_ms
    engine.child("prefill", t, {"tokens": prompt_tokens}).finish(t + prefill_ms)
    t += prefill_ms  # the first output token is produced at the end of prefill
    first_token = t
    decode_ms = round((out_tokens - 1) * tpot_ms)
    engine.child("decode", t, {"tokens": out_tokens}).finish(t + decode_ms)
    t += decode_ms
    engine.finish(t)
    call.attributes.update({"gen_ai.usage.output_tokens": out_tokens, "gen_ai.response.finish_reasons": [finish]})
    call.finish(t + 1)
    return call, header, first_token, t + 1


tracer = Tracer()
root = tracer.start("POST /v1/chat", 0, attributes={"http.route": "/v1/chat"})
root.child("route model", 3).finish(8)
call1, header1, ttft1, t = inference(root, tracer, "assistant-small", 10, 180, 130, 41, 14.5, 1850, "tool_calls")
tool = root.child("execute_tool search_orders", t + 4, {"gen_ai.tool.name": "search_orders"}).finish(t + 239)
call2, header2, ttft2, t = inference(root, tracer, "assistant-small", tool.end + 5, 15, 80, 191, 6.0, 2140, "stop")
root.child("output filter", t + 4).finish(t + 59)
root.finish(t + 63)
# After the answer is sent, a sample of requests is put on a queue for evaluation.
# The message carries the traceparent, so the evaluation joins the same trace later.
message = {"request_id": "req-7f3a", "traceparent": root.traceparent()}
evaluation = tracer.continue_from(message["traceparent"], "evaluate answer", root.end + 640)
evaluation.finish(evaluation.start + 1250)

spans = sorted(tracer.finished, key=lambda s: (s.start, -s.end))
by_id = {s.span_id: s for s in spans}
print(f"trace_id {root.trace_id}")
print(f"{'span':28s} {'span_id':16s}  {'parent':16s} {'start':>6s} {'end':>6s} {'ms':>6s}")
for s in spans:
    depth, p = 0, s.parent_id
    while p in by_id:
        depth, p = depth + 1, by_id[p].parent_id
    name = "  " * depth + s.name
    print(f"{name:28s} {s.span_id}  {(s.parent_id or '-'):16s} {s.start:6d} {s.end:6d} {s.end - s.start:6d}")
print()
print("traceparent sent to the engine (second call):", header2)
print("traceparent carried on the evaluation queue:  ", message["traceparent"])
print("every span has the same trace_id:", all(s.trace_id == root.trace_id for s in spans))
print()
for label, call, first in (("first call", call1, ttft1), ("second call", call2, ttft2)):
    out = call.attributes["gen_ai.usage.output_tokens"]
    ttft = first - call.start
    tpot = (call.end - call.start - ttft) / (out - 1)
    print(f"{label}: engine TTFT {ttft} ms, TPOT {tpot:.1f} ms over {out} tokens, finish {call.attributes['gen_ai.response.finish_reasons']}")
print(f"user waits {ttft2} ms for the first visible token and {root.end} ms for the whole answer")
print()
log = {"ts_ms": call2.end, "level": "info", "event": "model_call_done", "trace_id": call2.trace_id,
       "span_id": call2.span_id, "model": "assistant-small", "input_tokens": 2140, "output_tokens": 191,
       "finish_reason": "stop"}
print("log line:", json.dumps(log))
print("its span:", by_id[log["span_id"]].name)
