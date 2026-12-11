"""A hybrid router: device, site server and cloud, with a circuit breaker per remote tier.

Each request needs a skill level and may be marked sensitive (it must not leave the site).
The router tries capable tiers from the smallest up. A remote tier whose breaker is open
is skipped without waiting for a timeout. If no capable tier answers, the request falls
back to the largest permitted tier that is up, marked degraded; if even that cannot hold
its prompt, it is queued until a capable tier returns.
The link outages are scripted so the trace is the same on every run.
"""
import json
from pathlib import Path

TIERS = {           # skill levels served, longest prompt in tokens
    'device': {'skills': {'simple'}, 'context': 4096},
    'site': {'skills': {'simple', 'standard'}, 'context': 32768},
    'cloud': {'skills': {'simple', 'standard', 'hard'}, 'context': 131072},
}
ORDER = ['device', 'site', 'cloud']
FAILURES_TO_OPEN = 2
COOLDOWN_S = 20


def link_up(tier, t):
    """Scripted outages: the site server restarts at 40-62 s; the WAN drops at 12-50 s."""
    if tier == 'site':
        return not 40 <= t < 62
    if tier == 'cloud':
        return not 12 <= t < 50
    return True


class Breaker:
    """closed: calls pass. open: calls skipped until the cooldown ends.
    half-open: one probe call decides whether to close or open again."""

    def __init__(self):
        self.state, self.failures, self.reopen_at = 'closed', 0, None

    def allows(self, t):
        if self.state == 'open' and t >= self.reopen_at:
            self.state = 'half-open'
        return self.state != 'open'

    def record(self, ok, t):
        if ok:
            self.state, self.failures = 'closed', 0
            return
        self.failures += 1
        if self.state == 'half-open' or self.failures >= FAILURES_TO_OPEN:
            self.state, self.reopen_at = 'open', t + COOLDOWN_S


def route(req, breakers, t):
    allowed = ['device', 'site'] if req['sensitive'] else ORDER
    fits = [k for k in allowed if req['tokens'] <= TIERS[k]['context']]
    capable = [k for k in fits if req['skill'] in TIERS[k]['skills']]
    tried = []
    for tier in capable:
        if tier != 'device' and not breakers[tier].allows(t):
            tried.append(f'{tier}:skipped')
            continue
        ok = link_up(tier, t)
        if tier != 'device':
            breakers[tier].record(ok, t)
        tried.append(f'{tier}:{"ok" if ok else "failed"}')
        if ok:
            return tier, 'served', tried
    for tier in reversed(fits):                      # best permitted model that is reachable
        if tier in capable:
            continue
        if tier == 'device' or (breakers[tier].allows(t) and link_up(tier, t)):
            if tier != 'device':
                breakers[tier].record(True, t)
            tried.append(f'{tier}:ok')
            return tier, 'degraded', tried
    return None, 'queued', tried


REQUESTS = [  # time (s), skill, sensitive, prompt tokens
    (2, 'simple', False, 300), (6, 'hard', False, 2000), (14, 'hard', False, 1500),
    (18, 'standard', True, 6000), (22, 'hard', False, 900), (26, 'hard', False, 1200),
    (30, 'hard', True, 800), (36, 'hard', False, 700), (44, 'standard', True, 9000),
    (48, 'simple', True, 500), (55, 'hard', False, 1100), (58, 'standard', False, 3000),
    (66, 'standard', True, 12000), (72, 'hard', False, 2500),
]


def main():
    breakers = {'site': Breaker(), 'cloud': Breaker()}
    trace = []
    print(f'{"t":>3}  {"skill":<9}{"sens.":<6}{"tokens":>7}  {"result":<16}{"tried":<36}breakers site/cloud')
    for t, skill, sensitive, tokens in REQUESTS:
        req = {'skill': skill, 'sensitive': sensitive, 'tokens': tokens}
        tier, outcome, tried = route(req, breakers, t)
        states = f'{breakers["site"].state}/{breakers["cloud"].state}'
        result = f'{tier or "-"} {outcome}'
        print(f'{t:>3}  {skill:<9}{"yes" if sensitive else "no":<6}{tokens:>7}  {result:<16}{" ".join(tried):<36}{states}')
        trace.append({'t': t, 'skill': skill, 'sensitive': sensitive, 'tokens': tokens, 'tier': tier,
                      'outcome': outcome, 'tried': tried, 'site': breakers['site'].state, 'cloud': breakers['cloud'].state})
    outages = {'site': [40, 62], 'cloud': [12, 50]}
    Path(__file__).with_name('router_trace.json').write_text(
        json.dumps({'outages': outages, 'requests': trace}, indent=1), encoding='utf-8')


if __name__ == '__main__':
    main()
