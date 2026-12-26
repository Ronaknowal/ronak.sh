"""The jam kitchen in JAX. By default JAX counts in 32 bits."""
import time
begin = time.perf_counter()
import jax, jax.numpy as jnp

farms = [jnp.array(v) for v in ((2., 1.), (16., 5.), (2., 2.), (16., 10.))]      # trial kilos, trial sugar, big kilos, big sugar
miss = lambda w, kilos, needed: (w * kilos - needed) ** 2 / 2


def one_farm(w, x, y, bx, by, hold=lambda slope: slope):
    return miss(w - 0.1 * hold(jax.grad(miss)(w, x, y)), bx, by)


def outer_loss(w, hold=lambda slope: slope):
    return jax.vmap(lambda *farm: one_farm(w, *farm, hold=hold))(*farms).mean()


print(f"right                    {jax.grad(outer_loss)(6.0):+.4f}")
print(f"stop_gradient            {jax.grad(lambda w: outer_loss(w, jax.lax.stop_gradient))(6.0):+.4f}")
for h in (1e-5, 1e-3):
    print(f"push by {h:g}, 32 bits   {(outer_loss(6.0 + h) - outer_loss(6.0 - h)) / (2 * h):+.4f}")
jax.config.update("jax_enable_x64", True)
farms = [v.astype(jnp.float64) for v in farms]
print(f"push by 1e-05, 64 bits   {(outer_loss(6.0 + 1e-5) - outer_loss(6.0 - 1e-5)) / 2e-5:+.4f}")
print(f"seconds {time.perf_counter() - begin:.1f}")
