"""Two hospitals, one program that only recognises the hospital. AUC = chance that a patient with the finding gets the higher score."""


def auc(with_finding, without):
    pairs = [(a > b) + 0.5 * (a == b) for a in with_finding for b in without]
    return sum(pairs) / len(pairs)


hospitals = {'A': (40, 60), 'B': (2, 98)}                # patients with and without the finding
score = {'A': 1.0, 'B': 0.0}                             # the program looks at nothing but the hospital
for name, (yes, no) in hospitals.items():
    print(f'hospital {name}: {yes} of {yes + no} have the finding, AUC inside the hospital {auc([score[name]] * yes, [score[name]] * no):.3f}')
yes = [score[n] for n, (y, _) in hospitals.items() for _ in range(y)]
no = [score[n] for n, (_, k) in hospitals.items() for _ in range(k)]
print(f'both together: {len(yes)} of {len(yes) + len(no)}, pooled AUC {auc(yes, no):.3f}')
