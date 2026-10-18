def ou_second_rate(theta,target,eta,mean,variance):
    if not (0 <= theta <= 3 and 0 <= eta <= 1.2 and abs(target) <= 2 and abs(mean) <= 2 and 0 <= variance <= 4):
        raise ValueError('Use the declared bounded finite teaching parameters.')
    second=variance+mean**2
    generator_expectation=-2*theta*(second-target*mean)+eta**2
    mean_rate=theta*(target-mean)
    variance_rate=eta**2-2*theta*variance
    moment_rate=variance_rate+2*mean*mean_rate
    return generator_expectation,moment_rate

generator,moments=ou_second_rate(1.2,0,0.8,0.4,0.3)
print(f'from E[L(x^2)]: {generator:.6f}')
print(f'from variance plus mean squared: {moments:.6f}')
print('The density can change while a selected moment decreases.')
