"""Checking a streamed answer chunk by chunk for personal data.

Run: python streaming_guard.py   (standard library only)

Tokens here are whitespace-separated words, so the arithmetic is easy to follow; a real
tokenizer splits a phone number into more pieces, which makes boundary splits more likely.
"""
from pii_regex import find_pii

ANSWER = ("Thanks for waiting. Your blender left our Lisbon depot this morning and should "
          "reach you on Thursday. If the courier cannot find the door, they will ring the "
          "number on the delivery note, 415 555 0132, before leaving a card. You can also "
          "track the parcel from the Orders page at any time.")
TOKENS = ANSWER.split()
PII = [i for i, t in enumerate(TOKENS) if t.strip(",") in ("415", "555", "0132")]
RATE = 50        # tokens per second from the model (assumed)
CHECK = 0.05     # seconds per output check (assumed: one small classifier call)


def stream(chunk, context, stream_first):
    """Scan each chunk with `context` earlier tokens prepended. Return what the user saw."""
    shown = 0
    for n, start in enumerate(range(0, len(TOKENS), chunk), 1):
        piece = TOKENS[start:start + chunk]
        window = " ".join(TOKENS[max(0, start - context):start] + piece)
        if stream_first:
            shown = start + len(piece)          # the client already has these tokens
        if find_pii(window):
            return {"caught": n, "shown": shown, "checks": n}
        shown = start + len(piece)
    return {"caught": None, "shown": shown, "checks": n}


def first_token_delay(chunk, stream_first):
    """Extra wait before the first token appears, compared with no output check."""
    return (chunk - 1) / RATE + CHECK if not stream_first else 0.0


print(f"{len(TOKENS)} tokens; the phone number is tokens {PII[0] + 1}-{PII[-1] + 1}")
print("chunk ctx  stream_first  caught at check  tokens shown  number tokens shown  extra wait")
for chunk in [5, 8, 16]:
    for context in [0, 4]:
        for first in [True, False]:
            r = stream(chunk, context, first)
            leaked = sum(i < r["shown"] for i in PII)
            where = f"{r['caught']} of {-(-len(TOKENS) // chunk)}" if r["caught"] else "never"
            print(f"{chunk:5d} {context:3d}  {str(first):12s}  {where:>15s}  {r['shown']:12d}  "
                  f"{leaked:>12d} of {len(PII)}  {first_token_delay(chunk, first):8.2f} s")
