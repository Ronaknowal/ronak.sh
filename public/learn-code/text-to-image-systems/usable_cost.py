"""What does one usable picture cost? The prices and shares are invented round numbers."""

PAY = 18 / 3600  # dollars for one second of checking, at 18 dollars an hour


def cost(price, usable, seconds):
    """Dollars for one usable picture, over a large batch of different prompts."""
    if not 0 < usable <= 1:
        raise ValueError("the usable share must be above 0 and at most 1")
    if price < 0 or seconds < 0:
        raise ValueError("price and checking time cannot be negative")
    return (price + seconds * PAY) / usable


def within(usable, tries):
    """Chance of at least one usable picture, if all tries are equally likely to succeed."""
    return 1 - (1 - usable) ** tries


cheap, dear = (0.02, 0.40), (0.20, 0.80)
print("check   cheap setting   dear setting   400 usable pictures")
for seconds in (0, 20, 32, 60):
    a, b = cost(*cheap, seconds), cost(*dear, seconds)
    print(f"{seconds:3d} s        ${a:.3f}         ${b:.3f}   ${400 * a:.0f} against ${400 * b:.0f}")

print("\none prompt tried again and again, cheap setting")
prompts = [0.60, 0.20]  # half the prompts are easy, half are hard; the average is 0.40
print("  tries to a usable picture, from the average share:", round(1 / 0.40, 2))
print("  tries to a usable picture, prompt by prompt:      ", round(sum(1 / p for p in prompts) / 2, 2))
for tries in (1, 2, 4, 8):
    real = sum(within(p, tries) for p in prompts) / 2
    print(f"  {tries} tries: {within(0.40, tries):.0%} by the average, {real:.0%} prompt by prompt")
