"""Pilot: slow semantic learner (Rumelhart-style) in the waiter's menu world.
item one-hot -> representation (8, sigmoid) ; [representation, relation one-hot] -> hidden (15, sigmoid) -> attributes (sigmoid).
"""
import numpy as np, time

ITEMS = ['tomato soup', 'onion soup', 'cod', 'salmon', 'lamb', 'beef', 'cheesecake', 'sorbet']
REL = ['is a', 'contains', 'is served']
ATTR = {
 'is a': ['dish', 'soup', 'main', 'fish dish', 'meat dish', 'dessert'],
 'contains': ['tomato', 'onion', 'stock', 'fish', 'meat', 'dairy', 'sugar', 'fruit', 'bones'],
 'is served': ['hot', 'cold', 'in a bowl', 'with a spoon', 'with a knife', 'with bread', 'first', 'last'],
}
FACTS = {
 'tomato soup': {'is a': ['dish', 'soup'], 'contains': ['tomato', 'stock'], 'is served': ['hot', 'in a bowl', 'with a spoon', 'with bread', 'first']},
 'onion soup': {'is a': ['dish', 'soup'], 'contains': ['onion', 'stock', 'dairy'], 'is served': ['hot', 'in a bowl', 'with a spoon', 'with bread', 'first']},
 'cod': {'is a': ['dish', 'main', 'fish dish'], 'contains': ['fish', 'bones'], 'is served': ['hot', 'with a knife']},
 'salmon': {'is a': ['dish', 'main', 'fish dish'], 'contains': ['fish', 'bones', 'dairy'], 'is served': ['hot', 'with a knife']},
 'lamb': {'is a': ['dish', 'main', 'meat dish'], 'contains': ['meat', 'bones', 'onion'], 'is served': ['hot', 'with a knife']},
 'beef': {'is a': ['dish', 'main', 'meat dish'], 'contains': ['meat', 'stock'], 'is served': ['hot', 'with a knife']},
 'cheesecake': {'is a': ['dish', 'dessert'], 'contains': ['dairy', 'sugar', 'fruit'], 'is served': ['cold', 'with a spoon', 'last']},
 'sorbet': {'is a': ['dish', 'dessert'], 'contains': ['sugar', 'fruit'], 'is served': ['cold', 'in a bowl', 'with a spoon', 'last']},
 # new items
 'gazpacho': {'is a': ['dish', 'soup'], 'contains': ['tomato', 'stock'], 'is served': ['cold', 'in a bowl', 'with a spoon', 'with bread', 'first']},
 'haddock': {'is a': ['dish', 'main', 'fish dish'], 'contains': ['fish', 'bones'], 'is served': ['hot', 'with a knife']},
}
ALLATTR = [a for r in REL for a in ATTR[r]]
NA = len(ALLATTR)

def target(item, rel):
    t = np.zeros(NA)
    for a in FACTS[item][rel]:
        t[ALLATTR.index(a)] = 1
    return t

def mask(rel):  # only attributes of the asked relation are scored
    m = np.zeros(NA)
    for a in ATTR[rel]: m[ALLATTR.index(a)] = 1
    return m

sig = lambda z: 1 / (1 + np.exp(-z))

class Net:
    def __init__(self, n_items, rng, nr=8, nh=15, s=0.5):
        self.Wi = rng.uniform(-s, s, (nr, n_items)); self.bi = np.zeros(nr)
        self.Wr = rng.uniform(-s, s, (nh, nr)); self.Wq = rng.uniform(-s, s, (nh, len(REL))); self.bh = np.zeros(nh)
        self.Wo = rng.uniform(-s, s, (NA, nh)); self.bo = np.zeros(NA)
    def fwd(self, i, r):
        x = np.zeros(self.Wi.shape[1]); x[i] = 1; q = np.zeros(len(REL)); q[r] = 1
        rep = sig(self.Wi @ x + self.bi); h = sig(self.Wr @ rep + self.Wq @ q + self.bh); o = sig(self.Wo @ h + self.bo)
        return x, q, rep, h, o
    def step(self, i, r, t, m, lr, only_item=False):
        x, q, rep, h, o = self.fwd(i, r)
        do = (o - t) * m                      # cross-entropy gradient at sigmoid output, masked
        dh = (self.Wo.T @ do) * h * (1 - h)
        drep = (self.Wr.T @ dh) * rep * (1 - rep)
        if not only_item:
            self.Wo -= lr * np.outer(do, h); self.bo -= lr * do
            self.Wr -= lr * np.outer(dh, rep); self.Wq -= lr * np.outer(dh, q); self.bh -= lr * dh
            self.bi -= lr * drep
        self.Wi[:, i] -= lr * drep

def facts_of(items):
    return [(ITEMS2.index(it), REL.index(r), target(it, r), mask(r)) for it in items for r in REL]

ITEMS2 = ITEMS + ['gazpacho', 'haddock']

def err(net, data):
    return np.mean([np.abs(((net.fwd(i, r)[4] > 0.5) - t) * m).sum() for i, r, t, m in data])

def train(net, data, epochs, lr, rng, only_item=False):
    for _ in range(epochs):
        for k in rng.permutation(len(data)):
            i, r, t, m = data[k]; net.step(i, r, t, m, lr, only_item)

if __name__ == '__main__':
    t0 = time.process_time()
    for seed in range(1, 6):
        rng = np.random.default_rng(seed)
        net = Net(len(ITEMS2), rng)
        old = facts_of(ITEMS)
        train(net, old, 3000, 0.1, rng)
        e_old0 = err(net, old)
        # generalisation: haddock taught only 'is a', item weights only
        isa = [(ITEMS2.index('haddock'), 0, target('haddock', 'is a'), mask('is a'))]
        import copy
        g = copy.deepcopy(net)
        train(g, isa, 500, 0.1, rng, only_item=True)
        hq = [(ITEMS2.index('haddock'), r, target('haddock', REL[r]), mask(REL[r])) for r in (1, 2)]
        e_gen = err(g, hq)
        # interference: gazpacho focused vs interleaved
        new = facts_of(['gazpacho'])
        f = copy.deepcopy(net); train(f, new, 300, 0.1, rng)
        il = copy.deepcopy(net); train(il, old + new, 300, 0.1, rng)
        print(f'seed {seed}: old err after training {e_old0:.3f} | haddock unseen facts wrong attrs per query {e_gen:.2f} | '
              f'focused: new {err(f, new):.2f} old {err(f, old):.2f} | interleaved: new {err(il, new):.2f} old {err(il, old):.2f}', flush=True)
        # which old facts break under focused learning
        bad = [(ITEMS2[i], REL[r]) for i, r, t, m in old if np.abs(((f.fwd(i, r)[4] > 0.5) - t) * m).sum() > 0]
        print('   broken by focused:', bad[:8])
    print('cpu s', time.process_time() - t0)
