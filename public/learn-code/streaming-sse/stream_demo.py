"""Four runs against stream_server.py over real local sockets.

1. Measure TTFT and the gaps between events at the client.
2. Drop the connection, reconnect with Last-Event-ID and continue without repeats.
3. Close the connection for good: the server cancels the generation.
4. A reader that stops reading: the send buffer fills, the server closes that
   connection, and the reader resumes from its last id.
Times are wall-clock milliseconds from one run; they vary a little between runs.
"""
import asyncio
import socket
import statistics
import sys
import time

from sse_parser import SSEParser
from stream_server import ANSWER, StreamServer


async def read_stream(port, gid, t0, last_id=None, stop_after=None, stall_after=None,
                      stall_for=0.0, rcvbuf=None, quiet=False):
    sock = socket.socket()
    if rcvbuf:
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_RCVBUF, rcvbuf)
    sock.connect(("127.0.0.1", port))
    reader, writer = await asyncio.open_connection(sock=sock)
    extra = f"Last-Event-ID: {last_id}\r\n" if last_id else ""
    writer.write(f"GET /generations/{gid}/events HTTP/1.1\r\nHost: localhost\r\n"
                 f"Accept: text/event-stream\r\n{extra}\r\n".encode())
    sent = time.perf_counter()
    await reader.readuntil(b"\r\n\r\n")                        # status line and headers
    parser, arrivals, text = SSEParser(), [], []
    while True:
        chunk = await reader.read(65536)
        if not chunk:
            break
        for event in parser.feed(chunk):
            now = time.perf_counter()
            arrivals.append(now)
            text.append(event.data)
            if not quiet:
                print(f"{(now - t0) * 1000:7.0f} ms  client: id {event.last_event_id:<6} "
                      f"{event.type:<8} {event.data}")
            if stop_after and len(arrivals) == stop_after:
                writer.close()
                return sent, arrivals, parser.last_event_id
        if stall_after and len(arrivals) >= stall_after:
            stall_after = None
            print(f"{(time.perf_counter() - t0) * 1000:7.0f} ms  client: stops reading "
                  f"for {stall_for} s after {len(arrivals)} events")
            await asyncio.sleep(stall_for)                     # a frozen tab or a phone in a tunnel
    writer.close()
    return sent, arrivals, parser.last_event_id


async def measured():
    print("== 1. one stream, measured at the client")
    server = StreamServer()
    port = await server.start()
    sent, arrivals, _ = await read_stream(port, "g1", server.t0)
    tokens = arrivals[:-1]                                     # the last event is 'done'
    gaps = [(b - a) * 1000 for a, b in zip(tokens, tokens[1:])]
    print(f"TTFT {(tokens[0] - sent) * 1000:.0f} ms; {len(gaps)} gaps between tokens: "
          f"median {statistics.median(gaps):.1f} ms, largest {max(gaps):.1f} ms; "
          f"last token at {(tokens[-1] - sent) * 1000:.0f} ms")
    server.server.close()


async def resume():
    print("\n== 2. drop after event 5, reconnect with Last-Event-ID")
    server = StreamServer(grace=1.0)
    port = await server.start()
    _, first, last_id = await read_stream(port, "g2", server.t0, stop_after=5)
    print(f"{server.stamp()}  client: connection lost; last id {last_id}")
    await asyncio.sleep(0.2)
    _, second, _ = await read_stream(port, "g2", server.t0, last_id=last_id)
    gen = server.generations["g2"]
    print(f"events received: {len(first)} + {len(second)}; the server generated "
          f"{len(gen.events) - 1} tokens once for {len(ANSWER)} in the answer")
    server.server.close()


async def abandon():
    print("\n== 3. close the connection after 3 events and never come back")
    server = StreamServer(grace=0.5)
    port = await server.start()
    await read_stream(port, "g3", server.t0, stop_after=3)
    await asyncio.sleep(1.0)
    server.server.close()


async def stalled_reader():
    print("\n== 4. a reader that stops reading for 3 s during a 8,000-token answer")
    server = StreamServer(first_delay=0.0, tpot=0.0, tokens=ANSWER * 500,
                          send_timeout=0.5, grace=5.0, write_limit=4096)
    port = await server.start()
    _, first, last_id = await read_stream(port, "g4", server.t0, stall_after=10,
                                          stall_for=3.0, rcvbuf=4096, quiet=True)
    sizes = [len(e) for e in server.generations["g4"].events[:len(first)]]
    print(f"{server.stamp()}  client: stream ended after {len(first)} events "
          f"({sum(sizes):,} bytes); last id {last_id}")
    _, rest, last_id = await read_stream(port, "g4", server.t0, last_id=last_id, quiet=True)
    print(f"{server.stamp()}  client: {len(rest)} more events; last id {last_id}; "
          f"total {len(first) + len(rest)} = {len(ANSWER) * 500} tokens + done")
    server.server.close()


async def main():
    sys.stdout.reconfigure(encoding="utf-8")
    await measured()
    await resume()
    await abandon()
    await stalled_reader()


if __name__ == "__main__":
    asyncio.run(main())
