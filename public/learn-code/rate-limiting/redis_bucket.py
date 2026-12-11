"""Use token_bucket.lua from Python with the redis-py client.

Needs a running Redis server (version 5 or later) and `pip install redis`.
Start one locally, for example with `redis-server`, then run:

    python redis_bucket.py

The script sends the Lua source once; redis-py then calls it by its SHA1 digest
(EVALSHA) and reloads it if the server has forgotten it. Every gateway process
that runs this code shares the same bucket key, so the check-and-charge happens
in one step on the server instead of a read followed by a separate write.
"""
from pathlib import Path

import redis

LUA = Path(__file__).with_name("token_bucket.lua").read_text(encoding="utf-8")


class RedisTokenBucket:
    def __init__(self, client, capacity, rate):
        self.capacity, self.rate = capacity, rate
        self.script = client.register_script(LUA)

    def take(self, key, cost):
        status, number = self.script(keys=[key], args=[cost, self.capacity, self.rate])
        if status == 1:
            return "accepted", number            # tokens left
        if status == 0:
            return "rejected", number            # milliseconds until the cost fits
        return "too large", None


def main():
    client = redis.Redis(host="127.0.0.1", port=6379)
    client.delete("bucket:team-a:output")
    bucket = RedisTokenBucket(client, capacity=20_000, rate=500)
    for cost in (8_000, 9_000, 6_000, 25_000):
        print(cost, bucket.take("bucket:team-a:output", cost))


if __name__ == "__main__":
    main()
