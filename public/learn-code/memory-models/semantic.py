"""Facts on a menu: a slow learner that generalises, and a rule-breaking new dish.

Network (after Rumelhart's semantic network): item (one-hot) -> representation (8 sigmoid units);
[representation, relation (one-hot)] -> hidden (15 sigmoid units) -> attributes (sigmoid). Cross-entropy on the
attributes of the asked relation only; plain stochastic gradient descent, one fact at a time, shuffled each epoch.
Old knowledge: 8 dishes x 3 relations = 24 facts, trained until every attribute is right (or 5,000 epochs).
Generalisation: haddock is taught only "is a" (its representation weights only); asked its other two relations.
Interference: gazpacho (a soup served cold) is taught by five schedules; damage = wrong attributes per old question.
Usage: python semantic.py SEED [LR]
"""
import sys, json, time, copy
import numpy as np

ITEMS = ['tomato soup', 'onion soup', 'cod', 'salmon', 'lamb', 'beef', 'cheesecake', 'sorbet', 'gazpacho', 'haddock']
OLD = ITEMS[:8]
REL = ['is a', 'contains', 'is served']
ATTR = {'is a': ['dish', 'soup', 'main', 'fish dish', 'meat dish', 'dessert'],
        'contains': ['tomato', 'onion', 'stock', 'fish', 'meat', 'dairy', 'sugar', 'fruit', 'bones'],
        'is served': ['hot', 'cold', 'in a bowl', 'with a spoon', 'with a knife', 'with bread', 'first', 'last']}
FACTS = {
    'tomato soup': {'is a': ['dish', 'soup'], 'contains': ['tomato', 'stock'], 'is served': ['hot', 'in a bowl', 'with a spoon', 'with bread', 'first']},
    'onion soup': {'is a': ['dish', 'soup'], 'contains': ['onion', 'stock', 'dairy'], 'is served': ['hot', 'in a bowl', 'with a spoon', 'with bread', 'first']},
    'cod': {'is a': ['dish', 'main', 'fish dish'], 'contains': ['fish', 'bones'], 'is served': ['hot', 'with a knife']},
    'salmon': {'is a': ['dish', 'main', 'fish dish'], 'contains': ['fish', 'bones', 'dairy'], 'is served': ['hot', 'with a knife']},
    'lamb': {'is a': ['dish', 'main', 'meat dish'], 'contains': ['meat', 'bones', 'onion'], 'is served': ['hot', 'with a knife']},
    'beef': {'is a': ['dish', 'main', 'meat dish'], 'contains': ['meat', 'stock'], 'is served': ['hot', 'with a knife']},
    'cheesecake': {'is a': ['dish', 'dessert'], 'contains': ['dairy', 'sugar', 'fruit'], 'is served': ['cold', 'with a spoon', 'last']},
    'sorbet': {'is a': ['dish', 'dessert'], 'contains': ['sugar', 'fruit'], 'is served': ['cold', 'in a bowl', 'with a spoon', 'last']},
    'gazpacho': {'is a': ['dish', 'soup'], 'contains': ['tomato', 'stock'], 'is served': ['cold', 'in a bowl', 'with a spoon', 'with bread', 'first']},
    'haddock': {'is a': ['dish', 'main', 'fish dish'], 'contains': ['fish', 'bones'], 'is served': ['hot', 'with a knife']},
}
ALL = [a for r in REL for a in ATTR[r]]
NA = len(ALL)
sig = lambda z: 1 / (1 + np.exp(-z))


def vec(names):
    t = np.zeros(NA)
    for a in names:
        t[ALL.index(a)] = 1
    return t


MASK = {r: vec(ATTR[r]) for r in REL}


def fact(item, rel, target=None):
    return (ITEMS.index(item), REL.index(rel), vec(FACTS[item][rel]) if target is None else target, MASK[rel])


class Net:
    def __init__(self, rng, nr=8, nh=15, s=0.5):
        self.Wi = rng.uniform(-s, s, (nr, len(ITEMS))); self.bi = np.zeros(nr)
        self.Wr = rng.uniform(-s, s, (nh, nr)); self.Wq = rng.uniform(-s, s, (nh, len(REL))); self.bh = np.zeros(nh)
        self.Wo = rng.uniform(-s, s, (NA, nh)); self.bo = np.zeros(NA)

    def fwd(self, i, r):
        rep = sig(self.Wi[:, i] + self.bi)
        h = sig(self.Wr @ rep + self.Wq[:, r] + self.bh)
        return rep, h, sig(self.Wo @ h + self.bo)

    def step(self, i, r, t, m, lr, only_item=False):
        rep, h, o = self.fwd(i, r)
        do = (o - t) * m
        dh = (self.Wo.T @ do) * h * (1 - h)
        drep = (self.Wr.T @ dh) * rep * (1 - rep)
        if not only_item:
            self.Wo -= lr * np.outer(do, h); self.bo -= lr * do
            self.Wr -= lr * np.outer(dh, rep); self.Wq[:, r] -= lr * dh; self.bh -= lr * dh
            self.bi -= lr * drep
        self.Wi[:, i] -= lr * drep

    def answer(self, i, r):
        return (self.fwd(i, r)[2] > 0.5) * MASK[REL[r]]


def wrong(net, data):
    return float(np.mean([np.abs(net.answer(i, r) - t * m).sum() for i, r, t, m in data]))


def epoch(net, data, lr, rng, only_item=False):
    for k in rng.permutation(len(data)):
        net.step(*data[k], lr, only_item)


def broken(net, data):
    return [[ITEMS[i], REL[r]] for i, r, t, m in data if np.abs(net.answer(i, r) - t * m).sum() > 0]


def run(seed, lr=0.1):
    scale = 0.1 / lr
    rng = np.random.default_rng(seed)
    net = Net(rng)
    old = [fact(it, r) for it in OLD for r in REL]
    base_epochs = 0
    while base_epochs < int(5000 * scale):
        epoch(net, old, lr, rng); base_epochs += 1
        if base_epochs % 50 == 0 and wrong(net, old) == 0 and base_epochs >= int(3000 * scale):
            break
    res = dict(seed=seed, lr=lr, base_epochs=base_epochs, old_wrong_after_training=wrong(net, old))
    absent = lambda data: float(np.mean([(t * m).sum() for i, r, t, m in data]))

    # generalisation: haddock taught "is a" only
    g = copy.deepcopy(net)
    isa = [fact('haddock', 'is a')]
    for _ in range(int(500 * scale)):
        epoch(g, isa, lr, rng, only_item=True)
    hq = [fact('haddock', r) for r in REL[1:]]
    def copy_wrong(answers):
        return float(np.mean([np.abs(answers[r] - vec(FACTS['haddock'][r])).sum() for r in REL[1:]]))
    fish = [it for it in OLD if FACTS[it]['is a'] == FACTS['haddock']['is a']]
    cat = {r: ((np.mean([vec(FACTS[it][r]) for it in fish], 0) > 0.5) * MASK[r]) for r in REL[1:]}
    near = fish[0]   # ties broken by menu order: the first dish whose "is a" answers match
    res['haddock'] = dict(network=wrong(g, hq), isa_learned=wrong(g, isa), lookup=absent(hq), category_copy=copy_wrong(cat),
                          nearest_item=copy_wrong({r: vec(FACTS[near][r]) for r in REL[1:]}), nearest_item_is=near,
                          answers={REL[r]: [ALL[j] for j in np.flatnonzero(g.answer(i, r))] for i, r, t, m in hq})

    # interference: gazpacho
    new = [fact('gazpacho', r) for r in REL]
    own_targets = [(i, r, net.answer(i, r), m) for i, r, t, m in old]       # the network's own answers before learning
    trace = {}
    f = copy.deepcopy(net); E = 0; extra = None; tr = []
    while E < int(1000 * scale):
        epoch(f, new, lr, rng); E += 1
        if E % 10 == 0: tr.append(wrong(f, old))
        if extra is None and wrong(f, new) == 0:
            extra = E
        if extra is not None and E >= extra + int(50 * scale):
            break
    trace['focused'] = tr
    arms = {'focused': f}
    for name in ('interleaved', 'small-store replay', 'own-answer replay'):
        n = copy.deepcopy(net); tr = []
        for e in range(E):
            if name == 'interleaved':
                data = old + new
            elif name == 'small-store replay':
                pick = rng.choice(len(OLD), 2, replace=False)
                data = new + [fact(OLD[p], r) for p in pick for r in REL]
            else:
                data = new + own_targets
            epoch(n, data, lr, rng)
            if (e + 1) % 10 == 0: tr.append(wrong(n, old))
        arms[name] = n; trace[name] = tr
    res['epochs'] = E
    res['first_right_at'] = extra
    res['schedules'] = {k: dict(old_wrong=wrong(v, old), new_wrong=wrong(v, new), broken=broken(v, old)) for k, v in arms.items()}
    res['schedules']['hybrid'] = dict(old_wrong=wrong(net, old), new_wrong=0.0, broken=broken(net, old))
    res['absent_everywhere'] = dict(old=absent(old), new=absent(new))
    res['trace_every_10_epochs'] = trace
    res['representations'] = {it: net.fwd(ITEMS.index(it), 0)[0].tolist() for it in OLD}
    return res


if __name__ == '__main__':
    t0 = time.process_time()
    seed = int(sys.argv[1]); lr = float(sys.argv[2]) if len(sys.argv) > 2 else 0.1
    res = run(seed, lr)
    res['cpu_s'] = time.process_time() - t0
    tag = '' if lr == 0.1 else f'-lr{lr}'
    json.dump(res, open(f'finals-sem-{seed}{tag}.json', 'w'), indent=1)
    h = res['haddock']
    print(f"seed {seed} lr {lr}: base epochs {res['base_epochs']}, old wrong {res['old_wrong_after_training']:.3f}")
    print(f"  haddock (wrong attributes per unseen question): network {h['network']:.2f}, category copy {h['category_copy']:.2f}, "
          f"nearest item ({h['nearest_item_is']}) {h['nearest_item']:.2f}, lookup {h['lookup']:.2f}")
    print(f"  gazpacho schedules ({res['epochs']} epochs; right at {res['first_right_at']}):")
    for k, v in res['schedules'].items():
        print(f"    {k:20s} old {v['old_wrong']:.3f}  new {v['new_wrong']:.3f}  broken {len(v['broken'])}")
    print(f"processor seconds {res['cpu_s']:.1f}")
