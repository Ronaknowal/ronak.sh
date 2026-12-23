# About the data of the sampler-error lesson

`two_bumps.py` defines a distribution of one number: with probability 0.35 a normal value with mean −1
and standard deviation 0.12, otherwise a normal value with mean 0.8 and standard deviation 0.2. It is
made for the lessons, not measured. Every noisy version of it is a mixture of two normals, so its
best denoiser and the exact path of the probability-flow ODE can be computed. That is what makes it
possible to separate the error of the model from the error of the solver.

The networks in `sampler-net.json` were trained by `train_net.py` on fresh draws from this
distribution. `silu-0` is the frozen model of the lesson, `silu-1` and `silu-2` differ only in the
seed, and `relu-0` uses ReLU units. The guided denoiser is not a network: it combines two exact
denoisers, for the mixture and for the bump at 0.8. The faults in `churn.py` are constants added to
the exact denoiser on purpose. Their sizes were chosen large enough to stand out from the sampling noise;
one smaller fault, which does not clearly stand out, is shown too.

`lab-reference.json` holds 200 starts at evenly spaced quantiles of the starting noise and their
end points: the data quantiles, the exact map, and 2,048 Heun steps of the network and of the guided
denoiser.

One-dimensional results show how solvers and errors behave. They do not say which solver or how many
calls suit an image model: the ranking of grids and solvers changes with the data, the network and the
guidance.
