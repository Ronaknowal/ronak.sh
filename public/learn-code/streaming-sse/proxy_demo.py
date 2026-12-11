"""Put a small proxy between stream_server.py and a client, over real local sockets.

The proxy can hold response bytes until it has `buffer_bytes` of them (what a buffering
reverse proxy does), can honour or ignore the X-Accel-Buffering response header, and
can close a connection that has been silent for `idle_timeout` seconds (what a load
balancer's idle timeout does). Times are wall-clock milliseconds from one run.
"""
import asyncio
import sys
import time

from sse_parser import SSEParser
from stream_server import ANSWER, StreamServer


class Proxy:
    def __init__(self, upstream_port, buffer_bytes=0, honour_header=True, idle_timeout=None):
        self.upstream_port, self.buffer_bytes = upstream_port, buffer_bytes
        self.honour_header, self.idle_timeout = honour_header, idle_timeout
        self.note = ""

    async def start(self):
        server = await asyncio.start_server(self.handle, "127.0.0.1", 0)
        return server, server.sockets[0].getsockname()[1]

    async def handle(self, client_reader, client_writer):
        up_reader, up_writer = await asyncio.open_connection("127.0.0.1", self.upstream_port)
        up_writer.write(await client_reader.readuntil(b"\r\n\r\n"))     # forward the request
        head = await up_reader.readuntil(b"\r\n\r\n")                     # response headers
        client_writer.write(head)
        limit = self.buffer_bytes
        if self.honour_header and b"x-accel-buffering: no" in head.lower():
            limit = 0                                                     # the route opted out
        held = bytearray()
        while True:
            try:
                chunk = await asyncio.wait_for(up_reader.read(65536), self.idle_timeout)
            except TimeoutError:
                self.note = f"proxy: nothing from upstream for {self.idle_timeout} s, closed"
                held.clear()
                break
            if not chunk:
                break                                                     # response finished
            held += chunk
            if len(held) >= limit:
                client_writer.write(bytes(held))
                held.clear()
                await client_writer.drain()
        if held:
            client_writer.write(bytes(held))                              # flush at the end
        client_writer.close()
        up_writer.close()


async def receive(port, gid):
    """Return (time of each read that carried events, events in that read), TTFT and text."""
    reader, writer = await asyncio.open_connection("127.0.0.1", port)
    writer.write(f"GET /generations/{gid}/events HTTP/1.1\r\nHost: localhost\r\n\r\n".encode())
    sent = time.perf_counter()
    await reader.readuntil(b"\r\n\r\n")
    parser, reads, comments = SSEParser(), [], 0
    while chunk := await reader.read(65536):
        comments += chunk.count(b": keep-alive")
        events = parser.feed(chunk)
        if events:
            reads.append(((time.perf_counter() - sent) * 1000, len(events)))
    writer.close()
    return reads, parser.last_event_id, comments


def describe(reads, last_id, comments=None):
    total = sum(n for _, n in reads)
    shown = ", ".join(f"{n} at {t:.0f}" for t, n in reads[:4])
    more = f", … {len(reads) - 4} more reads" if len(reads) > 4 else ""
    extra = f"; {comments} keep-alive comments" if comments is not None else ""
    return (f"  {total} events in {len(reads)} reads; events at ms: {shown}{more}\n"
            f"  first event {reads[0][0]:.0f} ms, last {reads[-1][0]:.0f} ms, last id {last_id}{extra}")


async def run(title, proxy_args, server_args, gid):
    server = StreamServer(log=lambda line: None, **server_args)
    port = await server.start()
    proxy = None
    if proxy_args is not None:
        proxy = Proxy(port, **proxy_args)
        proxy_server, port = await proxy.start()
    reads, last_id, comments = await receive(port, gid)
    print(title)
    print(describe(reads, last_id, comments if server_args.get("keepalive") or "idle" in title else None))
    if proxy and proxy.note:
        print("  " + proxy.note)
    server.server.close()
    if proxy:
        proxy_server.close()


async def main():
    sys.stdout.reconfigure(encoding="utf-8")
    long_answer = dict(first_delay=0.3, tpot=0.02, tokens=ANSWER * 8)    # 128 tokens
    print("A 128-token answer: first token after 0.3 s, then one every 20 ms.")
    await run("\n1. direct", None, long_answer, "a1")
    await run("\n2. proxy holding 4,096 bytes, ignoring X-Accel-Buffering",
              dict(buffer_bytes=4096, honour_header=False), long_answer, "a2")
    await run("\n3. the same proxy honouring X-Accel-Buffering: no",
              dict(buffer_bytes=4096, honour_header=True), long_answer, "a3")
    paused = dict(first_delay=0.3, tpot=0.02, tokens=ANSWER, pause_after=4, pause=2.0)
    print("\nA 16-token answer that goes silent for 2 s after token 4 (a tool call).")
    await run("\n4. idle timeout 1 s, no keep-alive", dict(idle_timeout=1.0), paused, "b1")
    await run("\n5. idle timeout 1 s, keep-alive comment every 0.4 s",
              dict(idle_timeout=1.0), dict(paused, keepalive=0.4), "b2")


if __name__ == "__main__":
    asyncio.run(main())
