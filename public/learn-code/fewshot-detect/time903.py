"""Timing of one whole world (tuning world 903): both pasts, 2 draws, every arm of the finals."""
import sys, time, json, numpy as np
import moths as M, detector as Dt, arms as A, score as S
from pipeline import World
T = {}; t0 = time.process_time()
def lap(name, t): T[name] = T.get(name, 0) + time.process_time() - t
W = World(903); T['make world + exam windows'] = W.t_make; n_eval = 0
t = time.process_time(); enc = Dt.episodic_encoder(W.w, 903 + 9); lap('episodic encoder', t)
embed_epi = lambda G: Dt.forward(enc, A.px(G))[-1]
for past in ('clean', 'overlap'):
    t = time.process_time(); W.set_past(past); lap('base detector + hidden numbers', t)
    for draw in (0, 1):
        t = time.process_time(); ex, Xs, ys = W.examples(draw); XsG = np.hstack([Xs, Dt.hidden(W.net, Xs)]); pos = ys >= 0; lap('five examples', t)
        t = time.process_time(); last = Dt.finetune_last(W.net, W.cols, W.new, Xs, ys, 1 + draw, (1000,))[1000]; lap('fine-tune last (1000)', t)
        t = time.process_time(); alln = Dt.finetune_all(W.net, W.cols, W.new, Xs, ys, 1 + draw, (3000,))[3000]; lap('fine-tune all (3000)', t)
        t = time.process_time(); bank = A.template_bank(ex, 'square', True); bank0 = A.template_bank(ex); lap('template banks', t)
        t = time.process_time()
        finders = {'untouched': (('untouched', past), lambda: W.objectness(A.find_untouched(W.net, len(W.cols)))),
                   'last': (('last', past, draw), lambda: W.objectness(A.find_last(last))),
                   'all': (('all', past, draw), lambda: W.objectness(A.find_all(alln))),
                   'tpl': (('tpl', past, draw), lambda: W.objectness(A.find_templates(bank))),
                   'tpl0': (('tpl0', past, draw), lambda: W.objectness(A.find_templates(bank0))),
                   'blob': (('blob',), W.blob)}
        for k, (key, ob) in finders.items(): W.boxes(key, ob)
        lap('boxes of 6 finders', t); t = time.process_time()
        namers = {'last': (A.name_last(last), 'tight'), 'all': (A.name_all(alln), 'tight'), 'tpl': (A.name_templates(bank, 160, 0.5), 'square'), 'tpl0': (A.name_templates(bank0, 40), 'tight'),
                  'near': (A.name_by_comparing(A.hh, XsG[pos], ys[pos], 3, 'nearest', 0.5), 'tight'), 'mean': (A.name_by_comparing(A.hh, XsG[pos], ys[pos], 3, 'mean', 0.5), 'tight'),
                  'epi': (A.name_by_comparing(embed_epi, XsG[pos], ys[pos], 3, 'mean', 0.5), 'tight')}
        pairs = [('last', 'last'), ('all', 'all'), ('tpl', 'tpl'), ('tpl0', 'tpl0'), ('untouched', 'near'), ('untouched', 'mean'), ('untouched', 'epi'), ('blob', 'near'), ('blob', 'tpl')]
        if draw == 0: pairs += [(f, n) for f in ('untouched', 'last', 'tpl', 'blob') for n in ('last', 'near', 'epi', 'tpl') if (f, n) not in pairs]
        for f, n in pairs:
            r = W.score(finders[f][0], finders[f][1], namers[n][0], namers[n][1]); n_eval += 1
            if draw == 0 and (f, n) in pairs[:9]: print('%-8s %-10s + %-5s AP %.3f (every kind %.3f) | found strict %.3f in 10 %.3f | named given found %.3f, from true boxes %.3f | AP old %.3f' % (past, f, n, r['ap'], r['ap_every'], r['found_m'], r['found10'], r['named_found'], r['named_true'], r['ap_old']))
        lap('scoring %d pairs' % 0, t); sys.stdout.flush()
tot = time.process_time() - t0
for k, v in T.items(): print('%-34s %6.1f s' % (k, v))
print('scorings', n_eval, '| total process time %.1f s' % tot)
