def goat(appetite, pull):          # she stands at 8 and is wanted at 7
    support = lambda w: (appetite * (w - 9) ** 2 / 2).sum()
    query = lambda w: ((w - 7) ** 2 / 2).sum()
    return end_slope(support, query, torch.tensor([8.0]), pull).item()

def test_share_comes_from_the_support_loss():
    assert abs(goat(appetite=4.0, pull=1.0) - 0.2) < 1e-6

def test_stiff_rope_passes_on_more():
    assert abs(goat(appetite=1.0, pull=4.0) - 0.8) < 1e-6
