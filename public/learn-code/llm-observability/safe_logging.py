"""Structured request logs with trace IDs, redaction before writing, and sampled content.

Every request gets a metadata record (model, tokens, latency, finish reason, trace and span
IDs). The prompt and answer text are added only for a sampled share of requests, chosen
from the trace ID so that the sampled log lines and the sampled traces are the same
requests. Text is redacted before it is written and capped in length. The patterns here are
a small placeholder for a real PII detector, not a complete one.
"""
import json
import re

CAP = 2048  # characters of prompt or answer text kept per record

EMAIL = re.compile(r"[\w.+-]+@[\w-]+(\.[\w-]+)+")
PHONE = re.compile(r"(?<!\d)(\+?\d[\d ().-]{7,}\d)(?!\d)")
CARD = re.compile(r"(?<!\d)(\d[ -]?){12,18}\d(?!\d)")
API_KEY = re.compile(r"\b(sk|key|token)[-_][A-Za-z0-9]{16,}\b")


def luhn_ok(digits):
    total, double = 0, False
    for d in reversed(digits):
        n = int(d) * (2 if double else 1)
        total += n - 9 if n > 9 else n
        double = not double
    return total % 10 == 0


def redact(text):
    found = []

    def card(m):
        digits = re.sub(r"\D", "", m.group(0))
        if luhn_ok(digits):
            found.append("card")
            return "[CARD]"
        return m.group(0)

    text = CARD.sub(card, text)
    for name, pattern in (("email", EMAIL), ("key", API_KEY), ("phone", PHONE)):
        text, n = pattern.subn(f"[{name.upper()}]", text)
        found += [name] * n
    return text, found


def content_sampled(trace_id, rate):
    return int(trace_id[-16:], 16) < rate * 2**64


def record(meta, prompt, answer, rate):
    rec = dict(meta)
    if content_sampled(meta["trace_id"], rate):
        p, f1 = redact(prompt)
        a, f2 = redact(answer)
        rec["prompt"] = p[:CAP] + ("…[truncated]" if len(p) > CAP else "")
        rec["answer"] = a[:CAP] + ("…[truncated]" if len(a) > CAP else "")
        rec["redacted"] = sorted(set(f1 + f2))
    return rec


if __name__ == "__main__":
    requests = [
        ({"trace_id": "5b8aa5a2d2c872e8321cf37308d69df2", "span_id": "051581bf3cb55c13", "model": "assistant-small",
          "input_tokens": 412, "output_tokens": 96, "ttft_ms": 184, "finish_reason": "stop"},
         "My card 4111 1111 1111 1111 was charged twice, email me at dana.k@example.com",
         "Sorry about that. I have opened a refund request; you will hear from us at your email."),
        ({"trace_id": "4bf92f3577b34da6a3ce929d0e0e4736", "span_id": "00f067aa0ba902b7", "model": "assistant-small",
          "input_tokens": 77, "output_tokens": 30, "ttft_ms": 95, "finish_reason": "stop"},
         "What are your opening hours?", "We are open 9:00 to 17:00, Monday to Friday."),
        ({"trace_id": "a3ce929d0e0e47364bf92f3577b34da6", "span_id": "53995c3f42cd8ad8", "model": "assistant-small",
          "input_tokens": 230, "output_tokens": 61, "ttft_ms": 140, "finish_reason": "stop"},
         "Call me on +44 20 7946 0958, order 1234 5678 9012 3456, my key is sk-A1b2C3d4E5f6G7h8J9",
         "I can't use account keys in chat. I have noted order 1234 5678 9012 3456 and will call you."),
    ]
    for meta, prompt, answer in requests:
        tid = meta["trace_id"]
        print(f"trace {tid}: position {int(tid[-16:], 16) / 2**64:.3f}, content kept at 50%: {content_sampled(tid, 0.5)}")
        print("  " + json.dumps(record(meta, prompt, answer, 0.5), ensure_ascii=False))
    print()
    for qps, rate, size in ((200, 0.02, 2000), (500, 0.20, 8000)):
        b = qps * rate * size * 86_400
        print(f"{qps} req/s x {rate:.0%} sampled x {size:,} bytes x 86,400 s = {b / 1e9:.2f} GB/day")
