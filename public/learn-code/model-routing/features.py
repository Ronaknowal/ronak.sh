"""Turn a prompt into the four router features, then apply the three routing rules.

The rules read features, not raw text, so each pattern is written and tested once.
A code check must look for code (a fenced block or a code keyword at the start of a
line), not for any bracket: "print('hello')" inside a sentence is not a reason to
pay for the large model, and a bare "(" matches almost every prompt.

Run:  python features.py
"""
import math
import re

CODE = re.compile(r"```|^\s*(def|class|import|from|function|SELECT|#include)\b", re.MULTILINE)
REASONING = re.compile(r"\b(prove|derive|step by step|why does|explain why|compare|trade-?offs?)\b", re.IGNORECASE)


def count_tokens(text):
    """A rough token count: about four characters per token for English text."""
    return max(1, math.ceil(len(text) / 4))


def features(text):
    return {
        "prompt_tokens": count_tokens(text),
        "has_code": int(bool(CODE.search(text))),
        "reasoning_words": min(3, len(REASONING.findall(text))),
        "questions": max(1, min(3, text.count("?"))),
    }


def route(f):
    """The rules from learned_router.rule_says_large, returned as a model name and a reason."""
    if f["has_code"]:
        return "large", "contains code"
    if f["reasoning_words"] >= 2:
        return "large", "two or more reasoning phrases"
    if f["prompt_tokens"] >= 1500:
        return "large", "prompt of 1,500 tokens or more"
    return "small", "no rule fired"


EXAMPLES = [
    "What does print('hello') do in Python?",
    "Summarize this function:\n```python\ndef area(r):\n    return 3.14159 * r * r\n```",
    "Explain why the sum of two odd numbers is even, then prove it step by step.",
    "Translate 'good morning' into French.",
]

if __name__ == "__main__":
    for text in EXAMPLES:
        f = features(text)
        model, reason = route(f)
        first_line = text.splitlines()[0]
        print(f"{first_line[:46]:46s} -> {model:5s} ({reason}); {f}")
