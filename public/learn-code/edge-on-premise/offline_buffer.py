"""Telemetry from an edge box that is offline most of the time.

Every answered request writes one raw record (prompt size, latency, model version, a
quality flag). Records wait in a bounded local buffer and are uploaded when the link is
up, at a limited rate. When the buffer is full the oldest raw record is dropped, but each
hour's counters (requests, errors, latency sum) are kept apart and uploaded first, so the
fleet dashboard stays complete even when detail is lost.
The schedule is fixed, so every run prints the same numbers.
"""
import json
from collections import deque
from pathlib import Path

HOURS = 96
CAPACITY = 2000            # raw records the buffer holds
UPLINK_PER_HOUR = 1200     # raw records the link carries in an online hour
ONLINE = [(0, 6), (40, 44), (90, 96)]


def online(hour):
    return any(a <= hour < b for a, b in ONLINE)


def requests_in(hour):
    return 90 if 6 <= hour % 24 < 18 else 15      # day shift and night


def main():
    buffer, aggregates = deque(), []
    uploaded = dropped = 0
    series = []
    for hour in range(HOURS):
        n = requests_in(hour)
        aggregates.append({'hour': hour, 'requests': n})
        for i in range(n):
            if len(buffer) == CAPACITY:
                buffer.popleft()
                dropped += 1
            buffer.append((hour, i))
        sent = 0
        if online(hour):
            aggregates.clear()                      # counters go first and are tiny
            while buffer and sent < UPLINK_PER_HOUR:
                buffer.popleft()
                sent += 1
            uploaded += sent
        series.append({'hour': hour, 'online': online(hour), 'buffered': len(buffer),
                       'dropped': dropped, 'uploaded': uploaded, 'pending_hours': len(aggregates)})
    total = sum(requests_in(h) for h in range(HOURS))
    print(f'{total:,} records written over {HOURS} hours; buffer {CAPACITY:,}, uplink {UPLINK_PER_HOUR:,}/hour online')
    print(f'{"hour":>4} {"link":>7} {"buffered":>9} {"dropped":>8} {"uploaded":>9} {"hours of counters waiting":>26}')
    for row in series:
        if row['hour'] in (5, 6, 20, 30, 39, 40, 41, 43, 44, 60, 89, 90, 91, 95):
            print(f'{row["hour"]:>4} {"online" if row["online"] else "offline":>7} {row["buffered"]:>9,} '
                  f'{row["dropped"]:>8,} {row["uploaded"]:>9,} {row["pending_hours"]:>26}')
    print(f'end: {uploaded:,} uploaded, {dropped:,} dropped ({dropped / total:.1%}), '
          f'{len(buffer):,} still buffered; counters for all {HOURS} hours delivered')
    Path(__file__).with_name('offline_buffer.json').write_text(json.dumps(
        {'capacity': CAPACITY, 'uplink_per_hour': UPLINK_PER_HOUR, 'online': ONLINE, 'series': series}), encoding='utf-8')


if __name__ == '__main__':
    main()
