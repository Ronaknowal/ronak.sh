"""Carry a model update across an air gap: build a signed bundle, verify it on site.

Build side: hash every file, write a manifest (model version, runtime it was tested
with, SHA-256 and size of each file) and sign the manifest with an Ed25519 key.
Site side: check the signature with the public key installed in advance, recompute every
hash, refuse a version older than the one installed, refuse a runtime mismatch, then
switch the 'current' pointer in one step and keep the previous version for rollback.
The model file here is 4 MiB of seeded random bytes standing in for a GGUF file.
"""
import hashlib
import json
import random
import shutil
import tempfile
from pathlib import Path

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def build_bundle(folder, version, runtime, key, seed):
    folder.mkdir(parents=True)
    rng = random.Random(seed)
    (folder / 'model.gguf').write_bytes(rng.randbytes(4 << 20))
    (folder / 'golden_set.jsonl').write_text('{"prompt": "torque for M12 bolt", "expect": "85 N·m"}\n', encoding='utf-8')
    files = {p.name: {'sha256': sha256(p), 'bytes': p.stat().st_size} for p in sorted(folder.iterdir())}
    manifest = json.dumps({'model_version': version, 'runtime': runtime, 'files': files}, sort_keys=True).encode()
    (folder / 'manifest.json').write_bytes(manifest)
    (folder / 'manifest.sig').write_bytes(key.sign(manifest))


def install(bundle, site, public_key, site_runtime):
    manifest_bytes = (bundle / 'manifest.json').read_bytes()
    try:
        public_key.verify((bundle / 'manifest.sig').read_bytes(), manifest_bytes)
    except InvalidSignature:
        return 'rejected: signature does not match the manifest'
    manifest = json.loads(manifest_bytes)
    for name, meta in manifest['files'].items():
        if sha256(bundle / name) != meta['sha256']:
            return f'rejected: {name} does not match its SHA-256'
    if manifest['runtime'] != site_runtime:
        return f'rejected: tested with {manifest["runtime"]}, site runs {site_runtime}'
    current = site / 'current.txt'
    installed = current.read_text().strip() if current.exists() else None
    if installed and tuple(map(int, manifest['model_version'].split('.'))) <= tuple(map(int, installed.split('.'))):
        return f'rejected: {manifest["model_version"]} is not newer than installed {installed}'
    target = site / 'models' / manifest['model_version']
    shutil.copytree(bundle, target)
    staged = site / 'current.tmp'
    staged.write_text(manifest['model_version'])
    staged.replace(current)                     # one rename: readers see old or new, never half
    return f'installed {manifest["model_version"]}; previous: {installed or "none"}'


def main():
    key = Ed25519PrivateKey.generate()
    public_key = key.public_key()                # copied to every site before the first update
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        site = tmp / 'site'
        (site / 'models').mkdir(parents=True)
        runtime = 'llama.cpp b6000 + driver 36.4'
        steps = [('bundle 2.3.0', '2.3.0', runtime, None),
                 ('bundle 2.4.0, one byte of the model flipped in transit', '2.4.0', runtime, 'flip'),
                 ('bundle 2.4.0, manifest edited after signing', '2.4.0', runtime, 'edit'),
                 ('bundle 2.4.0 built for another runtime', '2.4.0', 'llama.cpp b6100 + driver 36.4', None),
                 ('bundle 2.4.0', '2.4.0', runtime, None),
                 ('bundle 2.3.0 again (an old copy)', '2.3.0', runtime, None)]
        for i, (label, version, built_for, damage) in enumerate(steps):
            bundle = tmp / f'bundle{i}'
            build_bundle(bundle, version, built_for, key, seed=int(version.replace('.', '')))
            if damage == 'flip':
                data = bytearray((bundle / 'model.gguf').read_bytes())
                data[123456] ^= 0x01
                (bundle / 'model.gguf').write_bytes(bytes(data))
            if damage == 'edit':
                text = (bundle / 'manifest.json').read_text().replace(runtime, 'llama.cpp b6100 + driver 36.4')
                (bundle / 'manifest.json').write_text(text)
            print(f'{label:<55} -> {install(bundle, site, public_key, runtime)}')
        print('versions on site:', sorted(p.name for p in (site / 'models').iterdir()),
              '| current:', (site / 'current.txt').read_text())


if __name__ == '__main__':
    main()
