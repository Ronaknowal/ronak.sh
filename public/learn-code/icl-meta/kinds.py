"""Two kinds of evening, equally common. Match night: beer 3 times in 4. Quiz night: beer 1 time in 4. The rest is tea."""
BEER = {"match": 0.75, "quiz": 0.25}


def belief(orders):
    """Chance that this is a match night, after a string of b (beer) and t (tea)."""
    match, quiz = 0.5, 0.5
    for o in orders:
        match *= BEER["match"] if o == "b" else 1 - BEER["match"]
        quiz *= BEER["quiz"] if o == "b" else 1 - BEER["quiz"]
    return match / (match + quiz)


def forecast(orders):
    m = belief(orders)
    return m * BEER["match"] + (1 - m) * BEER["quiz"]


if __name__ == "__main__":
    for orders in ("", "b", "bb", "bbt", "bbbbbbbb"):
        print(f"{orders or 'nothing yet':12} match night {belief(orders):.3f}   next one beer {forecast(orders):.3f}")
    now = forecast("b")
    print(f"after one beer: today's forecast {now:.3f}, average of the next forecasts {now * forecast('bb') + (1 - now) * forecast('bt'):.3f}")
