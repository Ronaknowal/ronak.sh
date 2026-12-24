from tunes import return_from_plan

for places in [(), (0, 4), (0, 1)]:
    others, all_seven = return_from_plan(places)
    print([p + 1 for p in places], round(others, 3), round(all_seven, 3))
