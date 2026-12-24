"""Slices of one drawn test patient as pictures: python pictures.py <folder> <output> <patient> <slice> ..."""
import json, os, struct, sys, zlib
import numpy as np
from network import unpack
from prepare import cases


def png(path, grey):
    """Write an 8-bit grey picture."""
    chunk = lambda name, data: struct.pack('>I', len(data)) + name + data + struct.pack('>I', zlib.crc32(name + data))
    raw = b''.join(b'\0' + row.tobytes() for row in grey.astype('u1'))
    with open(path, 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', grey.shape[1], grey.shape[0], 8, 0, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b''))


if __name__ == '__main__':
    folder, out, which = sys.argv[1], sys.argv[2], int(sys.argv[3]); slices = [int(k) for k in sys.argv[4:]]
    os.makedirs(out, exist_ok=True); p = cases(folder, 'test')[which]
    hu = unpack(p['scan'])[0].astype(float)
    print('patient', which, 'seed', p['seed'], 'nodules (slice, row, column, width in mm):', [tuple(round(float(v), 1) for v in (b[0] / 2.5 - .5, (b[1] + 96) / 2 - .5, (b[2] + 96) / 2 - .5, b[3])) for b in p['balls']])
    for z in slices:
        png(os.path.join(out, f'slice-{z}.png'), np.rint(np.clip((hu[z] + 600) / 1500 + .5, 0, 1) * 255))
