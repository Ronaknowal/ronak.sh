"""An incremental Server-Sent Events parser that follows the WHATWG HTML algorithm.

Feed it bytes in whatever pieces the network delivers; it returns complete events.
Standard library only. Run this file to see it handle the cases that break naive parsers.
"""
import codecs
import re
from dataclasses import dataclass

LINE_END = re.compile(r"\r\n|\r|\n")


@dataclass
class Event:
    type: str
    data: str
    last_event_id: str


class SSEParser:
    def __init__(self):
        # One decoder for the whole stream: it keeps the bytes of a character
        # that a chunk boundary cut in half until the rest arrives.
        self._decoder = codecs.getincrementaldecoder("utf-8")(errors="replace")
        self._pending = ""        # text after the last line ending
        self._skip_lf = False     # the previous chunk ended in CR; a leading LF belongs to it
        self._started = False     # a byte-order mark is stripped only at the very start
        self._data = ""           # data buffer
        self._type = ""           # event type buffer
        self._id_buffer = ""      # last event ID buffer
        self.last_event_id = ""   # what a reconnect sends as Last-Event-ID
        self.retry_ms = None      # reconnection time set by a retry field

    def feed(self, chunk: bytes) -> list[Event]:
        return self._consume(self._decoder.decode(chunk))

    def close(self) -> None:
        # At end of stream an event without its blank line is discarded, not dispatched.
        self._consume(self._decoder.decode(b"", final=True))

    def _consume(self, text: str) -> list[Event]:
        if not text:
            return []
        if not self._started:
            self._started = True
            text = text.removeprefix("﻿")
        if self._skip_lf and text.startswith("\n"):
            text = text[1:]
        buf = self._pending + text
        self._skip_lf = buf.endswith("\r")
        events, start = [], 0
        for match in LINE_END.finditer(buf):
            events += self._line(buf[start:match.start()])
            start = match.end()
        self._pending = buf[start:]
        return events

    def _line(self, line: str) -> list[Event]:
        if line == "":
            return self._dispatch()
        if line.startswith(":"):
            return []                                  # a comment: ignored entirely
        name, colon, value = line.partition(":")
        if colon and value.startswith(" "):
            value = value[1:]                          # remove exactly one space
        if name == "data":
            self._data += value + "\n"
        elif name == "event":
            self._type = value
        elif name == "id" and "\0" not in value:
            self._id_buffer = value
        elif name == "retry" and value.isascii() and value.isdigit():
            self.retry_ms = int(value)
        return []                                      # unknown field names are ignored

    def _dispatch(self) -> list[Event]:
        self.last_event_id = self._id_buffer           # kept even if no event fires
        if self._data == "":
            self._type = ""
            return []                                  # nothing to deliver
        event = Event(self._type or "message", self._data[:-1], self.last_event_id)
        self._data, self._type = "", ""
        return [event]


def run(pieces: list[bytes]) -> list[Event]:
    parser = SSEParser()
    events = [event for piece in pieces for event in parser.feed(piece)]
    parser.close()
    return events


def naive_text(pieces: list[bytes]) -> list[str]:
    """What decoding each network chunk on its own produces."""
    return [piece.decode("utf-8", errors="replace") for piece in pieces]


if __name__ == "__main__":
    import sys
    sys.stdout.reconfigure(encoding="utf-8")       # Chinese text prints on any console
    word = "你好".encode()                              # e4 bd a0 e5 a5 bd
    body = b"data: " + word + b"\n\n"
    cut = len(b"data: ")
    for split in ([cut + 1, cut + 4], [cut + 2]):
        bounds = [0, *split, len(body)]
        pieces = [body[a:b] for a, b in zip(bounds, bounds[1:])]
        print("pieces:", " | ".join(p.hex(" ") for p in pieces))
        print("  decode each piece alone:", naive_text(pieces))
        print("  incremental parser:     ", run(pieces))

    cases = {
        "one space removed": [b"data:  there\n\n"],
        "two data lines": [b"data: line one\ndata: line two\n\n"],
        "CRLF, cut between CR and LF": [b"id: 7\r\ndata: hi\r", b"\n\r\n"],
        "comment only (keep-alive)": [b": keep-alive\n\n"],
        "retry and id, no data": [b"retry: 3000\nid: 41\n\n"],
        "named event": [b"event: done\ndata: {\"finish_reason\":\"stop\"}\n\n"],
        "unfinished at end of stream": [b"data: lost\n"],
    }
    for name, pieces in cases.items():
        parser = SSEParser()
        events = [e for p in pieces for e in parser.feed(p)]
        parser.close()
        print(f"{name}: {events} last_event_id={parser.last_event_id!r} retry_ms={parser.retry_ms}")
