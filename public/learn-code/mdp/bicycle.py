"""Practice 6: when should the seller accept an offer?"""
OFFERS = {40: 0.5, 60: 0.3, 90: 0.2}
WAIT = 3

# worth: expected money before today's offer is known. No days left: worth nothing.
worth = 0.0
for days in range(1, 5):
    keep_waiting = worth - WAIT if days > 1 else 0.0     # the last day cannot be waited out
    accept = [offer for offer in OFFERS if offer >= keep_waiting]
    worth = sum(p * max(offer, keep_waiting) for offer, p in OFFERS.items())
    print(f"days left {days}: refusing is worth {keep_waiting:5.2f}, "
          f"accept from {min(accept)}, expected money {worth:.2f}")
