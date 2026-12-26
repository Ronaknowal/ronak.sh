"""Trains the arms of the reed bed with their best settings: 40 runs each, second morning, after 1,000 and after 3,000
training steps (about half a minute). The last arm uses the rate at which our first search stopped, for comparison."""
import reeds

cases, mean = reeds.world()
print('                          1,000 steps: fish, near the best    3,000 steps: fish, near the best, below 1.3')
for name, step, rate, push, options in (('without credit', 3., .003, 0., dict(credit=False)),
                                        ('without, keeps trying', 1., .1, .1, dict(credit=False)),
                                        ('with credit', 3., .01, 0., {}),
                                        ('without, but sent', 1., .1, 0., dict(credit=False, sent=True)),
                                        ('with credit, rate 0.03', 1., .03, 0., {})):
    line = f'{name:<24}'
    for steps in (1000, 3000):
        p = reeds.train(range(100, 140), steps, step, rate, keep_trying=push, **options)
        fish = reeds.evaluate(p, cases, mean, sent='sent' in options)[0]
        line += f'  {fish.mean():.3f}   {(fish > 1.4625).sum():2d} of 40' + ' ' * 16 * (steps == 1000) + f'   {(fish < 1.3).sum():2d}' * (steps == 3000)
    print(line)
print('best possible             1.500')
