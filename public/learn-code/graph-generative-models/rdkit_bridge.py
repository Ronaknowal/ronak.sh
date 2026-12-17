"""The same metrics with RDKit, the chemistry toolkit most papers use.

RDKit checks valence with real chemical rules (charges, aromaticity, hypervalent
atoms) and writes a canonical SMILES string, which plays the part of canonical_key.
Run after digress_toy.py:  python rdkit_bridge.py      (needs RDKit: pip install rdkit)
"""
import json
from rdkit import Chem, RDLogger

RDLogger.DisableLog("rdApp.*")                 # silence the message printed for each invalid molecule
ORDER = {1: Chem.BondType.SINGLE, 2: Chem.BondType.DOUBLE}


def to_smiles(atoms, bonds):
    """Canonical SMILES of a toy molecule, or None if RDKit rejects it."""
    mol = Chem.RWMol()
    for element in atoms:
        mol.AddAtom(Chem.Atom(element))
    for i, j, order in bonds:
        mol.AddBond(int(i), int(j), ORDER[order])
    try:
        Chem.SanitizeMol(mol)                    # raises if an atom's valence is impossible
    except Exception:
        return None
    smiles = Chem.MolToSmiles(mol)             # canonical by default
    return None if "." in smiles else smiles   # a dot means several disconnected pieces


data = json.load(open("toy-molecules.json"))


def key_to_bonds(atoms, upper):
    n, k, bonds = len(atoms), 0, []
    for i in range(n):
        for j in range(i + 1, n):
            if upper[k]:
                bonds.append((i, j, upper[k]))
            k += 1
    return bonds


train_smiles = [to_smiles(a, key_to_bonds(a, b)) for a, b in data["train"]]
train = set(train_smiles)
samples = json.load(open("digress-samples.json"))["samples"]
smiles = [to_smiles(atoms, bonds) for atoms, bonds in samples]
valid = [s for s in smiles if s is not None]
unique = set(valid)
print(f"valid {len(valid) / len(smiles):.3f}  unique {len(unique) / max(1, len(valid)):.3f}  "
      f"novel {len(unique - train) / max(1, len(unique)):.3f}")
print("training molecules RDKit rejects:", sum(s is None for s in train_smiles))
