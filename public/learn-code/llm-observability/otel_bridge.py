"""The traced request with the OpenTelemetry SDK (pip install opentelemetry-sdk).

The SDK creates the IDs, keeps the current span in a context, and its propagator writes and
reads the W3C traceparent header. Attribute names follow the OpenTelemetry GenAI semantic
conventions, whose status is Development: names can still change between releases.
Spans are printed to the console as JSON when they end.
"""
from opentelemetry import propagate, trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import ConsoleSpanExporter, SimpleSpanProcessor

provider = TracerProvider()
provider.add_span_processor(SimpleSpanProcessor(ConsoleSpanExporter()))
trace.set_tracer_provider(provider)
tracer = trace.get_tracer("chat-gateway")


def engine(headers):
    """Runs in the engine process: continue the trace from the incoming headers."""
    parent = propagate.extract(headers)
    with tracer.start_as_current_span("engine request", context=parent, kind=trace.SpanKind.SERVER):
        with tracer.start_as_current_span("prefill"):
            pass
        with tracer.start_as_current_span("decode") as decode:
            decode.set_attribute("tokens", 191)


with tracer.start_as_current_span("POST /v1/chat", kind=trace.SpanKind.SERVER) as root:
    with tracer.start_as_current_span("chat assistant-small", kind=trace.SpanKind.CLIENT) as call:
        call.set_attribute("gen_ai.operation.name", "chat")
        call.set_attribute("gen_ai.provider.name", "self-hosted")
        call.set_attribute("gen_ai.request.model", "assistant-small")
        headers = {}
        propagate.inject(headers)  # adds "traceparent": "00-<trace id>-<this span's id>-01"
        print("sent:", headers)
        engine(headers)
        call.set_attribute("gen_ai.usage.input_tokens", 2140)
        call.set_attribute("gen_ai.usage.output_tokens", 191)
        call.set_attribute("gen_ai.response.finish_reasons", ["stop"])
    message = {}
    propagate.inject(message)  # the evaluation queue carries the root span's context

with tracer.start_as_current_span("evaluate answer", context=propagate.extract(message)):
    pass
