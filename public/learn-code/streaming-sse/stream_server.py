"""A token-streaming SSE server on asyncio streams (standard library only).

One Generation produces an answer once and appends each token event to a log.
Each HTTP connection is a reader that follows that log from a cursor, so a dropped
connection can resume from Last-Event-ID, and a slow reader never stalls generation.
The "model" is a fixed list of tokens on a timer; everything around it is real HTTP.
"""
import asyncio
import json
import socket
import time

ANSWER = ["Stream", "ing", " shows", " the", " first", " words", " while", " the",
          " rest", " is", " still", " being", " written", " — ", "你好", "."]


class Generation:
    def __init__(self, gid, tokens, first_delay, tpot, pause_after=None, pause=0.0):
        self.gid, self.tokens = gid, tokens
        self.first_delay, self.tpot = first_delay, tpot
        self.pause_after, self.pause = pause_after, pause   # a silent stretch, e.g. a tool call
        self.events: list[bytes] = []                       # event n is events[n - 1]
        self.done = False
        self.readers = 0
        self.changed = asyncio.Condition()
        self.task = asyncio.create_task(self._run())

    async def _run(self):
        await asyncio.sleep(self.first_delay)               # stands in for queueing and prefill
        for n, token in enumerate(self.tokens, start=1):
            if n > 1:
                await asyncio.sleep(self.tpot)
            if n - 1 == self.pause_after:
                await asyncio.sleep(self.pause)
            payload = json.dumps({"delta": token}, ensure_ascii=False)
            await self._append(f"id: {self.gid}:{n}\ndata: {payload}\n\n")
        n = len(self.tokens) + 1
        await self._append(f'event: done\nid: {self.gid}:{n}\ndata: {{"finish_reason":"stop"}}\n\n')
        self.done = True

    async def _append(self, text):
        async with self.changed:
            self.events.append(text.encode())
            self.changed.notify_all()


class StreamServer:
    def __init__(self, first_delay=0.3, tpot=0.04, tokens=ANSWER, keepalive=None,
                 send_timeout=2.0, grace=0.5, pause_after=None, pause=0.0, write_limit=None,
                 log=print):
        self.first_delay, self.tpot, self.tokens = first_delay, tpot, tokens
        self.keepalive, self.send_timeout, self.grace = keepalive, send_timeout, grace
        self.pause_after, self.pause = pause_after, pause
        self.write_limit = write_limit                         # bytes the socket may hold unsent
        self.generations: dict[str, Generation] = {}
        self.log = log
        self.t0 = time.perf_counter()

    def stamp(self):
        return f"{(time.perf_counter() - self.t0) * 1000:7.0f} ms"

    async def start(self, host="127.0.0.1", port=0):
        self.server = await asyncio.start_server(self.handle, host, port)
        return self.server.sockets[0].getsockname()[1]

    async def handle(self, reader, writer):
        if self.write_limit:
            writer.transport.set_write_buffer_limits(high=self.write_limit)
            writer.get_extra_info("socket").setsockopt(socket.SOL_SOCKET, socket.SO_SNDBUF, self.write_limit)
        head = await reader.readuntil(b"\r\n\r\n")
        lines = head.decode("latin-1").split("\r\n")
        path = lines[0].split()[1]                            # GET /generations/<gid>/events
        headers = {k.strip().lower(): v.strip() for k, _, v in (l.partition(":") for l in lines[1:] if l)}
        gid = path.split("/")[2]
        gen = self.generations.get(gid)
        if gen is None:
            gen = self.generations[gid] = Generation(gid, self.tokens, self.first_delay, self.tpot,
                                                     self.pause_after, self.pause)
            self.log(f"{self.stamp()}  server: started generation {gid}")
        cursor = 0                                             # index of the next event to send
        resume = headers.get("last-event-id", "")
        if resume.startswith(gid + ":"):
            cursor = int(resume.split(":")[1])
            self.log(f"{self.stamp()}  server: {gid} resumes after event {cursor}")
        writer.write(b"HTTP/1.1 200 OK\r\nContent-Type: text/event-stream; charset=utf-8\r\n"
                     b"Cache-Control: no-cache\r\nX-Accel-Buffering: no\r\nConnection: close\r\n\r\n"
                     b"retry: 1000\n\n")
        gen.readers += 1
        watcher = asyncio.create_task(reader.read())          # returns b"" when the client closes
        sender = asyncio.create_task(self.send_events(gen, cursor, writer))
        finished, _ = await asyncio.wait({watcher, sender}, return_when=asyncio.FIRST_COMPLETED)
        reason = "sent every event" if sender in finished and not sender.exception() else None
        if watcher in finished:
            reason = "client closed the connection"
        elif sender.exception() is not None:
            reason = f"send failed: {type(sender.exception()).__name__}"
        for task in (watcher, sender):
            task.cancel()
        writer.close()
        gen.readers -= 1
        self.log(f"{self.stamp()}  server: {gid} connection ended ({reason})")
        if not gen.done and gen.readers == 0:
            asyncio.create_task(self.cancel_if_abandoned(gen))

    async def send_events(self, gen, cursor, writer):
        while True:
            async with gen.changed:
                if cursor == len(gen.events) and not gen.done:
                    try:
                        await asyncio.wait_for(gen.changed.wait(), self.keepalive)
                    except TimeoutError:
                        writer.write(b": keep-alive\n\n")      # a comment: the parser ignores it
                new = gen.events[cursor:]
            for event in new:
                writer.write(event)
                cursor += 1
            # drain() waits while the socket's send buffer is above its limit: back-pressure.
            await asyncio.wait_for(writer.drain(), self.send_timeout)
            if gen.done and cursor == len(gen.events):
                return

    async def cancel_if_abandoned(self, gen):
        await asyncio.sleep(self.grace)                        # a window in which to resume
        if gen.readers == 0 and not gen.done:
            gen.task.cancel()
            made = len(gen.events)
            self.log(f"{self.stamp()}  server: cancelled {gen.gid} after {made} of "
                     f"{len(gen.tokens)} tokens; its batch slot is free")

