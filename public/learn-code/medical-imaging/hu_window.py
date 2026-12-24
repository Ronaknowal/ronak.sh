"""From stored numbers to Hounsfield units, grey values and millilitres. The header is the kind of information a scan file carries."""
import numpy as np

header = {'rescale slope': 1.0, 'rescale intercept': -1024.0, 'pixel spacing': (0.7, 0.7), 'distance between slices': 2.5}   # mm

stored = np.array([24, 174, 924, 1024, 1064, 1069, 1724])
names = ['air', 'lung', 'fat', 'water', 'nodule', 'muscle', 'bone']
hu = header['rescale slope'] * stored + header['rescale intercept']


def grey(hu, centre, width):
    """0 (black) to 255 (white); everything outside the window is cut off."""
    return np.rint(np.clip((hu - centre) / width + 0.5, 0, 1) * 255).astype(int)


print('tissue   stored     HU   lung window   soft-tissue window   very wide window')
print('                         c -600 w 1500        c 40 w 400         c 0 w 4000')
for row in zip(names, stored, hu.astype(int), grey(hu, -600, 1500), grey(hu, 40, 400), grey(hu, 0, 4000)):
    print('{:8s} {:5d} {:6d} {:13d} {:20d} {:18d}'.format(*row))


def millilitres(voxels, spacing, distance):
    return voxels * spacing[0] * spacing[1] * distance / 1000


voxels = 219                                             # counted in a mask of a ball about 8 mm wide
row, column = header['pixel spacing']; z = header['distance between slices']
print(f'\n{voxels} voxels with the spacing of the header:   {millilitres(voxels, (row, column), z):.3f} ml')
print(f'{voxels} voxels if pixels are taken as 1 mm:    {millilitres(voxels, (1, 1), z):.3f} ml')
print(f'{voxels} voxels if slices are also taken as 5 mm: {millilitres(voxels, (1, 1), 5):.3f} ml')
