"""The second reed bed, a world that was dropped: the fish bite on every other morning, so that in west lakes the reeds
are as good as the west bay (both pay 1 on average). Best possible: 1. Start seeds 0 to 39, 1,000 steps (ten seconds)."""
import reeds

cases, mean = reeds.world(bite=.5)
for search, arms in (('settings of the first search', (('without credit', 3., .03, dict(credit=False)), ('with credit', 1., .03, {}), ('without, but sent', 1., .1, dict(credit=False, sent=True)))),
                     ('settings of the wider search', (('without credit', 3., .003, dict(credit=False)), ('with credit', 3., .01, {})))):
    print(search)
    for name, step, rate, options in arms:
        p = reeds.train(range(40), 1000, step, rate, bite=.5, **options)
        fish = reeds.evaluate(p, cases, mean, sent='sent' in options)[0]
        print(f'  {name:<19}{fish.mean():.3f} fish   near the best (above 0.975): {(fish > .975).sum():2d} of 40   lowest {fish.min():.3f}')
print('best possible        1.000; the sent arm has the same settings in both searches')
